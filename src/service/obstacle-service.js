import * as Result from '../utils/result.js';
import {
    MapsRepository,
    ObstaclesRepository,
} from '../repository/main-repository.js';
import { toObstacleDto } from '../mappers/obstacle-mapper.js';
import { makeDeletable, makeReadable } from './crud-operations.js';

/* eslint-disable sort-keys */
const readable = makeReadable(ObstaclesRepository, toObstacleDto, 'obstacle');

const deletable = makeDeletable(ObstaclesRepository, 'obstacle');

const createObstacle = async createObstacleRequest => {
    try {
        const map = await MapsRepository.findByPk(createObstacleRequest.mapId);
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const obstacle = await ObstaclesRepository.create({
            map_id: createObstacleRequest.mapId,
            x: createObstacleRequest.position.x,
            y: createObstacleRequest.position.y,
            size: createObstacleRequest.size,
        });

        return Result.ok(toObstacleDto(obstacle), 201);
    } catch (_err) {
        return Result.fail(
            500,
            'obstacle_create_failed',
            'Failed to create obstacle',
        );
    }
};

const listObstacles = async mapId => {
    const where = {};
    if (mapId) {
        where.map_id = mapId;
    }
    return readable.listAll(where);
};

const getObstacleById = readable.getById;

const updateObstacle = async (id, obstacle) => {
    try {
        const existing = await ObstaclesRepository.findByPk(id);
        if (!existing) {
            return Result.fail(404, 'obstacle_not_found', 'Obstacle not found');
        }

        const map = await MapsRepository.findByPk(obstacle.mapId);
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        await existing.update({
            map_id: obstacle.mapId,
            size: obstacle.size,
            x: obstacle.position.x,
            y: obstacle.position.y,
        });

        return Result.ok(toObstacleDto(existing));
    } catch (_err) {
        return Result.fail(
            500,
            'obstacle_update_failed',
            'Failed to update obstacle',
        );
    }
};

const deleteObstacle = deletable.remove;
/* eslint-enable sort-keys */

export default {
    createObstacle,
    deleteObstacle,
    getObstacleById,
    listObstacles,
    updateObstacle,
};

export {
    createObstacle,
    deleteObstacle,
    getObstacleById,
    listObstacles,
    updateObstacle,
};
