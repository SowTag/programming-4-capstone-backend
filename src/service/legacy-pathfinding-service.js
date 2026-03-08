import * as Result from '../utils/result.js';
import {
    MapsRepository,
    ObstaclesRepository,
    RoutesRepository,
    WaypointsRepository,
} from '../repository/main-repository.js';
import { runAStar } from '../algorithm/astar-legacy.js';

/* eslint-disable sort-keys */

const validatePoints = async (mapId, start, dest) => {
    try {
        const map = await MapsRepository.findByPk(mapId);
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const isValid = point =>
            point.x >= 0 &&
            point.x < map.width &&
            point.y >= 0 &&
            point.y < map.height;

        if (!isValid(start) || !isValid(dest)) {
            return Result.fail(
                400,
                'invalid_points',
                'Start or destination points are out of map bounds.',
            );
        }

        return Result.ok({
            message:
                'The points and the map are valid and exist in the database.',
        });
    } catch (err) {
        return Result.fail(500, 'validation_error', err.message);
    }
};

const validateMapConfig = async mapId => {
    try {
        const map = await MapsRepository.findByPk(mapId, {
            include: [ObstaclesRepository, WaypointsRepository],
        });

        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const isOutOfBounds = item =>
            item.x < 0 ||
            item.x >= map.width ||
            item.y < 0 ||
            item.y >= map.height;

        const hasInvalidObstacles = (map.obstacles || []).some(isOutOfBounds);
        const hasInvalidWaypoints = (map.waypoints || []).some(isOutOfBounds);

        if (hasInvalidObstacles || hasInvalidWaypoints) {
            return Result.fail(
                400,
                'invalid_configuration',
                'Map configuration contains items out of bounds.',
            );
        }

        return Result.ok({
            message:
                'The map has been correctly configured with obstacles and stopping points.',
        });
    } catch (err) {
        return Result.fail(500, 'validation_error', err.message);
    }
};

const findPath = (data, algorithmFn = runAStar) => {
    try {
        const { start_point, destination_point, map_data } = data;

        const startTime = Date.now();
        const path = algorithmFn(
            map_data,
            start_point,
            destination_point,
            map_data.obstacles || [],
        );
        const endTime = Date.now();
        const calculationTimeMs = endTime - startTime;

        if (!path) {
            return Result.fail(404, 'path_not_found', 'No optimal path found.');
        }

        return Result.ok({
            optimal_path: path,
            calculationTimeMs,
        });
    } catch (err) {
        return Result.fail(500, 'algorithm_error', err.message);
    }
};

const traverseMap = data => {
    try {
        const { optimal_path, map_data } = data;
        const obstacles = map_data.obstacles || [];

        const hasCollision = optimal_path.some(point =>
            obstacles.some(obs => obs.x === point.x && obs.y === point.y),
        );

        if (hasCollision) {
            return Result.fail(
                400,
                'collision_detected',
                'The path collides with obstacles.',
            );
        }

        return Result.ok({
            message:
                'The map traversal was completed successfully, avoiding obstacles and visiting stopping points.',
        });
    } catch (err) {
        return Result.fail(500, 'traversal_error', err.message);
    }
};

const calculateDistance = path => {
    let distance = 0;
    for (let i = 0; i < path.length - 1; i++) {
        distance +=
            Math.abs(path[i].x - path[i + 1].x) +
            Math.abs(path[i].y - path[i + 1].y);
    }
    return distance;
};

const optimizePath = data => {
    try {
        const { optimal_path, user_preferences } = data;
        const distance = calculateDistance(optimal_path);
        const speed = user_preferences?.speed || 1;
        const duration = distance / speed;

        return Result.ok({
            optimized_path: optimal_path,
            distance,
            duration,
        });
    } catch (err) {
        return Result.fail(500, 'optimization_error', err.message);
    }
};

const validateStops = data => {
    try {
        const { optimized_path, stopping_points } = data;

        const allStopsVisited = stopping_points.every(stop =>
            optimized_path.some(p => p.x === stop.x && p.y === stop.y),
        );

        if (!allStopsVisited) {
            return Result.fail(
                400,
                'stops_missed',
                'The path does not cover all stopping points.',
            );
        }

        return Result.ok({
            message:
                'The calculated route meets all stopping point restrictions.',
        });
    } catch (err) {
        return Result.fail(500, 'validation_error', err.message);
    }
};

const saveRoute = async data => {
    try {
        const { optimized_path, map_id } = data;

        const map = await MapsRepository.findByPk(map_id);
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const { 0: start, [optimized_path.length - 1]: end } = optimized_path;
        const distance = calculateDistance(optimized_path);

        await RoutesRepository.create({
            map_id,
            startX: start.x,
            startY: start.y,
            endX: end.x,
            endY: end.y,
            distance,
            path: optimized_path,
        });

        return Result.ok({
            message:
                'The optimal route has been successfully stored in the database.',
        });
    } catch (err) {
        return Result.fail(500, 'save_error', err.message);
    }
};
/* eslint-enable sort-keys */

export default {
    findPath,
    optimizePath,
    saveRoute,
    traverseMap,
    validateMapConfig,
    validatePoints,
    validateStops,
};

export {
    findPath,
    optimizePath,
    saveRoute,
    traverseMap,
    validateMapConfig,
    validatePoints,
    validateStops,
};
