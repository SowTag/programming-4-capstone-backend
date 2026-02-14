import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys, camelcase, id-length */

const mockMapsRepository = {
    findByPk: jest.fn(),
};

const mockRoutesRepository = {
    create: jest.fn(),
    findByPk: jest.fn(),
    destroy: jest.fn(),
    findAll: jest.fn(),
};

jest.unstable_mockModule('../repository/main-repository.js', () => ({
    MapsRepository: mockMapsRepository,
    ObstaclesRepository: {},
    WaypointsRepository: {},
    RoutesRepository: mockRoutesRepository,
    UsersRepository: {},
}));

const service = await import('../service/route-service.js');
const { createRoute, getRouteById, listRoutes, deleteRoute } = service;

describe('Route service CRUD operations', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createRoute', () => {
        it('should create a route successfully', async () => {
            const routeData = {
                mapId: 1,
                distance: 10,
                start: { x: 0, y: 0 },
                end: { x: 5, y: 5 },
            };

            mockMapsRepository.findByPk.mockResolvedValue({ id: 1 });

            mockRoutesRepository.create.mockResolvedValue({
                id: 1,
                map_id: 1,
                distance: 10,
                startX: 0,
                startY: 0,
                endX: 5,
                endY: 5,
                createdAt: new Date(),
                updatedAt: new Date(),
                get() {
                    return this;
                },
            });

            const result = await createRoute(routeData);

            expect(mockMapsRepository.findByPk).toHaveBeenCalledWith(1);
            expect(mockRoutesRepository.create).toHaveBeenCalledWith({
                distance: 10,
                endX: 5,
                endY: 5,
                map_id: 1,
                startX: 0,
                startY: 0,
            });
            expect(result.status).toBe(201);
            expect(result.data.id).toBe(1);
        });

        it('should fail if map does not exist', async () => {
            mockMapsRepository.findByPk.mockResolvedValue(null);
            const result = await createRoute({ mapId: 999 });
            expect(result.status).toBe(404);
            expect(result.error.code).toBe('map_not_found');
        });
    });

    describe('listRoutes', () => {
        it('should list all routes', async () => {
            const mockRoutes = [
                {
                    id: 1,
                    map_id: 1,
                    distance: 10,
                    startX: 0,
                    startY: 0,
                    endX: 5,
                    endY: 5,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    get: () => ({
                        id: 1,
                        map_id: 1,
                        distance: 10,
                        startX: 0,
                        startY: 0,
                        endX: 5,
                        endY: 5,
                    }),
                },
            ];

            mockRoutesRepository.findAll.mockResolvedValue(mockRoutes);

            const result = await listRoutes();

            expect(result.status).toBe(200);
            expect(result.data).toHaveLength(1);
            expect(mockRoutesRepository.findAll).toHaveBeenCalledWith({
                where: {},
            });
        });

        it('should list routes by mapId', async () => {
            const mockRoutes = [
                {
                    id: 1,
                    map_id: 1,
                    distance: 10,
                    startX: 0,
                    startY: 0,
                    endX: 5,
                    endY: 5,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    get: () => ({
                        id: 1,
                        map_id: 1,
                        distance: 10,
                        startX: 0,
                        startY: 0,
                        endX: 5,
                        endY: 5,
                    }),
                },
            ];

            mockRoutesRepository.findAll.mockResolvedValue(mockRoutes);

            const result = await listRoutes(1);

            expect(result.status).toBe(200);
            expect(result.data).toHaveLength(1);
            expect(mockRoutesRepository.findAll).toHaveBeenCalledWith({
                where: { map_id: 1 },
            });
        });

        it('should handle errors during listing', async () => {
            mockRoutesRepository.findAll.mockRejectedValue(
                new Error('DB error'),
            );

            const result = await listRoutes();

            expect(result.status).toBe(500);
            expect(result.error.code).toBe('route_list_failed');
        });
    });

    describe('getRouteById', () => {
        it('should return a route if found', async () => {
            mockRoutesRepository.findByPk.mockResolvedValue({
                id: 1,
                map_id: 1,
                distance: 10,
                startX: 0,
                startY: 0,
                endX: 5,
                endY: 5,
                get() {
                    return this;
                },
            });

            const result = await getRouteById(1);

            expect(result.status).toBe(200);
            expect(result.data.id).toBe(1);
        });

        it('should return 404 if route not found', async () => {
            mockRoutesRepository.findByPk.mockResolvedValue(null);
            const result = await getRouteById(999);
            expect(result.status).toBe(404);
            expect(result.error.code).toBe('route_not_found');
        });
    });

    describe('deleteRoute', () => {
        it('should delete a route successfully', async () => {
            mockRoutesRepository.findByPk.mockResolvedValue({ id: 1 });
            mockRoutesRepository.destroy.mockResolvedValue(1);

            const result = await deleteRoute(1);

            expect(mockRoutesRepository.destroy).toHaveBeenCalledWith({
                where: { id: 1 },
            });
            expect(result.status).toBe(204);
        });

        it('should return 404 if route not found', async () => {
            mockRoutesRepository.findByPk.mockResolvedValue(null);
            const result = await deleteRoute(999);
            expect(result.status).toBe(404);
        });
    });
});
