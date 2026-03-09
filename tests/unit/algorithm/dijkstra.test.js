import { describe, expect, test } from '@jest/globals';
import { dijkstra } from '../../../src/algorithm/nodejs/dijkstra.js';
import { astar } from '../../../src/algorithm/nodejs/astar.js';
import { taxicab, uniformCost } from '../../../src/algorithm/nodejs/metrics.js';
import { createNeighborsFn } from '../../../src/algorithm/nodejs/neighbors.js';

describe('Dijkstra Algorithm', () => {
    const width = 10;
    const height = 10;
    const obstacles = null;
    const getNeighbors = createNeighborsFn(width, height, obstacles, false);

    test('should find the shortest path in an open grid', () => {
        const start = { x: 0, y: 0 };
        const goal = { x: 2, y: 2 };

        const result = dijkstra(start, goal, getNeighbors, uniformCost);

        expect(result.path).toBeDefined();
        // 0,0 -> 1,0 -> 2,0 -> 2,1 -> 2,2 (or similar)
        expect(result.path).toHaveLength(5);
        expect(result.path[0]).toEqual(start);
        expect(result.path[result.path.length - 1]).toEqual(goal);
        expect(result.stats.totalCost).toBe(4);
    });

    test('should find the same cost as A*', () => {
        const start = { x: 0, y: 0 };
        const goal = { x: 5, y: 5 };

        const dijkstraResult = dijkstra(start, goal, getNeighbors, uniformCost);
        const astarResult = astar(
            start,
            goal,
            getNeighbors,
            uniformCost,
            taxicab,
        );

        expect(dijkstraResult.stats.totalCost).toBe(
            astarResult.stats.totalCost,
        );
        // Dijkstra should generally visit more nodes than A* with a good heuristic
        expect(dijkstraResult.stats.nodesVisited).toBeGreaterThanOrEqual(
            astarResult.stats.nodesVisited,
        );
    });

    test('should handle obstacles', () => {
        // Create a wall at x=1
        // BitIndex = y * width + x
        const obs = new Uint8Array(Math.ceil((width * height) / 8));
        for (let y = 0; y < 9; y++) {
            const bitIndex = y * width + 1;
            const index = (bitIndex / 8) | 0;
            const bit = bitIndex % 8;
            obs[index] |= 1 << bit;
        }

        const neighborsWithObs = createNeighborsFn(width, height, obs, false);
        const start = { x: 0, y: 0 };
        const goal = { x: 2, y: 0 };

        const result = dijkstra(start, goal, neighborsWithObs, uniformCost);

        expect(result.path).toBeDefined();
        // Should go around the wall at y=9
        expect(result.stats.totalCost).toBeGreaterThan(2);
        expect(result.path[result.path.length - 1]).toEqual(goal);
    });
});
