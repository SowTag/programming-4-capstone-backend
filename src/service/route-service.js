import * as Result from '../utils/result.js';
import {
    MapsRepository,
    RoutesRepository,
} from '../repository/main-repository.js';
import debugLib from 'debug';

const debug = debugLib('app:route-service');

/* eslint-disable sort-keys, camelcase, id-length */
const toRouteDto = route => {
    if (!route) {
        return null;
    }

    const plainRoute = route.get ? route.get({ plain: true }) : route;

    return {
        id: plainRoute.id,
        mapId: plainRoute.map_id,
        start: {
            x: plainRoute.startX,
            y: plainRoute.startY,
        },
        end: {
            x: plainRoute.endX,
            y: plainRoute.endY,
        },
        distance: plainRoute.distance,
        createdAt: plainRoute.createdAt,
        updatedAt: plainRoute.updatedAt,
    };
};

/* eslint-enable sort-keys, id-length */

export async function createRoute(createRouteRequest) {
    try {
        const map = await MapsRepository.findByPk(createRouteRequest.mapId);
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const route = await RoutesRepository.create({
            distance: createRouteRequest.distance,
            endX: createRouteRequest.end.x,
            endY: createRouteRequest.end.y,
            map_id: createRouteRequest.mapId,
            startX: createRouteRequest.start.x,
            startY: createRouteRequest.start.y,
        });

        return Result.ok(toRouteDto(route), 201);
    } catch (err) {
        debug('Failed to create route', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'route_create_failed',
            'Failed to create route',
        );
    }
}

export async function listRoutes(mapId) {
    try {
        const where = {};
        if (mapId) {
            where.map_id = mapId;
        }

        const routes = await RoutesRepository.findAll({ where });
        return Result.ok(routes.map(toRouteDto));
    } catch (err) {
        debug('Failed to list routes', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'route_list_failed', 'Failed to list routes');
    }
}

export async function getRouteById(id) {
    try {
        const route = await RoutesRepository.findByPk(id);
        if (!route) {
            return Result.fail(404, 'route_not_found', 'Route not found');
        }
        return Result.ok(toRouteDto(route));
    } catch (err) {
        debug('Failed to fetch route', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'route_fetch_failed', 'Failed to fetch route');
    }
}

export async function deleteRoute(id) {
    try {
        const existing = await RoutesRepository.findByPk(id);
        if (!existing) {
            return Result.fail(404, 'route_not_found', 'Route not found');
        }

        await RoutesRepository.destroy({ where: { id } });

        return Result.ok(null, 204);
    } catch (err) {
        debug('Failed to delete route', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'route_delete_failed',
            'Failed to delete route',
        );
    }
}

export default {
    createRoute,
    deleteRoute,
    getRouteById,
    listRoutes,
};
