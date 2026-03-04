import * as Result from '../utils/result.js';
import {
    Map,
    MapVersion,
    Route,
    RouteStatistics,
    Waypoint,
} from '../repository/main-repository.js';
import { createWorkerPool } from './worker-pool.js'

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

        // eslint-disable-next-line no-underscore-dangle
        const _mapVersionId = map.MapVersions[0].id;

        // Stub implementation returning 202
        // TODO Eventually this will add to a worker pool queue
        return Result.ok(null, 202);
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
