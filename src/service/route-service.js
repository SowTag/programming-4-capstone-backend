import * as Result from '../utils/result.js';
import {
    MapsRepository,
    RoutesRepository,
} from '../repository/main-repository.js';
import { toRouteDto } from '../mappers/route-mapper.js';
import { makeDeletable, makeReadable } from './crud-operations.js';

const readable = makeReadable(RoutesRepository, toRouteDto, 'route');
const deletable = makeDeletable(RoutesRepository, 'route');

const createRoute = async createRouteRequest => {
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
    } catch (_err) {
        return Result.fail(
            500,
            'route_create_failed',
            'Failed to create route',
        );
    }
};

const listRoutes = async mapId => {
    const where = {};
    if (mapId) {
        where.map_id = mapId;
    }
    return readable.listAll(where);
};

const getRouteById = readable.getById;

const deleteRoute = deletable.remove;

export default {
    createRoute,
    deleteRoute,
    getRouteById,
    listRoutes,
};

export { createRoute, deleteRoute, getRouteById, listRoutes };
