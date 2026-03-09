import * as Result from '../utils/result.js';
import {
    Map,
    MapVersion,
    Route,
    RouteStatistics,
    Waypoint,
} from '../repository/main-repository.js';
import {
    createWorkerPool,
    getActiveJobs,
    getPendingJobs,
    getPoolStats,
    submitJob,
} from './worker-pool.js';
import { randomUUID } from 'node:crypto';
import timers from 'node:timers/promises';
import { serializePath } from '../utils/pathfinding-serialization-utils.js';
import { toRouteDto } from '../mappers/route-mapper.js';
import * as env from '../utils/env.js';
import debugLib from 'debug';

const debug = debugLib('app:route-service');

const workerPool = createWorkerPool({
    size: env.WORKER_POOL_MAX_WORKERS,
    workerPath: './src/worker/pathfinding-worker.js',
});

const createRoute = async (mapId, _createRouteRequest) => {
    try {
        const map = await Map.findByPk(mapId, {
            include: [MapVersion],
            order: [[MapVersion, 'version', 'DESC']],
        });

        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        if (!map.MapVersions || map.MapVersions.length === 0) {
            return Result.fail(500, 'map_no_versions', 'Map has no versions');
        }

        const [activeVersion] = map.MapVersions;
        const mapVersionId = activeVersion.id;

        const isOutOfBounds = p =>
            p.x < 0 || p.x >= map.width || p.y < 0 || p.y >= map.height;

        const pointsAreEqual = (a, b) => a.x === b.x && a.y === b.y;

        if (
            pointsAreEqual(_createRouteRequest.start, _createRouteRequest.end)
        ) {
            return Result.fail(
                400,
                'equal_start_end_points',
                'Start and end points cannot be equal.',
            );
        }

        if (isOutOfBounds(_createRouteRequest.start)) {
            return Result.fail(
                400,
                'out_of_bounds',
                'Start point is outside the map area',
            );
        }
        if (isOutOfBounds(_createRouteRequest.end)) {
            return Result.fail(
                400,
                'out_of_bounds',
                'End point is outside the map area',
            );
        }

        const waypoints = _createRouteRequest.waypoints || [];
        if (waypoints.some(isOutOfBounds)) {
            return Result.fail(
                400,
                'out_of_bounds',
                'One or more waypoints are outside the map area',
            );
        }

        const jobId = randomUUID();
        const scheduledTimestamp = Date.now();

        const obstaclesArrayBuffer = activeVersion.obstacles
            ? new Uint8Array(activeVersion.obstacles).buffer
            : null;
        const transferList = obstaclesArrayBuffer
            ? [obstaclesArrayBuffer]
            : null;

        const job = {
            id: jobId,
            mapId,
            request: {
                ..._createRouteRequest,
                mapHeight: map.height,
                mapWidth: map.width,
                obstacles: obstaclesArrayBuffer,
            },
            scheduledTimestamp,
            transferList,
            versionId: mapVersionId,
        };

        workerPool.events.once(`job_done_${jobId}`, async result => {
            debug(`job ${jobId} complete, saving to db`);
            try {
                const { algorithm, distanceMetric, engine, start, end } =
                    _createRouteRequest;

                let status = 'FAILED_NO_PATH';
                let serializedPath = null;

                if (result?.path) {
                    status = 'SUCCESS_PATH_FOUND';
                    serializedPath = serializePath({ path: result.path });
                }

                /* eslint-disable sort-keys */
                const route = await Route.create({
                    id: jobId,
                    mapVersionId,
                    startX: start.x,
                    startY: start.y,
                    endX: end.x,
                    endY: end.y,
                    path: serializedPath,
                    algorithm,
                    distanceMetric,
                    engine,
                    status,
                });
                /* eslint-enable sort-keys */

                if (result?.path) {
                    const waypointsData = result.path.map((p, index) => ({
                        order: index,
                        routeId: route.id,
                        x: p.x,
                        y: p.y,
                    }));
                    await Waypoint.bulkCreate(waypointsData);
                }

                if (result?.stats) {
                    await RouteStatistics.create({
                        nodesVisited: result.stats.nodesVisited,
                        pathLength: result.stats.pathLength,
                        pathfindingTime: result.stats.timeTakenMs,
                        routeId: route.id,
                        totalCost: result.stats.totalCost,
                        totalTime: Date.now() - scheduledTimestamp,
                    });
                }
            } catch (err) {
                console.error(`Failed to save route ${jobId} to db:`, err);
            }
        });

        submitJob(workerPool, job);

        // Mainly used in E2E tests, basically allows aborting timeouts in case of a SIGTERM or anything like that.
        const ac = new AbortController();
        const jobDonePromise = new Promise(resolve => {
            workerPool.events.once(`job_done_${jobId}`, result => {
                ac.abort();
                /* eslint-disable sort-keys */
                resolve(
                    Result.ok({
                        algorithm: _createRouteRequest.algorithm,
                        distanceMetric: _createRouteRequest.distanceMetric,
                        engine: _createRouteRequest.engine,
                        id: jobId,
                        status: result?.path
                            ? 'SUCCESS_PATH_FOUND'
                            : 'FAILED_NO_PATH',
                        version: activeVersion.version,
                        start: _createRouteRequest.start,
                        end: _createRouteRequest.end,
                        path: result?.path
                            ? Buffer.from(
                                  serializePath({ path: result.path }),
                              ).toString('base64')
                            : null,
                        stats: result?.stats
                            ? {
                                  ...result.stats,
                                  pathfindingTime: result.stats.timeTakenMs,
                                  totalTime: Date.now() - scheduledTimestamp,
                              }
                            : null,
                    }),
                );
                /* eslint-enable sort-keys */
            });
        });

        const timeoutPromise = timers
            .setTimeout(3000, null, { signal: ac.signal })
            .then(() => {
                return Result.ok(
                    { message: 'Job is running in background', success: true },
                    202,
                );
            })
            .catch(err => {
                if (err.name === 'AbortError') {
                    return new Promise(() => {
                        /* Do nothing */
                    });
                }
                throw err;
            });

        return await Promise.race([jobDonePromise, timeoutPromise]);
    } catch (_err) {
        return Result.fail(
            500,
            'route_create_failed',
            'Failed to schedule route calculation',
        );
    }
};

const listRoutes = async mapId => {
    try {
        const map = await Map.findByPk(mapId);
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const routes = await Route.findAll({
            include: [
                {
                    attributes: ['version'],
                    model: MapVersion,
                    required: true,
                    where: { mapId },
                },
                { model: RouteStatistics },
            ],
        });

        const dtos = routes.map(route => toRouteDto(route, false));

        return Result.ok(dtos);
    } catch (_err) {
        console.error(_err);
        return Result.fail(500, 'routes_list_failed', 'Failed to list routes');
    }
};

const getRouteById = async (mapId, routeId) => {
    try {
        const map = await Map.findByPk(mapId);
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const route = await Route.findOne({
            include: [
                {
                    attributes: ['version'],
                    model: MapVersion,
                    required: true,
                    where: { mapId },
                },
                { model: Waypoint },
                { model: RouteStatistics },
            ],
            order: [[Waypoint, 'order', 'ASC']],
            where: { id: routeId },
        });

        if (!route) {
            return Result.fail(404, 'route_not_found', 'Route not found');
        }

        // Detailed mode
        return Result.ok(toRouteDto(route, true));
    } catch (_err) {
        console.error(_err);
        return Result.fail(500, 'route_get_failed', 'Failed to get route');
    }
};

const deleteRoute = async (mapId, routeId) => {
    try {
        const route = await Route.findOne({
            include: [
                {
                    model: MapVersion,
                    required: true,
                    where: { mapId },
                },
            ],
            where: { id: routeId },
        });

        if (!route) {
            return Result.fail(404, 'route_not_found', 'Route not found');
        }

        await route.destroy();

        return Result.ok(null, 204);
    } catch (_err) {
        return Result.fail(
            500,
            'route_delete_failed',
            'Failed to delete route',
        );
    }
};

const getJobs = () => {
    const pending = [...getPendingJobs(workerPool)].sort(
        (a, b) => a.scheduledTimestamp - b.scheduledTimestamp,
    );
    const active = [...getActiveJobs(workerPool)].sort(
        (a, b) => a.scheduledTimestamp - b.scheduledTimestamp,
    );

    return Result.ok({
        active: active.map(job => ({
            algorithm: job.request.algorithm,
            distanceMetric: job.request.distanceMetric,
            end: job.request.end,
            engine: job.request.engine,
            id: job.id,
            mapId: job.mapId,
            scheduledTimestamp: job.scheduledTimestamp,
            start: job.request.start,
            state: 'ACTIVE',
            versionId: job.versionId,
        })),
        pending: pending.map(job => ({
            algorithm: job.request.algorithm,
            distanceMetric: job.request.distanceMetric,
            end: job.request.end,
            engine: job.request.engine,
            id: job.id,
            mapId: job.mapId,
            scheduledTimestamp: job.scheduledTimestamp,
            start: job.request.start,
            state: 'PENDING',
            versionId: job.versionId,
        })),
        stats: getPoolStats(workerPool),
    });
};

const shutdown = async () => {
    await workerPool.terminate();
};

export default {
    createRoute,
    deleteRoute,
    getJobs,
    getRouteById,
    listRoutes,
    shutdown,
};

export {
    createRoute,
    deleteRoute,
    getJobs,
    getRouteById,
    listRoutes,
    shutdown,
};
