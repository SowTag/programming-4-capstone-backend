import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys */
const mockRouteFindAll = jest.fn();
const mockRouteFindOne = jest.fn();
const mockRouteDestroy = jest.fn();
const mockMapFindByPk = jest.fn();
const mockRouteCreate = jest.fn();

const mockWorkerPool = {
    events: {
        on: jest.fn(),
        once: jest.fn(),
        emit: jest.fn(),
    },
};

jest.unstable_mockModule('../../../src/repository/main-repository.js', () => ({
    Map: {
        findByPk: mockMapFindByPk,
    },
    MapVersion: {},
    Route: {
        findAll: mockRouteFindAll,
        findOne: mockRouteFindOne,
        create: mockRouteCreate,
    },
    RouteStatistics: {},
    Waypoint: {
        bulkCreate: jest.fn(),
    },
}));

jest.unstable_mockModule('../../../src/service/worker-pool.js', () => ({
    createWorkerPool: jest.fn(() => mockWorkerPool),
    getActiveJobs: jest.fn(() => []),
    getPendingJobs: jest.fn(() => []),
    getPoolStats: jest.fn(() => ({})),
    submitJob: jest.fn(),
}));

// Better mock for node:timers/promises
const mockSetTimeout = jest.fn(
    () =>
        new Promise(() => {
            // This promise is not meant to resolve by default
        }),
);
jest.unstable_mockModule('node:timers/promises', () => ({
    default: {
        setTimeout: mockSetTimeout,
    },
    setTimeout: mockSetTimeout,
}));

const routeService = await import('../../../src/service/route-service.js');

describe('route-service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockSetTimeout.mockImplementation(
            () =>
                new Promise(() => {
                    /* Empty */
                }),
        );
    });

    describe('createRoute', () => {
        it('should return 202 when map exists and has a version', async () => {
            mockMapFindByPk.mockResolvedValue({
                id: 1,
                width: 100,
                height: 100,
                MapVersions: [{ id: 100, version: 1 }],
            });

            mockSetTimeout.mockResolvedValue();

            const result = await routeService.createRoute(1, {
                start: { x: 0, y: 0 },
                end: { x: 5, y: 5 },
            });

            expect(result.ok).toBe(true);
            expect(result.status).toBe(202);
            expect(result.data).toEqual({
                message: 'Job is running in background',
                success: true,
            });
        });

        it('should return 404 when map not found', async () => {
            mockMapFindByPk.mockResolvedValue(null);

            const result = await routeService.createRoute(999, {
                start: { x: 0, y: 0 },
                end: { x: 1, y: 1 },
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });

        it('should return 500 when map has no versions', async () => {
            mockMapFindByPk.mockResolvedValue({ id: 1, MapVersions: [] });

            const result = await routeService.createRoute(1, {
                start: { x: 0, y: 0 },
                end: { x: 1, y: 1 },
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(500);
        });
    });

    describe('getRouteById', () => {
        it('should return route with mapped version and base64 path', async () => {
            mockMapFindByPk.mockResolvedValue({ id: 1 });
            const mockRoute = {
                toJSON: () => ({
                    id: 10,
                    path: Buffer.from('pathdata'),
                    MapVersion: { version: 5 },
                }),
            };
            mockRouteFindOne.mockResolvedValue(mockRoute);

            const result = await routeService.getRouteById(1, 10);

            expect(result.ok).toBe(true);
            expect(result.data.id).toBe(10);
            expect(result.data.version).toBe(5);
            expect(result.data.path).toBe(
                Buffer.from('pathdata').toString('base64'),
            );
            expect(result.data.MapVersion).toBeUndefined();
        });

        it('should return 404 when route not found', async () => {
            mockMapFindByPk.mockResolvedValue({ id: 1 });
            mockRouteFindOne.mockResolvedValue(null);

            const result = await routeService.getRouteById(1, 999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('listRoutes', () => {
        it('should list all routes excluding paths but including versions', async () => {
            mockMapFindByPk.mockResolvedValue({ id: 1 });
            mockRouteFindAll.mockResolvedValue([
                {
                    toJSON: () => ({ id: 10, MapVersion: { version: 5 } }),
                },
                {
                    toJSON: () => ({ id: 11, MapVersion: { version: 6 } }),
                },
            ]);

            const result = await routeService.listRoutes(1);

            expect(result.ok).toBe(true);
            expect(result.data).toHaveLength(2);
            expect(result.data[0].version).toBe(5);
            expect(result.data[0].MapVersion).toBeUndefined();
            expect(result.data[1].version).toBe(6);
        });

        it('should return 404 when map not found', async () => {
            mockMapFindByPk.mockResolvedValue(null);

            const result = await routeService.listRoutes(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('deleteRoute', () => {
        it('should delete existing route', async () => {
            const mockRoute = {
                id: 10,
                destroy: mockRouteDestroy,
                MapVersion: { mapId: 1 },
            };
            mockRouteFindOne.mockResolvedValue(mockRoute);
            mockRouteDestroy.mockResolvedValue(1);

            const result = await routeService.deleteRoute(1, 10);

            expect(result.ok).toBe(true);
            expect(result.status).toBe(204);
            expect(mockRouteDestroy).toHaveBeenCalled();
        });

        it('should return 404 when route not found', async () => {
            mockRouteFindOne.mockResolvedValue(null);

            const result = await routeService.deleteRoute(1, 999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });
});
