import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys */
const mockCreate = jest.fn();
const mockFindByPk = jest.fn();
const mockFindAll = jest.fn();
const mockDestroy = jest.fn();
const mockBulkCreate = jest.fn();

jest.unstable_mockModule('../../src/repository/main-repository.js', () => ({
    MapsRepository: {
        create: mockCreate,
        findByPk: mockFindByPk,
        findAll: mockFindAll,
        destroy: mockDestroy,
        bulkCreate: mockBulkCreate,
    },
    ObstaclesRepository: {
        create: jest.fn(),
        destroy: jest.fn(),
        bulkCreate: mockBulkCreate,
    },
    WaypointsRepository: {
        destroy: jest.fn(),
    },
    RoutesRepository: {},
    UsersRepository: {},
}));

const mapService = await import('../../src/service/map-service.js');

describe('map-service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createMap', () => {
        it('should create map with obstacles', async () => {
            const mockMap = {
                id: 1,
                get: () => ({
                    id: 1,
                    name: 'Map',
                    width: 10,
                    height: 10,
                    obstacles: [],
                    waypoints: [],
                }),
            };
            mockCreate.mockResolvedValue(mockMap);
            mockFindByPk.mockResolvedValue(mockMap);

            const result = await mapService.createMap({
                name: 'Map',
                dimensions: { width: 10, height: 10 },
                obstacles: [],
            });

            expect(result.ok).toBe(true);
            expect(result.status).toBe(201);
        });

        it('should handle creation failure', async () => {
            mockCreate.mockRejectedValue(new Error('DB error'));

            const result = await mapService.createMap({
                name: 'Fail',
                dimensions: { width: 5, height: 5 },
                obstacles: [],
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(500);
        });
    });

    describe('getMapById', () => {
        it('should return map when found', async () => {
            const mockMap = {
                get: () => ({
                    id: 1,
                    name: 'Map',
                    width: 10,
                    height: 10,
                    obstacles: [],
                    waypoints: [],
                }),
            };
            mockFindByPk.mockResolvedValue(mockMap);

            const result = await mapService.getMapById(1);

            expect(result.ok).toBe(true);
            expect(result.data.name).toBe('Map');
        });

        it('should return 404 when not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await mapService.getMapById(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('listMaps', () => {
        it('should list all maps', async () => {
            mockFindAll.mockResolvedValue([
                {
                    get: () => ({
                        id: 1,
                        name: 'A',
                        width: 5,
                        height: 5,
                        obstacles: [],
                        waypoints: [],
                    }),
                },
            ]);

            const result = await mapService.listMaps();

            expect(result.ok).toBe(true);
            expect(result.data).toHaveLength(1);
        });
    });

    describe('updateMap', () => {
        it('should update existing map', async () => {
            const existing = {
                id: 1,
                update: jest.fn().mockResolvedValue(true),
            };
            mockFindByPk.mockResolvedValueOnce(existing).mockResolvedValueOnce({
                get: () => ({
                    id: 1,
                    name: 'Updated',
                    width: 5,
                    height: 5,
                    obstacles: [],
                    waypoints: [],
                }),
            });

            const { ObstaclesRepository } =
                await import('../../src/repository/main-repository.js');
            ObstaclesRepository.destroy.mockResolvedValue(0);

            const result = await mapService.updateMap(1, {
                name: 'Updated',
                dimensions: { width: 5, height: 5 },
                obstacles: [],
            });

            expect(result.ok).toBe(true);
        });

        it('should return 404 when map not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await mapService.updateMap(999, {
                name: 'X',
                dimensions: { width: 1, height: 1 },
                obstacles: [],
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('deleteMap', () => {
        it('should delete existing map', async () => {
            mockFindByPk.mockResolvedValue({ id: 1 });
            mockDestroy.mockResolvedValue(1);

            const { ObstaclesRepository, WaypointsRepository } =
                await import('../../src/repository/main-repository.js');
            ObstaclesRepository.destroy.mockResolvedValue(0);
            WaypointsRepository.destroy.mockResolvedValue(0);

            const result = await mapService.deleteMap(1);

            expect(result.ok).toBe(true);
            expect(result.status).toBe(204);
        });

        it('should return 404 when map not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await mapService.deleteMap(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('validateMapId', () => {
        it('should resolve if UUID is valid and map exists', async () => {
            const uuid = '3b47e69f-788d-4b19-b81b-0b4a2fd92799';
            mockFindByPk.mockResolvedValue({ id: 1 });

            await expect(mapService.validateMapId(uuid)).resolves.toBe(
                'The map ID exists in the database.',
            );
        });

        it('should reject if Map does not exist', async () => {
            const uuid = '3b47e69f-788d-4b19-b81b-0b4a2fd92799';
            mockFindByPk.mockResolvedValue(null);

            await expect(mapService.validateMapId(uuid)).rejects.toThrow(
                'The map ID does not exist in the database.',
            );
        });
    });
});
