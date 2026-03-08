import { describe, expect, it } from '@jest/globals';
import { runAStar } from '../../../src/algorithm/astar-legacy.js';

/* eslint-disable sort-keys, id-length */

describe('A* pathfinding algorithm', () => {
    it('should find a straight path on a clear map', () => {
        const map = { width: 5, height: 5 };
        const path = runAStar(map, { x: 0, y: 0 }, { x: 4, y: 0 }, []);

        expect(path).toBeDefined();
        expect(path.length).toBeGreaterThan(0);
        expect(path[0]).toEqual({ x: 0, y: 0 });
        expect(path[path.length - 1]).toEqual({ x: 4, y: 0 });
    });

    it('should navigate around obstacles', () => {
        const map = { width: 5, height: 5 };
        const obstacles = [
            { x: 1, y: 0 },
            { x: 1, y: 1 },
            { x: 1, y: 2 },
        ];
        const path = runAStar(map, { x: 0, y: 0 }, { x: 2, y: 0 }, obstacles);

        expect(path).toBeDefined();
        const hitsObstacle = path.some(p =>
            obstacles.some(o => o.x === p.x && o.y === p.y),
        );
        expect(hitsObstacle).toBe(false);
        expect(path[path.length - 1]).toEqual({ x: 2, y: 0 });
    });

    it('should return null when no path exists', () => {
        const map = { width: 3, height: 3 };
        const obstacles = [
            { x: 1, y: 0 },
            { x: 1, y: 1 },
            { x: 1, y: 2 },
        ];
        const path = runAStar(map, { x: 0, y: 1 }, { x: 2, y: 1 }, obstacles);

        expect(path).toBeNull();
    });

    it('should handle start equals destination', () => {
        const map = { width: 5, height: 5 };
        const path = runAStar(map, { x: 2, y: 2 }, { x: 2, y: 2 }, []);

        expect(path).toBeDefined();
        expect(path).toHaveLength(1);
        expect(path[0]).toEqual({ x: 2, y: 2 });
    });

    it('should find path on a 1x1 map with no obstacles', () => {
        const map = { width: 1, height: 1 };
        const path = runAStar(map, { x: 0, y: 0 }, { x: 0, y: 0 }, []);

        expect(path).toBeDefined();
        expect(path).toHaveLength(1);
    });

    it('should find diagonal-ish path avoiding central obstacle', () => {
        const map = { width: 3, height: 3 };
        const obstacles = [{ x: 1, y: 1 }];
        const path = runAStar(map, { x: 0, y: 0 }, { x: 2, y: 2 }, obstacles);

        expect(path).toBeDefined();
        const hitsObstacle = path.some(p => p.x === 1 && p.y === 1);
        expect(hitsObstacle).toBe(false);
    });

    it('should find path even when start is on an obstacle position', () => {
        const map = { width: 3, height: 3 };
        const obstacles = [{ x: 0, y: 0 }];
        const path = runAStar(map, { x: 0, y: 0 }, { x: 2, y: 2 }, obstacles);

        expect(path).toBeDefined();
        expect(path[0]).toEqual({ x: 0, y: 0 });
        expect(path[path.length - 1]).toEqual({ x: 2, y: 2 });
    });
});
