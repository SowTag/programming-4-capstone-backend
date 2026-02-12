import * as Result from '../utils/result.js';
import {
    MapsRepository,
    ObstaclesRepository,
    RoutesRepository,
    WaypointsRepository,
} from '../repository/main-repository.js';
import debugLib from 'debug';

const debug = debugLib('app:pathfinding-service');

/* eslint-disable sort-keys, camelcase, id-length, max-params */

function runAStar(map, start, dest, obstacles) {
    const gridWidth = map.width;
    const gridHeight = map.height;

    const isValid = (x, y) => {
        if (x < 0 || x >= gridWidth || y < 0 || y >= gridHeight) {
            return false;
        }

        for (const obs of obstacles) {
            if (obs.x === x && obs.y === y) {
                return false;
            }
        }
        return true;
    };

    const heuristic = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

    const openSet = [];
    const closedSet = new Set();
    const cameFrom = new Map();

    const gScore = new Map();
    const fScore = new Map();

    const startKey = `${start.x},${start.y}`;

    gScore.set(startKey, 0);
    fScore.set(startKey, heuristic(start, dest));
    openSet.push({ x: start.x, y: start.y, f: fScore.get(startKey) });

    while (openSet.length > 0) {
        openSet.sort((a, b) => a.f - b.f);
        const current = openSet.shift();
        const currentKey = `${current.x},${current.y}`;

        if (current.x === dest.x && current.y === dest.y) {
            const path = [];
            let curr = currentKey;
            while (cameFrom.has(curr)) {
                const [cx, cy] = curr.split(',').map(Number);
                path.push({ x: cx, y: cy });
                curr = cameFrom.get(curr);
            }
            const [sx, sy] = startKey.split(',').map(Number);
            path.push({ x: sx, y: sy });
            return path.reverse();
        }

        closedSet.add(currentKey);

        const neighbors = [
            { x: current.x + 1, y: current.y },
            { x: current.x - 1, y: current.y },
            { x: current.x, y: current.y + 1 },
            { x: current.x, y: current.y - 1 },
        ];

        for (const neighbor of neighbors) {
            const neighborKey = `${neighbor.x},${neighbor.y}`;
            if (closedSet.has(neighborKey)) {
                continue;
            }
            if (!isValid(neighbor.x, neighbor.y)) {
                continue;
            }

            const tentativeGScore = gScore.get(currentKey) + 1;

            if (tentativeGScore < (gScore.get(neighborKey) ?? Infinity)) {
                cameFrom.set(neighborKey, currentKey);
                gScore.set(neighborKey, tentativeGScore);
                const f = tentativeGScore + heuristic(neighbor, dest);
                fScore.set(neighborKey, f);

                if (
                    !openSet.find(n => n.x === neighbor.x && n.y === neighbor.y)
                ) {
                    openSet.push({ x: neighbor.x, y: neighbor.y, f });
                }
            }
        }
    }

    return null;
}

export async function validatePoints(mapId, start, dest) {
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
        debug(err);
        return Result.fail(500, 'validation_error', err.message);
    }
}

export async function validateMapConfig(mapId) {
    try {
        const map = await MapsRepository.findByPk(mapId, {
            include: [ObstaclesRepository, WaypointsRepository],
        });

        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        let configValid = true;

        map.obstacles?.forEach(obs => {
            if (
                obs.x < 0 ||
                obs.x >= map.width ||
                obs.y < 0 ||
                obs.y >= map.height
            ) {
                configValid = false;
            }
        });

        map.waypoints?.forEach(wp => {
            if (
                wp.x < 0 ||
                wp.x >= map.width ||
                wp.y < 0 ||
                wp.y >= map.height
            ) {
                configValid = false;
            }
        });

        if (!configValid) {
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
        debug(err);
        return Result.fail(500, 'validation_error', err.message);
    }
}

export function findPath(data) {
    try {
        const { start_point, destination_point, map_data } = data;

        const path = runAStar(
            map_data,
            start_point,
            destination_point,
            map_data.obstacles || [],
        );

        if (!path) {
            return Result.fail(404, 'path_not_found', 'No optimal path found.');
        }

        return Result.ok({ optimal_path: path });
    } catch (err) {
        debug(err);
        return Result.fail(500, 'algorithm_error', err.message);
    }
}

export function traverseMap(data) {
    try {
        const { optimal_path, map_data } = data;

        let valid = true;
        const obstacles = map_data.obstacles || [];

        for (const point of optimal_path) {
            if (obstacles.some(obs => obs.x === point.x && obs.y === point.y)) {
                valid = false;
                break;
            }
        }

        if (!valid) {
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
        debug(err);
        return Result.fail(500, 'traversal_error', err.message);
    }
}

export function optimizePath(data) {
    try {
        const { optimal_path, user_preferences } = data;

        let distance = 0;
        for (let i = 0; i < optimal_path.length - 1; i++) {
            distance +=
                Math.abs(optimal_path[i].x - optimal_path[i + 1].x) +
                Math.abs(optimal_path[i].y - optimal_path[i + 1].y);
        }

        const speed = user_preferences?.speed || 1;
        const duration = distance / speed;

        return Result.ok({
            optimized_path: optimal_path,
            distance,
            duration,
        });
    } catch (err) {
        debug(err);
        return Result.fail(500, 'optimization_error', err.message);
    }
}

export function validateStops(data) {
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
        debug(err);
        return Result.fail(500, 'validation_error', err.message);
    }
}

export async function saveRoute(data) {
    try {
        const { optimized_path, map_id } = data;

        const map = await MapsRepository.findByPk(map_id);
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const { 0: start, [optimized_path.length - 1]: end } = optimized_path;

        let distance = 0;
        for (let i = 0; i < optimized_path.length - 1; i++) {
            distance +=
                Math.abs(optimized_path[i].x - optimized_path[i + 1].x) +
                Math.abs(optimized_path[i].y - optimized_path[i + 1].y);
        }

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
        debug(err);
        return Result.fail(500, 'save_error', err.message);
    }
}

export default {
    validatePoints,
    validateMapConfig,
    findPath,
    traverseMap,
    optimizePath,
    validateStops,
    saveRoute,
};
