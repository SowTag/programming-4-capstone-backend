import debugLib from 'debug';
import { astar } from '../algorithm/nodejs/astar.js';
import { dijkstra } from '../algorithm/nodejs/dijkstra.js';
import {
    chebyshev,
    euclidean,
    octile,
    taxicab,
    uniformCost,
} from '../algorithm/nodejs/metrics.js';
import { createNeighborsFn } from '../algorithm/nodejs/neighbors.js';

const debug = debugLib('app:pathfinding-engines');

/**
 * @typedef {import('../types/point.js').Point} Point
 * @typedef {import('../algorithm/nodejs/pathfinding-types.d.ts').PathfindingResult} PathfindingResult
 * @typedef {{
 *  start: Point,
 *  end: Point,
 *  mapWidth: number,
 *  mapHeight: number,
 *  obstacles: Uint8Array | null
 * }} JobRequest
 */

/**
 * @callback PathfindingRunner
 * @param {JobRequest} request
 * @returns {PathfindingResult}
 */

// ENGINES[execution engine][algorithm][distance metric]
/** @type {Record<string, Record<string, Record<string, PathfindingRunner>>>} */
export const ENGINES = Object.freeze({
    nodejs: {
        astar: {
            chebyshev: request => {
                const getNeighbors = createNeighborsFn(
                    request.mapWidth,
                    request.mapHeight,
                    request.obstacles,
                    true,
                );
                return astar(
                    request.start,
                    request.end,
                    getNeighbors,
                    uniformCost,
                    chebyshev,
                );
            },
            euclidean: request => {
                const getNeighbors = createNeighborsFn(
                    request.mapWidth,
                    request.mapHeight,
                    request.obstacles,
                    true,
                );
                return astar(
                    request.start,
                    request.end,
                    getNeighbors,
                    euclidean,
                    euclidean,
                );
            },
            octile: request => {
                const getNeighbors = createNeighborsFn(
                    request.mapWidth,
                    request.mapHeight,
                    request.obstacles,
                    true,
                );
                return astar(
                    request.start,
                    request.end,
                    getNeighbors,
                    euclidean,
                    octile,
                );
            },
            taxicab: request => {
                const getNeighbors = createNeighborsFn(
                    request.mapWidth,
                    request.mapHeight,
                    request.obstacles,
                    false,
                );
                return astar(
                    request.start,
                    request.end,
                    getNeighbors,
                    uniformCost,
                    taxicab,
                );
            },
        },
        dijkstra: {
            chebyshev: request => {
                const getNeighbors = createNeighborsFn(
                    request.mapWidth,
                    request.mapHeight,
                    request.obstacles,
                    true,
                );
                return dijkstra(
                    request.start,
                    request.end,
                    getNeighbors,
                    uniformCost,
                );
            },
            euclidean: request => {
                const getNeighbors = createNeighborsFn(
                    request.mapWidth,
                    request.mapHeight,
                    request.obstacles,
                    true,
                );
                return dijkstra(
                    request.start,
                    request.end,
                    getNeighbors,
                    euclidean,
                );
            },
            octile: request => {
                const getNeighbors = createNeighborsFn(
                    request.mapWidth,
                    request.mapHeight,
                    request.obstacles,
                    true,
                );
                return dijkstra(
                    request.start,
                    request.end,
                    getNeighbors,
                    euclidean,
                );
            },
            taxicab: request => {
                const getNeighbors = createNeighborsFn(
                    request.mapWidth,
                    request.mapHeight,
                    request.obstacles,
                    false,
                );
                return dijkstra(
                    request.start,
                    request.end,
                    getNeighbors,
                    uniformCost,
                );
            },
        },
    },
});

function printEngineCombinations(obj, depth = 0) {
    let count = 0;

    for (const [key, value] of Object.entries(obj)) {
        debug(`${'\t'.repeat(depth)} ${key}`);

        if (value && typeof value === 'object' && !Array.isArray(value)) {
            count += printEngineCombinations(value, depth + 1);
        } else {
            count++;
        }
    }

    return count;
}

debug('available engine combinations:');
const count = printEngineCombinations(ENGINES);
debug(count, 'combinations available');
