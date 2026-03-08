import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys */
const mockFindByPk = jest.fn();
const mockCreate = jest.fn();
const mockFindAll = jest.fn();
const mockDestroy = jest.fn();

jest.unstable_mockModule('../../../src/repository/main-repository.js', () => ({
    MapsRepository: {
        findByPk: mockFindByPk,
        create: mockCreate,
        findAll: mockFindAll,
        destroy: mockDestroy,
    },
    ObstaclesRepository: {
        findByPk: jest.fn(),
        create: jest.fn(),
        findAll: jest.fn(),
        destroy: jest.fn(),
    },
    WaypointsRepository: { destroy: jest.fn() },
    RoutesRepository: { create: jest.fn() },
    UsersRepository: {},
}));

const { findPath, validatePoints, traverseMap, optimizePath, validateStops } =
    await import('../../../src/service/legacy-pathfinding-service.js');

describe('pathfinding-service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('findPath with strategy pattern', () => {
        it('should use default A* algorithm', () => {
            const result = findPath({
                start_point: { x: 0, y: 0 },
                destination_point: { x: 2, y: 0 },
                map_data: { width: 5, height: 5, obstacles: [] },
            });

            expect(result.ok).toBe(true);
            expect(result.data.optimal_path).toBeDefined();
            expect(result.data.optimal_path[0]).toEqual({ x: 0, y: 0 });
        });

        it('should accept a custom algorithm function', () => {
            const customAlgorithm = jest.fn().mockReturnValue([
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 2, y: 0 },
            ]);

            const result = findPath(
                {
                    start_point: { x: 0, y: 0 },
                    destination_point: { x: 2, y: 0 },
                    map_data: { width: 5, height: 5, obstacles: [] },
                },
                customAlgorithm,
            );

            expect(customAlgorithm).toHaveBeenCalled();
            expect(result.ok).toBe(true);
            expect(result.data.optimal_path).toHaveLength(3);
        });

        it('should return fail when no path found', () => {
            const noPathAlgorithm = jest.fn().mockReturnValue(null);

            const result = findPath(
                {
                    start_point: { x: 0, y: 0 },
                    destination_point: { x: 2, y: 0 },
                    map_data: { width: 5, height: 5, obstacles: [] },
                },
                noPathAlgorithm,
            );

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('validatePoints', () => {
        it('should validate points within bounds', async () => {
            mockFindByPk.mockResolvedValue({ width: 10, height: 10 });

            const result = await validatePoints(
                1,
                { x: 0, y: 0 },
                { x: 5, y: 5 },
            );

            expect(result.ok).toBe(true);
        });

        it('should fail when map not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await validatePoints(
                999,
                { x: 0, y: 0 },
                { x: 5, y: 5 },
            );

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });

        it('should fail when points are out of bounds', async () => {
            mockFindByPk.mockResolvedValue({ width: 5, height: 5 });

            const result = await validatePoints(
                1,
                { x: 0, y: 0 },
                { x: 10, y: 10 },
            );

            expect(result.ok).toBe(false);
            expect(result.status).toBe(400);
        });
    });

    describe('traverseMap', () => {
        it('should detect collisions', () => {
            const result = traverseMap({
                optimal_path: [
                    { x: 0, y: 0 },
                    { x: 1, y: 0 },
                ],
                map_data: { obstacles: [{ x: 1, y: 0 }] },
            });

            expect(result.ok).toBe(false);
            expect(result.error.code).toBe('collision_detected');
        });

        it('should pass when no collisions', () => {
            const result = traverseMap({
                optimal_path: [
                    { x: 0, y: 0 },
                    { x: 1, y: 0 },
                ],
                map_data: { obstacles: [{ x: 2, y: 2 }] },
            });

            expect(result.ok).toBe(true);
        });
    });

    describe('optimizePath', () => {
        it('should calculate distance and duration', () => {
            const result = optimizePath({
                optimal_path: [
                    { x: 0, y: 0 },
                    { x: 1, y: 0 },
                    { x: 2, y: 0 },
                ],
                user_preferences: { speed: 2 },
            });

            expect(result.ok).toBe(true);
            expect(result.data.distance).toBe(2);
            expect(result.data.duration).toBe(1);
        });

        it('should default speed to 1', () => {
            const result = optimizePath({
                optimal_path: [
                    { x: 0, y: 0 },
                    { x: 1, y: 0 },
                ],
                user_preferences: {},
            });

            expect(result.data.duration).toBe(1);
        });
    });

    describe('validateStops', () => {
        it('should pass when all stops are visited', () => {
            const result = validateStops({
                optimized_path: [
                    { x: 0, y: 0 },
                    { x: 1, y: 0 },
                    { x: 2, y: 0 },
                ],
                stopping_points: [
                    { x: 0, y: 0 },
                    { x: 2, y: 0 },
                ],
            });

            expect(result.ok).toBe(true);
        });

        it('should fail when stops are missed', () => {
            const result = validateStops({
                optimized_path: [
                    { x: 0, y: 0 },
                    { x: 1, y: 0 },
                ],
                stopping_points: [{ x: 5, y: 5 }],
            });

            expect(result.ok).toBe(false);
            expect(result.error.code).toBe('stops_missed');
        });
    });
});
