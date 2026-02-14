import * as Result from '../utils/result.js';
import {
    MapsRepository,
    WaypointsRepository,
} from '../repository/main-repository.js';
import debugLib from 'debug';

const debug = debugLib('app:waypoint-service');

/* eslint-disable sort-keys, camelcase, id-length */
const toWaypointDto = waypoint => {
    if (!waypoint) {
        return null;
    }

    const plainWaypoint = waypoint.get
        ? waypoint.get({ plain: true })
        : waypoint;

    return {
        id: plainWaypoint.id,
        mapId: plainWaypoint.map_id,
        position: {
            x: plainWaypoint.x,
            y: plainWaypoint.y,
        },
        name: plainWaypoint.name,
        createdAt: plainWaypoint.createdAt,
        updatedAt: plainWaypoint.updatedAt,
    };
};

export async function createWaypoint(createWaypointRequest) {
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
    } catch (err) {
        debug('Failed to create waypoint', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'waypoint_create_failed',
            'Failed to create waypoint',
        );
    }
}

export async function listWaypoints(mapId) {
    try {
        const where = {};
        if (mapId) {
            where.map_id = mapId;
        }

        const waypoints = await WaypointsRepository.findAll({ where });
        return Result.ok(waypoints.map(toWaypointDto));
    } catch (err) {
        debug('Failed to list waypoints', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'waypoint_list_failed',
            'Failed to list waypoints',
        );
    }
}

export async function getWaypointById(id) {
    try {
        const waypoint = await WaypointsRepository.findByPk(id);
        if (!waypoint) {
            return Result.fail(404, 'waypoint_not_found', 'Waypoint not found');
        }
        return Result.ok(toWaypointDto(waypoint));
    } catch (err) {
        debug('Failed to fetch waypoint', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'waypoint_fetch_failed',
            'Failed to fetch waypoint',
        );
    }
}

// Again not much to do here w/o sacrificing readability

export async function updateWaypoint(id, waypoint) {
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
    } catch (err) {
        debug('Failed to update waypoint', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'waypoint_update_failed',
            'Failed to update waypoint',
        );
    }
}

export async function deleteWaypoint(id) {
    try {
        const existing = await WaypointsRepository.findByPk(id);
        if (!existing) {
            return Result.fail(404, 'waypoint_not_found', 'Waypoint not found');
        }

        await WaypointsRepository.destroy({ where: { id } });

        return Result.ok(null, 204);
    } catch (err) {
        debug('Failed to delete waypoint', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'waypoint_delete_failed',
            'Failed to delete waypoint',
        );
    }
}

export default {
    createWaypoint,
    deleteWaypoint,
    getWaypointById,
    listWaypoints,
    updateWaypoint,
};
