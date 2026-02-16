import * as Result from '../utils/result.js';
import {
    MapsRepository,
    WaypointsRepository,
} from '../repository/main-repository.js';
import { toWaypointDto } from '../mappers/waypoint-mapper.js';
import { makeDeletable, makeReadable } from './crud-operations.js';

/* eslint-disable sort-keys */
const readable = makeReadable(WaypointsRepository, toWaypointDto, 'waypoint');

const deletable = makeDeletable(WaypointsRepository, 'waypoint');

const createWaypoint = async createWaypointRequest => {
    try {
        const map = await MapsRepository.findByPk(createWaypointRequest.mapId);
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const waypoint = await WaypointsRepository.create({
            map_id: createWaypointRequest.mapId,
            x: createWaypointRequest.position.x,
            y: createWaypointRequest.position.y,
            name: createWaypointRequest.name,
        });

        return Result.ok(toWaypointDto(waypoint), 201);
    } catch (_err) {
        return Result.fail(
            500,
            'waypoint_create_failed',
            'Failed to create waypoint',
        );
    }
};

const listWaypoints = async mapId => {
    const where = {};
    if (mapId) {
        where.map_id = mapId;
    }
    return readable.listAll(where);
};

const getWaypointById = readable.getById;

const updateWaypoint = async (id, waypoint) => {
    try {
        const existing = await WaypointsRepository.findByPk(id);
        if (!existing) {
            return Result.fail(404, 'waypoint_not_found', 'Waypoint not found');
        }

        const map = await MapsRepository.findByPk(waypoint.mapId);
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        await existing.update({
            map_id: waypoint.mapId,
            x: waypoint.position.x,
            y: waypoint.position.y,
            name: waypoint.name,
        });

        return Result.ok(toWaypointDto(existing));
    } catch (_err) {
        return Result.fail(
            500,
            'waypoint_update_failed',
            'Failed to update waypoint',
        );
    }
};

const deleteWaypoint = deletable.remove;
/* eslint-enable sort-keys */

export default {
    createWaypoint,
    deleteWaypoint,
    getWaypointById,
    listWaypoints,
    updateWaypoint,
};

export {
    createWaypoint,
    deleteWaypoint,
    getWaypointById,
    listWaypoints,
    updateWaypoint,
};
