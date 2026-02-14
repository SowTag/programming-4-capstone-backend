import * as Result from '../utils/result.js';
import {
    MapsRepository,
    ObstaclesRepository,
    WaypointsRepository,
} from '../repository/main-repository.js';
import debugLib from 'debug';

const debug = debugLib('app:map-service');

// Sort keys ignored to match lab DTO schema
// Camelcase ignored due to DB naming conventions (snake_case)
// ID length ignored to match lab DTO schema, where x and y are too short for ESLint rules
/* eslint-disable sort-keys, camelcase, id-length */

const toMapDto = map => {
    if (!map) {
        return null;
    }

    const plainMap = map.get ? map.get({ plain: true }) : map;

    return {
        id: plainMap.id,
        name: plainMap.name,
        dimensions: {
            width: plainMap.width,
            height: plainMap.height,
        },
        obstacles: (plainMap.obstacles || []).map(obstacle => ({
            id: obstacle.id,
            x: obstacle.x,
            y: obstacle.y,
            size: obstacle.size,
        })),
        waypoints: (plainMap.waypoints || []).map(waypoint => ({
            id: waypoint.id,
            x: waypoint.x,
            y: waypoint.y,
            name: waypoint.name,
        })),
        createdAt: plainMap.createdAt,
        updatedAt: plainMap.updatedAt,
    };
};

export async function createMap(createMapRequest) {
    // TODO: Maybe a bounds check for obstacles so they're not outside map size? (also in @updateMap)
    try {
        const map = await MapsRepository.create({
            name: createMapRequest.name,
            width: createMapRequest.dimensions.width,
            height: createMapRequest.dimensions.height,
        });

        const obstacles = (createMapRequest.obstacles || []).map(obstacle => ({
            x: obstacle.x,
            y: obstacle.y,
            size: obstacle.size ?? 1,
            map_id: map.id,
        }));

        if (obstacles.length > 0) {
            await ObstaclesRepository.bulkCreate(obstacles);
        }

        const created = await MapsRepository.findByPk(map.id, {
            include: [ObstaclesRepository, WaypointsRepository],
        });

        return Result.ok(toMapDto(created), 201);
    } catch (err) {
        debug('Failed to create map', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'map_create_failed', 'Failed to create map');
    }
}


export async function listMaps() {
    try {
        const maps = await MapsRepository.findAll({
            include: [ObstaclesRepository, WaypointsRepository],
        });
        return Result.ok(maps.map(toMapDto));
    } catch (err) {
        debug('Failed to list maps', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'map_list_failed', 'Failed to list maps');
    }
}

export async function getMapById(id) {
    try {
        const map = await MapsRepository.findByPk(id, {
            include: [ObstaclesRepository, WaypointsRepository],
        });
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }
        return Result.ok(toMapDto(map));
    } catch (err) {
        debug('Failed to fetch map', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'map_fetch_failed', 'Failed to fetch map');
    }
}

// Not much I can do here without sacrificing readability

export async function updateMap(id, map) {
    try {
        const existing = await MapsRepository.findByPk(id);
        if (!existing) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        await existing.update({
            name: map.name,
            width: map.dimensions.width,
            height: map.dimensions.height,
        });

        await ObstaclesRepository.destroy({ where: { map_id: id } });

        const obstacles = (map.obstacles || []).map(obstacle => ({
            x: obstacle.x,
            y: obstacle.y,
            size: obstacle.size ?? 1,
            map_id: id,
        }));

        if (obstacles.length > 0) {
            await ObstaclesRepository.bulkCreate(obstacles);
        }

        const updated = await MapsRepository.findByPk(id, {
            include: [ObstaclesRepository, WaypointsRepository],
        });

        return Result.ok(toMapDto(updated));
    } catch (err) {
        debug('Failed to update map', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'map_update_failed', 'Failed to update map');
    }
}

export async function deleteMap(id) {
    try {
        const existing = await MapsRepository.findByPk(id);
        if (!existing) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        await ObstaclesRepository.destroy({ where: { map_id: id } });
        await WaypointsRepository.destroy({ where: { map_id: id } });
        await MapsRepository.destroy({ where: { id } });

        return Result.ok(null, 204);
    } catch (err) {
        debug('Failed to delete map', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'map_delete_failed', 'Failed to delete map');
    }
}

export default {
    createMap,
    getMapById,
    listMaps,
    updateMap,
    deleteMap,
};
