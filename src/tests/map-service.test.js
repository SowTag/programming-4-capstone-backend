import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys, camelcase, id-length */

// This test has a bunch of shady unstable_ methods from jest. still not sure how they don't non-experimentally
// Support ESM in 2026 lol
// Guess vibe coders don't test (?

const mockMapsRepository = {
    create: jest.fn(),
    findByPk: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    findAll: jest.fn(),
    hasMany: jest.fn(),
    sync: jest.fn(),
};

const mockObstaclesRepository = {
    bulkCreate: jest.fn(),
    destroy: jest.fn(),
    sync: jest.fn(),
};

const mockWaypointsRepository = {
    destroy: jest.fn(),
    sync: jest.fn(),
};

jest.unstable_mockModule('../repository/main-repository.js', () => ({
    MapsRepository: mockMapsRepository,
    ObstaclesRepository: mockObstaclesRepository,
    WaypointsRepository: mockWaypointsRepository,
    RoutesRepository: { sync: jest.fn() },
    UsersRepository: { sync: jest.fn() },
}));

const service = await import('../service/map-service.js');
const { createMap, getMapById, listMaps, updateMap, deleteMap } = service;

describe('Map service CRUD operations', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createMap', () => {
        it('should create a map successfully', async () => {
            const mapData = {
                name: 'Test Map',
                dimensions: { width: 10, height: 10 },
                obstacles: [{ x: 1, y: 1 }],
            };

            mockMapsRepository.create.mockResolvedValue({
                id: 1,
                name: 'Test Map',
                width: 10,
                height: 10,
                createdAt: new Date(),
                updatedAt: new Date(),
                get() {
                    return this;
                },
            });

            mockMapsRepository.findByPk.mockResolvedValue({
                id: 1,
                name: 'Test Map',
                width: 10,
                height: 10,
                obstacles: [{ id: 1, x: 1, y: 1, size: 1, map_id: 1 }],
                createdAt: new Date(),
                updatedAt: new Date(),
                get() {
                    return this;
                },
            });

            const result = await createMap(mapData);

            expect(mockMapsRepository.create).toHaveBeenCalledWith({
                name: 'Test Map',
                width: 10,
                height: 10,
            });
            expect(mockObstaclesRepository.bulkCreate).toHaveBeenCalled();
            expect(result.status).toBe(201);
            expect(result.data.id).toBe(1);
        });

        it('should handle errors during creation', async () => {
            mockMapsRepository.create.mockRejectedValue(
                new Error('Database error'),
            );

            const result = await createMap({
                name: 'Fail',
                dimensions: { width: 5, height: 5 },
            });

            expect(result.status).toBe(500);
            expect(result.error.code).toBe('map_create_failed');
        });
    });

    describe('listMaps', () => {
        it('should list all maps', async () => {
            const mockMaps = [
                {
                    id: 1,
                    name: 'Test Map 1',
                    width: 10,
                    height: 10,
                    obstacles: [],
                    waypoints: [],
                    get: () => ({
                        id: 1,
                        name: 'Test Map 1',
                        width: 10,
                        height: 10,
                        obstacles: [],
                        waypoints: [],
                    }),
                },
                {
                    id: 2,
                    name: 'Test Map 2',
                    width: 20,
                    height: 20,
                    obstacles: [],
                    waypoints: [],
                    get: () => ({
                        id: 2,
                        name: 'Test Map 2',
                        width: 20,
                        height: 20,
                        obstacles: [],
                        waypoints: [],
                    }),
                },
            ];

            mockMapsRepository.findAll.mockResolvedValue(mockMaps);

            const result = await listMaps();

            expect(result.status).toBe(200);
            expect(result.data).toHaveLength(2);
            expect(result.data[0].id).toBe(1);
            expect(result.data[1].id).toBe(2);
            expect(mockMapsRepository.findAll).toHaveBeenCalled();
        });

        it('should handle errors during listing', async () => {
            mockMapsRepository.findAll.mockRejectedValue(new Error('DB Error'));

            const result = await listMaps();

            expect(result.status).toBe(500);
            expect(result.error.code).toBe('map_list_failed');
        });
    });

    describe('getMapById', () => {
        it('should return a map if it exists', async () => {
            const mapData = {
                id: 1,
                name: 'Found Map',
                width: 20,
                height: 20,
                obstacles: [],
                createdAt: new Date(),
                updatedAt: new Date(),
                get() {
                    return this;
                },
            };

            mockMapsRepository.findByPk.mockResolvedValue(mapData);

            const result = await getMapById(1);

            expect(result.status).toBe(200);
            expect(result.data.id).toBe(1);
        });

        it('should return 404 if map does not exist', async () => {
            mockMapsRepository.findByPk.mockResolvedValue(null);

            const result = await getMapById(999);

            expect(result.status).toBe(404);
            expect(result.error.code).toBe('map_not_found');
        });
    });

    describe('updateMap', () => {
        it('should update a map successfully', async () => {
            const existingMap = {
                id: 1,
                update: jest.fn().mockResolvedValue(true),
                get() {
                    return this;
                },
            };

            mockMapsRepository.findByPk
                .mockResolvedValueOnce(existingMap)
                .mockResolvedValueOnce({
                    id: 1,
                    name: 'Updated Map',
                    width: 15,
                    height: 15,
                    obstacles: [],
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    get() {
                        return this;
                    },
                });

            const updateData = {
                name: 'Updated Map',
                dimensions: { width: 15, height: 15 },
                obstacles: [],
            };

            const result = await updateMap(1, updateData);

            expect(existingMap.update).toHaveBeenCalled();
            expect(mockObstaclesRepository.destroy).toHaveBeenCalled();
            expect(result.data.name).toBe('Updated Map');
        });

        it('should return 404 when updating non-existent map', async () => {
            mockMapsRepository.findByPk.mockResolvedValue(null);

            const result = await updateMap(999, { name: 'New' });

            expect(result.status).toBe(404);
        });
    });

    describe('deleteMap', () => {
        it('should delete a map successfully', async () => {
            mockMapsRepository.findByPk.mockResolvedValue({ id: 1 });
            mockMapsRepository.destroy.mockResolvedValue(1);

            const result = await deleteMap(1);

            expect(mockObstaclesRepository.destroy).toHaveBeenCalled();
            expect(mockWaypointsRepository.destroy).toHaveBeenCalled();
            expect(mockMapsRepository.destroy).toHaveBeenCalled();
            expect(result.status).toBe(204);
        });

        it('should return 404 when deleting non-existent map', async () => {
            mockMapsRepository.findByPk.mockResolvedValue(null);

            const result = await deleteMap(999);

            expect(result.status).toBe(404);
        });
    });
});
