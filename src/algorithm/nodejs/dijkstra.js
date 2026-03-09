// @ts-check
import { astar } from './astar.js';
import { nullHeuristic } from './metrics.js';

/** @typedef {import('../../types/point.js').Point} Point */
/** @typedef {import('./pathfinding-types.d.ts').GetNeighborsFn} NeighborFn */
/** @typedef {import('./pathfinding-types.d.ts').CostFn} CostFn */
/** @typedef {import('./pathfinding-types.d.ts').PathfindingResult} PathfindingResult */

/**
 * Runs Dijkstra's algorithm (A* with a null heuristic)
 * @param {Point} start
 * @param {Point} goal
 * @param {NeighborFn} getNeighbors
 * @param {CostFn} cost
 * @returns {PathfindingResult}
 */
export function dijkstra(start, goal, getNeighbors, cost) {
    return astar(start, goal, getNeighbors, cost, nullHeuristic);
}
