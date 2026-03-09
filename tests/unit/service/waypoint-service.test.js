import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys */
const mockCreate = jest.fn();
const mockFindByPk = jest.fn();
const mockFindAll = jest.fn();
const mockDestroy = jest.fn();

jest.unstable_mockModule('../../../src/repository/main-repository.js', () => ({
    MapsRepository: { findByPk: jest.fn() },
    ObstaclesRepository: {},
    WaypointsRepository: {
        create: mockCreate,
        findByPk: mockFindByPk,
        findAll: mockFindAll,
        destroy: mockDestroy,
    },
    RoutesRepository: {},
    UsersRepository: {},
}));

const waypointService =
    await import('../../../src/service/waypoint-service.js');
const { MapsRepository } =
    await import('../../../src/repository/main-repository.js');

describe('waypoint-service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createWaypoint', () => {
        it('should create waypoint when map exists', async () => {
            MapsRepository.findByPk.mockResolvedValue({ id: 1 });
            mockCreate.mockResolvedValue({
                id: 1,
                map_id: 1,
                x: 2,
                y: 3,
                name: 'Point A',
                createdAt: '2026',
            });

            const result = await waypointService.createWaypoint({
                mapId: 1,
                position: { x: 2, y: 3 },
                name: 'Point A',
            });

            expect(result.ok).toBe(true);
            expect(result.status).toBe(201);
        });

        it('should return 404 when map not found', async () => {
            MapsRepository.findByPk.mockResolvedValue(null);

            const result = await waypointService.createWaypoint({
                mapId: 999,
                position: { x: 0, y: 0 },
                name: 'X',
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('getWaypointById', () => {
        it('should return waypoint when found', async () => {
            mockFindByPk.mockResolvedValue({
                id: 1,
                map_id: 1,
                x: 2,
                y: 3,
                name: 'A',
            });

            const result = await waypointService.getWaypointById(1);

            expect(result.ok).toBe(true);
        });

        it('should return 404 when not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await waypointService.getWaypointById(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('listWaypoints', () => {
        it('should list all waypoints', async () => {
            mockFindAll.mockResolvedValue([
                { id: 1, map_id: 1, x: 0, y: 0, name: 'A' },
            ]);

            const result = await waypointService.listWaypoints();

            expect(result.ok).toBe(true);
        });

        it('should filter by mapId', async () => {
            mockFindAll.mockResolvedValue([]);

            await waypointService.listWaypoints(1);

            expect(mockFindAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { map_id: 1 },
                }),
            );
        });
    });

    describe('updateWaypoint', () => {
        it('should update existing waypoint', async () => {
            const existing = {
                id: 1,
                update: jest.fn().mockResolvedValue(true),
                map_id: 1,
                x: 0,
                y: 0,
                name: 'A',
            };
            mockFindByPk.mockResolvedValue(existing);
            MapsRepository.findByPk.mockResolvedValue({ id: 1 });

            const result = await waypointService.updateWaypoint(1, {
                mapId: 1,
                position: { x: 5, y: 5 },
                name: 'Updated',
            });

            expect(result.ok).toBe(true);
        });

        it('should return 404 when waypoint not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await waypointService.updateWaypoint(999, {
                mapId: 1,
                position: { x: 0, y: 0 },
                name: 'X',
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('deleteWaypoint', () => {
        it('should delete existing waypoint', async () => {
            mockFindByPk.mockResolvedValue({ id: 1 });
            mockDestroy.mockResolvedValue(1);

            const result = await waypointService.deleteWaypoint(1);

            expect(result.ok).toBe(true);
            expect(result.status).toBe(204);
        });
    });
});
