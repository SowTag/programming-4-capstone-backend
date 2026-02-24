import * as Result from '../utils/result.js';
import {
    MapsRepository,
    ObstaclesRepository,
    WaypointsRepository,
} from '../repository/main-repository.js';
import { toMapDto } from '../mappers/map-mapper.js';
import { makeCrudService } from './crud-operations.js';

/* eslint-disable sort-keys */
const baseCrud = makeCrudService({
    repository: MapsRepository,
    toDto: toMapDto,
    entityName: 'map',
    toDbRecord: data => ({
        name: data.name,
        width: data.dimensions.width,
        height: data.dimensions.height,
    }),
    includes: [ObstaclesRepository, WaypointsRepository],
});

const createMap = async createMapRequest => {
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
    } catch (_err) {
        return Result.fail(500, 'map_create_failed', 'Failed to create map');
    }
};

const listMaps = baseCrud.listAll;

const getMapById = baseCrud.getById;

const updateMap = async (id, map) => {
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
    } catch (_err) {
        return Result.fail(500, 'map_update_failed', 'Failed to update map');
    }
};

const deleteMap = async id => {
    try {
        const existing = await MapsRepository.findByPk(id);
        if (!existing) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        await ObstaclesRepository.destroy({ where: { map_id: id } });
        await WaypointsRepository.destroy({ where: { map_id: id } });
        await MapsRepository.destroy({ where: { id } });

        return Result.ok(null, 204);
    } catch (_err) {
        return Result.fail(500, 'map_delete_failed', 'Failed to delete map');
    }
};

const validateMapId = mapId => {
    return new Promise((resolve, reject) => {
        MapsRepository.findByPk(mapId)
            .then(existingMap => {
                if (existingMap) {
                    resolve('The map ID exists in the database.');
                } else {
                    reject(
                        new Error('The map ID does not exist in the database.'),
                    );
                }
            })
            .catch(() =>
                reject(new Error('The map ID does not exist in the database.')),
            );
    });
};
/* eslint-enable sort-keys */

export default {
    createMap,
    deleteMap,
    getMapById,
    listMaps,
    updateMap,
    validateMapId,
};

export { createMap, deleteMap, getMapById, listMaps, updateMap, validateMapId };
