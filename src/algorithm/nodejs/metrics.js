// @ts-check

/** @typedef {import('../../types/point.js').Point} Point */
/** @typedef {import('./pathfinding-types.d.ts').HeuristicFn} HeuristicFn */
/** @typedef {import('./pathfinding-types.d.ts').CostFn} CostFn */

/**
 * Euclidean distance: sqrt(dx^2 + dy^2)
 * Ideal for 8-way grids or arbitrary movement, mathematically precise.
 * Also works as a CostFn for 8-way grids (returns 1 for orthogonal, ~1.41 for diagonal).
 * @type {HeuristicFn}
 */
export const euclidean = (a, b) =>
    Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);

/**
 * Taxicab/Manhattan distance: |dx| + |dy|
 * Ideal for 4-way grids (N, S, E, W), absurdly quick.
 * @type {HeuristicFn}
 */
export const taxicab = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/**
 * Octile distance: max(dx, dy) + (sqrt(2) - 1) * min(dx, dy)
 * Ideal for 8-way grids where diagonal cost is sqrt(2).
 * This is the "Manhattan distance" equivalent for 8-way grids, saving a sqrt.
 * @type {HeuristicFn}
 */
export const octile = (a, b) => {
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);
    return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy);
};

/**
 * Chebyshev distance: max(dx, dy)
 * Ideal for 8-way grids where diagonal movement costs the same as orthogonal (cost = 1).
 * Also known as "King distance", as in this represents movements a king can make in Chess.
 * @type {HeuristicFn}
 */
export const chebyshev = (a, b) =>
    Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

/**
 * Returns 0 for any move, effectively turning A* into Dijkstra's algorithm.
 * @type {HeuristicFn}
 */
export const nullHeuristic = () => 0;

/**
 * Returns 1 for any move.
 * Use this only for 4-way grids or Chebyshev 8-way grids.
 * @type {CostFn}
 */
export const uniformCost = () => 1;
