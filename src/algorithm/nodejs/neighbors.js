// @ts-check

/** @typedef {import('../../types/point.js').Point} Point */
/** @typedef {import('./pathfinding-types.d.ts').GetNeighborsFn} NeighborFn */

/**
 * Creates a neighbor function that respects map boundaries and obstacles
 * @param {number} width
 * @param {number} height
 * @param {Uint8Array | null} obstacles
 * @param {boolean} [allowDiagonals=false]
 * @returns {NeighborFn}
 */
export function createNeighborsFn(
    width,
    height,
    obstacles,
    allowDiagonals = false,
) {
    /**
     * @param {number} x
     * @param {number} y
     * @returns {boolean}
     */
    const isWalkable = (x, y) => {
        if (x < 0 || x >= width || y < 0 || y >= height) {
            return false;
        }

        if (!obstacles) {
            return true;
        }

        const bitIndex = y * width + x;
        const index = (bitIndex / 8) | 0;
        const bit = bitIndex % 8;

        if (typeof obstacles[index] === 'undefined') {
            return false;
        }

        return (obstacles[index] & (1 << bit)) === 0;
    };

    return node => {
        const neighbors = [];
        const { x, y } = node;

        // Orthogonal movements
        const candidates = [
            { x: x + 1, y },
            { x: x - 1, y },
            { x, y: y + 1 },
            { x, y: y - 1 },
        ];

        // Diagonal movements
        if (allowDiagonals) {
            candidates.push(
                { x: x + 1, y: y + 1 },
                { x: x + 1, y: y - 1 },
                { x: x - 1, y: y + 1 },
                { x: x - 1, y: y - 1 },
            );
        }

        for (const candidate of candidates) {
            if (isWalkable(candidate.x, candidate.y)) {
                // TODO: Add customizability regarding cutting corners. That is, adding some requirement to check there's at least some orthogonal neighbor that's walkable before considering a corner walkable.
                neighbors.push(candidate);
            }
        }

        return neighbors;
    };
}
