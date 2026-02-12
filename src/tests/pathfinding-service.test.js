import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys, camelcase, id-length */

const mockMapsRepository = {
    findByPk: jest.fn(),
};

const mockRoutesRepository = {
    create: jest.fn(),
};

jest.unstable_mockModule('../repository/main-repository.js', () => ({
    MapsRepository: mockMapsRepository,
    ObstaclesRepository: {},
    WaypointsRepository: {},
    RoutesRepository: mockRoutesRepository,
    UsersRepository: {},
}));

const service = await import('../service/pathfinding-service.js');
const {
    validatePoints,
    validateMapConfig,
    findPath,
    traverseMap,
    optimizePath,
    validateStops,
    saveRoute,
} = service;

describe('Pathfinding service tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('validatePoints', () => {
        it('should return success for valid points within map bounds', async () => {
            mockMapsRepository.findByPk.mockResolvedValue({
                id: 1,
                width: 10,
                height: 10,
            });
            const result = await validatePoints(
                1,
                { x: 0, y: 0 },
                { x: 9, y: 9 },
            );
            expect(result.status).toBe(200);
        });

        it('should fail if map not found', async () => {
            mockMapsRepository.findByPk.mockResolvedValue(null);
            const result = await validatePoints(
                999,
                { x: 0, y: 0 },
                { x: 0, y: 0 },
            );
            expect(result.status).toBe(404);
            expect(result.error.code).toBe('map_not_found');
        });

        it('should fail if points are out of bounds', async () => {
            mockMapsRepository.findByPk.mockResolvedValue({
                id: 1,
                width: 10,
                height: 10,
            });
            const result = await validatePoints(
                1,
                { x: -1, y: 0 },
                { x: 5, y: 5 },
            );
            expect(result.status).toBe(400);
            expect(result.error.code).toBe('invalid_points');
        });
    });

    describe('validateMapConfig', () => {
        it('should validate correct configuration', async () => {
            mockMapsRepository.findByPk.mockResolvedValue({
                id: 1,
                width: 10,
                height: 10,
                obstacles: [{ x: 5, y: 5 }],
                waypoints: [{ x: 2, y: 2 }],
            });
            const result = await validateMapConfig(1);
            expect(result.status).toBe(200);
        });

        it('should fail if configuration has out of bounds items', async () => {
            mockMapsRepository.findByPk.mockResolvedValue({
                id: 1,
                width: 10,
                height: 10,
                obstacles: [{ x: 15, y: 5 }],
            });
            const result = await validateMapConfig(1);
            expect(result.status).toBe(400);
            expect(result.error.code).toBe('invalid_configuration');
        });

        it('should fail if map not found', async () => {
            mockMapsRepository.findByPk.mockResolvedValue(null);
            const result = await validateMapConfig(999);
            expect(result.status).toBe(404);
        });
    });

    describe('findPath (algorithm)', () => {
        it('should find a valid path on a clear map', async () => {
            const mapData = { width: 5, height: 5, obstacles: [] };
            const start = { x: 0, y: 0 };
            const dest = { x: 4, y: 0 };

            const result = await findPath({
                start_point: start,
                destination_point: dest,
                map_data: mapData,
            });

            expect(result.status).toBe(200);
            expect(result.data.optimal_path).toBeDefined();
            expect(result.data.optimal_path.length).toBeGreaterThan(0);
            expect(result.data.optimal_path[0]).toEqual(start);
            expect(
                result.data.optimal_path[result.data.optimal_path.length - 1],
            ).toEqual(dest);
        });

        it('should avoid obstacles', async () => {
            const mapData = {
                width: 3,
                height: 3,
                obstacles: [
                    { x: 1, y: 0 },
                    { x: 1, y: 1 },
                ],
            };
            const start = { x: 0, y: 0 };
            const dest = { x: 2, y: 0 };

            const result = await findPath({
                start_point: start,
                destination_point: dest,
                map_data: mapData,
            });

            expect(result.status).toBe(200);
            const path = result.data.optimal_path;
            const hitObstacle = path.some(
                p => (p.x === 1 && p.y === 0) || (p.x === 1 && p.y === 1),
            );
            expect(hitObstacle).toBe(false);
        });

        it('should return 404 if no path found', async () => {
            const mapData = {
                width: 3,
                height: 3,
                obstacles: [
                    { x: 1, y: 0 },
                    { x: 1, y: 1 },
                    { x: 1, y: 2 },
                ],
            };
            const start = { x: 0, y: 1 };
            const dest = { x: 2, y: 1 };

            const result = await findPath({
                start_point: start,
                destination_point: dest,
                map_data: mapData,
            });

            expect(result.status).toBe(404);
            expect(result.error.code).toBe('path_not_found');
        });
    });

    describe('traverseMap', () => {
        it('should confirm valid traversal', async () => {
            const mapData = { obstacles: [{ x: 5, y: 5 }] };
            const path = [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
            ];

            const result = await traverseMap({
                optimal_path: path,
                map_data: mapData,
            });
            expect(result.status).toBe(200);
        });

        it('should detect collision if path hits obstacle', async () => {
            const mapData = { obstacles: [{ x: 1, y: 0 }] };
            const path = [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
            ];

            const result = await traverseMap({
                optimal_path: path,
                map_data: mapData,
            });
            expect(result.status).toBe(400);
            expect(result.error.code).toBe('collision_detected');
        });
    });

    describe('optimizePath', () => {
        it('should calculate distance and duration based on preferences', async () => {
            const path = [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 2, y: 0 },
            ];
            const prefs = { speed: 2 };

            const result = await optimizePath({
                optimal_path: path,
                user_preferences: prefs,
            });

            expect(result.status).toBe(200);
            expect(result.data.distance).toBe(2);
            expect(result.data.duration).toBe(1);
        });
    });

    describe('validateStops', () => {
        it('should pass if all stops are visited', async () => {
            const path = [
                { x: 0, y: 0 },
                { x: 1, y: 1 },
                { x: 2, y: 2 },
            ];
            const stops = [{ x: 1, y: 1 }];

            const result = await validateStops({
                optimized_path: path,
                stopping_points: stops,
            });
            expect(result.status).toBe(200);
        });

        it('should fail if a stop is missed', async () => {
            const path = [
                { x: 0, y: 0 },
                { x: 2, y: 2 },
            ];
            const stops = [{ x: 1, y: 1 }];

            const result = await validateStops({
                optimized_path: path,
                stopping_points: stops,
            });
            expect(result.status).toBe(400);
            expect(result.error.code).toBe('stops_missed');
        });
    });

    describe('saveRoute', () => {
        it('should save route to database', async () => {
            mockMapsRepository.findByPk.mockResolvedValue({ id: 1 });
            mockRoutesRepository.create.mockResolvedValue({});

            const path = [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
            ];
            const result = await saveRoute({ optimized_path: path, map_id: 1 });

            expect(mockRoutesRepository.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    map_id: 1,
                    startX: 0,
                    startY: 0,
                    endX: 1,
                    endY: 0,
                    distance: 1,
                }),
            );
            expect(result.status).toBe(200);
        });

        it('should fail if map not found', async () => {
            mockMapsRepository.findByPk.mockResolvedValue(null);
            const result = await saveRoute({ optimized_path: [], map_id: 999 });
            expect(result.status).toBe(404);
        });
    });
});
