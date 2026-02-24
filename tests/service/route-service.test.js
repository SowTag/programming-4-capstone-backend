import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys */
const mockCreate = jest.fn();
const mockFindByPk = jest.fn();
const mockFindAll = jest.fn();
const mockDestroy = jest.fn();

jest.unstable_mockModule('../../src/repository/main-repository.js', () => ({
    MapsRepository: { findByPk: jest.fn() },
    ObstaclesRepository: {},
    WaypointsRepository: {},
    RoutesRepository: {
        create: mockCreate,
        findByPk: mockFindByPk,
        findAll: mockFindAll,
        destroy: mockDestroy,
    },
    UsersRepository: {},
}));

const routeService = await import('../../src/service/route-service.js');
const { MapsRepository } =
    await import('../../src/repository/main-repository.js');

describe('route-service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createRoute', () => {
        it('should create route when map exists', async () => {
            MapsRepository.findByPk.mockResolvedValue({ id: 1 });
            mockCreate.mockResolvedValue({
                id: 1,
                map_id: 1,
                startX: 0,
                startY: 0,
                endX: 5,
                endY: 5,
                distance: 10,
                createdAt: '2024',
            });

            const result = await routeService.createRoute({
                mapId: 1,
                start: { x: 0, y: 0 },
                end: { x: 5, y: 5 },
                distance: 10,
            });

            expect(result.ok).toBe(true);
            expect(result.status).toBe(201);
        });

        it('should return 404 when map not found', async () => {
            MapsRepository.findByPk.mockResolvedValue(null);

            const result = await routeService.createRoute({
                mapId: 999,
                start: { x: 0, y: 0 },
                end: { x: 1, y: 1 },
                distance: 2,
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('getRouteById', () => {
        it('should return route when found', async () => {
            mockFindByPk.mockResolvedValue({
                id: 1,
                map_id: 1,
                startX: 0,
                startY: 0,
                endX: 5,
                endY: 5,
                distance: 10,
            });

            const result = await routeService.getRouteById(1);

            expect(result.ok).toBe(true);
        });

        it('should return 404 when not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await routeService.getRouteById(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('listRoutes', () => {
        it('should list all routes', async () => {
            mockFindAll.mockResolvedValue([
                {
                    id: 1,
                    map_id: 1,
                    startX: 0,
                    startY: 0,
                    endX: 5,
                    endY: 5,
                    distance: 10,
                },
            ]);

            const result = await routeService.listRoutes();

            expect(result.ok).toBe(true);
        });

        it('should filter by mapId', async () => {
            mockFindAll.mockResolvedValue([]);

            await routeService.listRoutes(1);

            expect(mockFindAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { map_id: 1 },
                }),
            );
        });
    });

    describe('deleteRoute', () => {
        it('should delete existing route', async () => {
            mockFindByPk.mockResolvedValue({ id: 1 });
            mockDestroy.mockResolvedValue(1);

            const result = await routeService.deleteRoute(1);

            expect(result.ok).toBe(true);
            expect(result.status).toBe(204);
        });

        it('should return 404 when route not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await routeService.deleteRoute(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });
});
