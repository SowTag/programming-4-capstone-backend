import { describe, expect, test } from '@jest/globals';
import { astar } from '../../../src/algorithm/nodejs/astar.js';
import {
    chebyshev,
    euclidean,
    octile,
    taxicab,
    uniformCost,
} from '../../../src/algorithm/nodejs/metrics.js';
import { createNeighborsFn } from '../../../src/algorithm/nodejs/neighbors.js';

describe('A* Algorithm', () => {
    const width = 10;
    const height = 10;
    const obstacles = null;

    describe('4-way movement (Taxicab)', () => {
        const getNeighbors = createNeighborsFn(width, height, obstacles, false);

        test('should find a path in an open grid', () => {
            const start = { x: 0, y: 0 };
            const goal = { x: 2, y: 2 };
            const result = astar(
                start,
                goal,
                getNeighbors,
                uniformCost,
                taxicab,
            );

            expect(result.path).toBeDefined();
            // 0,0 -> 1,0 -> 2,0 -> 2,1 -> 2,2
            expect(result.path).toHaveLength(5);
            expect(result.stats.totalCost).toBe(4);
        });

        test('should return null path when goal is unreachable', () => {
            // Create a wall completely surrounding the goal
            const obs = new Uint8Array(Math.ceil((width * height) / 8));
            const goal = { x: 5, y: 5 };
            const surrounding = [
                { x: 4, y: 4 },
                { x: 5, y: 4 },
                { x: 6, y: 4 },
                { x: 4, y: 5 },
                { x: 6, y: 5 },
                { x: 4, y: 6 },
                { x: 5, y: 6 },
                { x: 6, y: 6 },
            ];
            for (const p of surrounding) {
                const bitIndex = p.y * width + p.x;
                obs[bitIndex >> 3] |= 1 << (bitIndex % 8);
            }

            const neighborsWithWall = createNeighborsFn(
                width,
                height,
                obs,
                false,
            );
            const start = { x: 0, y: 0 };
            const result = astar(
                start,
                goal,
                neighborsWithWall,
                uniformCost,
                taxicab,
            );

            expect(result.path).toBeNull();
            expect(result.stats.pathLength).toBe(0);
        });
    });

    describe('8-way movement', () => {
        const getNeighbors = createNeighborsFn(width, height, obstacles, true);

        test('should find a diagonal path with Chebyshev', () => {
            const start = { x: 0, y: 0 };
            const goal = { x: 2, y: 2 };
            // In Chebyshev, diagonal move cost is 1
            const result = astar(
                start,
                goal,
                getNeighbors,
                uniformCost,
                chebyshev,
            );

            expect(result.path).toBeDefined();
            // 0,0 -> 1,1 -> 2,2
            expect(result.path).toHaveLength(3);
            expect(result.stats.totalCost).toBe(2);
        });

        test('should find a path with Euclidean cost', () => {
            const start = { x: 0, y: 0 };
            const goal = { x: 2, y: 2 };
            const result = astar(
                start,
                goal,
                getNeighbors,
                euclidean,
                euclidean,
            );

            expect(result.path).toBeDefined();
            expect(result.stats.totalCost).toBeCloseTo(2 * Math.SQRT2);
        });

        test('should find a path with Octile', () => {
            const start = { x: 0, y: 0 };
            const goal = { x: 2, y: 2 };
            const result = astar(start, goal, getNeighbors, euclidean, octile);

            expect(result.path).toBeDefined();
            expect(result.stats.totalCost).toBeCloseTo(2 * Math.SQRT2);
        });
    });
});
