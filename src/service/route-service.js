import * as Result from '../utils/result.js';
import {
    Map,
    MapVersion,
    Route,
    RouteStatistics,
    Waypoint,
} from '../repository/main-repository.js';
import { createWorkerPool, submitJob } from './worker-pool.js';
import { randomUUID } from 'node:crypto';
import timers from 'node:timers/promises';

const workerPool = createWorkerPool({
    size: 4,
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

        workerPool.events.once(`job_done_${jobId}`, result => {
            console.log(
                `[DATABASE CALLBACK] - Job ${jobId} complete. Saving result to db:`,
                result,
            );
        });

        submitJob(workerPool, job);

        const jobDonePromise = new Promise(resolve => {
            workerPool.events.once(`job_done_${jobId}`, result => {
                resolve(Result.ok({ message: result, success: true }));
            });
        });

        const timeoutPromise = timers.setTimeout(3000).then(() => {
            return Result.ok(
                { message: 'Job is running in background', success: true },
                202,
            );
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
            attributes: { exclude: ['path'] },
            include: [
                {
                    attributes: ['version'],
                    model: MapVersion,
                    required: true,
                    where: { mapId },
                },
            ],
        });

        const dtos = routes.map(route => {
            const dto = route.toJSON();
            if (dto.MapVersion) {
                dto.version = dto.MapVersion.version;
                delete dto.MapVersion;
            }
            return dto;
        });

        return Result.ok(dtos);
    } catch (_err) {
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

        const dto = route.toJSON();
        if (dto.MapVersion) {
            dto.version = dto.MapVersion.version;
            delete dto.MapVersion;
        }

        // Base64 decode path if it exists
        if (dto.path) {
            dto.path = dto.path.toString('base64');
        }

        return Result.ok(dto);
    } catch (_err) {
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

export default {
    createRoute,
    deleteRoute,
    getRouteById,
    listRoutes,
};

export { createRoute, deleteRoute, getRouteById, listRoutes };
