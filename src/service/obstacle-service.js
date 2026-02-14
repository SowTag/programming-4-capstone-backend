import * as Result from '../utils/result.js';
import {
    MapsRepository,
    ObstaclesRepository,
} from '../repository/main-repository.js';
import debugLib from 'debug';

const debug = debugLib('app:obstacle-service');

/* eslint-disable sort-keys, camelcase, id-length */
const toObstacleDto = obstacle => {
    if (!obstacle) {
        return null;
    }

    const plainObstacle = obstacle.get
        ? obstacle.get({ plain: true })
        : obstacle;

    return {
        id: plainObstacle.id,
        mapId: plainObstacle.map_id,
        position: {
            x: plainObstacle.x,
            y: plainObstacle.y,
        },
        size: plainObstacle.size,
        createdAt: plainObstacle.createdAt,
        updatedAt: plainObstacle.updatedAt,
    };
};

export async function createObstacle(createObstacleRequest) {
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
    } catch (err) {
        debug('Failed to create obstacle', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'obstacle_create_failed',
            'Failed to create obstacle',
        );
    }
}

export async function listObstacles(mapId) {
    try {
        const where = {};
        if (mapId) {
            where.map_id = mapId;
        }

        const obstacles = await ObstaclesRepository.findAll({ where });
        return Result.ok(obstacles.map(toObstacleDto));
    } catch (err) {
        debug('Failed to list obstacles', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'obstacle_list_failed',
            'Failed to list obstacles',
        );
    }
}

export async function getObstacleById(id) {
    try {
        const obstacle = await ObstaclesRepository.findByPk(id);
        if (!obstacle) {
            return Result.fail(404, 'obstacle_not_found', 'Obstacle not found');
        }
        return Result.ok(toObstacleDto(obstacle));
    } catch (err) {
        debug('Failed to fetch obstacle', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'obstacle_fetch_failed',
            'Failed to fetch obstacle',
        );
    }
}

export async function updateObstacle(id, obstacle) {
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
    } catch (err) {
        debug('Failed to update obstacle', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'obstacle_update_failed',
            'Failed to update obstacle',
        );
    }
}

export async function deleteObstacle(id) {
    try {
        const existing = await ObstaclesRepository.findByPk(id);
        if (!existing) {
            return Result.fail(404, 'obstacle_not_found', 'Obstacle not found');
        }

        await ObstaclesRepository.destroy({ where: { id } });

        return Result.ok(null, 204);
    } catch (err) {
        debug('Failed to delete obstacle', err.message, err.stack?.split('\n'));
        return Result.fail(
            500,
            'obstacle_delete_failed',
            'Failed to delete obstacle',
        );
    }
}

export default {
    createObstacle,
    deleteObstacle,
    getObstacleById,
    listObstacles,
    updateObstacle,
};
