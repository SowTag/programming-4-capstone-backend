import { describe, expect, it } from '@jest/globals';
import {
    findPathGenerator,
    hasCyclicDependencies,
    hasPathRecursive,
    validateMapConfigStructure,
} from '../../../src/utils/validation-utils.js';

describe('validation-utils', () => {
    describe('validateMapConfigStructure', () => {
        it('should return true for valid config', () => {
            const config = {
                mapConfig: {
                    obstacles: [],
                    waypoints: [],
                },
            };
            expect(validateMapConfigStructure(config)).toBe(true);
        });

        it('should return false for invalid config', () => {
            const config = { mapConfig: { obstacles: [] } };
            expect(validateMapConfigStructure(config)).toBe(false);
        });
    });

    describe('hasPathRecursive', () => {
        it('should return true if a path exists', () => {
            const start = { x: 0, y: 0 };
            const end = { x: 2, y: 0 };
            const mapConfig = {
                height: 3,
                obstacles: [{ x: 1, y: 1 }],
                width: 3,
            };
            expect(hasPathRecursive(start, end, mapConfig)).toBe(true);
        });

        it('should return false if no path exists due to obstacles', () => {
            const start = { x: 0, y: 0 };
            const end = { x: 2, y: 0 };
            const mapConfig = {
                height: 3,
                obstacles: [
                    { x: 1, y: 0 },
                    { x: 1, y: 1 },
                    { x: 1, y: 2 },
                ],
                width: 3,
            };
            expect(hasPathRecursive(start, end, mapConfig)).toBe(false);
        });
    });

    describe('hasCyclicDependencies', () => {
        it('should return true if cycle exists', () => {
            const connections = [
                { source: 'A', target: 'B' },
                { source: 'B', target: 'C' },
                { source: 'C', target: 'A' },
            ];
            expect(hasCyclicDependencies(connections)).toBe(true);
        });

        it('should return false if no cycle exists', () => {
            const connections = [
                { source: 'A', target: 'B' },
                { source: 'B', target: 'C' },
            ];
            expect(hasCyclicDependencies(connections)).toBe(false);
        });
    });

    describe('findPathGenerator', () => {
        it('should yield a valid path', () => {
            const start = { x: 0, y: 0 };
            const end = { x: 2, y: 0 };
            const mapConfig = {
                height: 3,
                obstacles: [{ x: 1, y: 0 }],
                width: 3,
            };

            const generator = findPathGenerator(start, end, mapConfig);
            const result = generator.next();

            expect(result.done).toBe(false);
            expect(result.value).toBeInstanceOf(Array);
        });
    });
});
