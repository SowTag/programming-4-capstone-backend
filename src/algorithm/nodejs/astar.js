// @ts-check
import { performance } from 'node:perf_hooks';

/** @typedef {import('../../types/point.js').Point} Point */
/** @typedef {import('./pathfinding-types.d.ts').GetNeighborsFn} NeighborFn */
/** @typedef {import('./pathfinding-types.d.ts').CostFn} CostFn */
/** @typedef {import('./pathfinding-types.d.ts').HeuristicFn} HeuristicFn */
/** @typedef {import('./pathfinding-types.d.ts').PathfindingResult} PathfindingResult */

/**
 * Runs the A* pathfinding algorithm
 * @param {Point} start
 * @param {Point} goal
 * @param {NeighborFn} getNeighbors
 * @param {CostFn} cost
 * @param {HeuristicFn} heuristic
 * @returns {PathfindingResult}
 */
// eslint-disable-next-line max-params
export function astar(start, goal, getNeighbors, cost, heuristic) {
    const startTime = performance.now();
    let nodesVisited = 0;

    const startKey = `${start.x},${start.y}`;
    const goalKey = `${goal.x},${goal.y}`;

    /** @type {Map<string, number>} */
    const gScore = new Map();
    gScore.set(startKey, 0);

    /** @type {Map<string, number>} */
    const fScore = new Map();
    fScore.set(startKey, heuristic(start, goal));

    /** @type {Map<string, Point>} */
    const cameFrom = new Map();

    /** @type {Point[]} */
    const openSet = [start];

    while (openSet.length > 0) {
        // Sort by fScore to get the node with the lowest estimate
        // I should really use a priority queue here but whatever, it's JS.
        openSet.sort((a, b) => {
            const fa = fScore.get(`${a.x},${a.y}`) ?? Infinity;
            const fb = fScore.get(`${b.x},${b.y}`) ?? Infinity;
            return fa - fb;
        });

        const current = openSet.shift();
        if (!current) {
            break;
        }

        nodesVisited++;
        const currentKey = `${current.x},${current.y}`;

        if (currentKey === goalKey) {
            const path = reconstructPath(cameFrom, current);
            const totalCost = gScore.get(currentKey) ?? 0;
            return {
                path,
                stats: {
                    nodesVisited,
                    pathLength: path.length,
                    timeTakenMs: performance.now() - startTime,
                    totalCost,
                },
            };
        }

        const neighbors = getNeighbors(current);
        for (const neighbor of neighbors) {
            const neighborKey = `${neighbor.x},${neighbor.y}`;
            const tentativeGScore =
                (gScore.get(currentKey) ?? Infinity) + cost(current, neighbor);

            if (tentativeGScore < (gScore.get(neighborKey) ?? Infinity)) {
                cameFrom.set(neighborKey, current);
                gScore.set(neighborKey, tentativeGScore);
                fScore.set(
                    neighborKey,
                    tentativeGScore + heuristic(neighbor, goal),
                );

                if (
                    !openSet.some(p => p.x === neighbor.x && p.y === neighbor.y)
                ) {
                    openSet.push(neighbor);
                }
            }
        }
    }

    return {
        path: null,
        stats: {
            nodesVisited,
            pathLength: 0,
            timeTakenMs: performance.now() - startTime,
            totalCost: 0,
        },
    };
}

/**
 * Reconstructs the path from the cameFrom map
 * @param {Map<string, Point>} cameFrom
 * @param {Point} current
 * @returns {Point[]}
 */
function reconstructPath(cameFrom, current) {
    const totalPath = [current];
    let currKey = `${current.x},${current.y}`;
    while (cameFrom.has(currKey)) {
        const prev = cameFrom.get(currKey);
        if (!prev) {
            break;
        }
        totalPath.push(prev);
        currKey = `${prev.x},${prev.y}`;
    }
    return totalPath.reverse();
}
