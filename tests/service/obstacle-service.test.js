import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys */
const mockCreate = jest.fn();
const mockFindByPk = jest.fn();
const mockFindAll = jest.fn();
const mockDestroy = jest.fn();

jest.unstable_mockModule('../../src/repository/main-repository.js', () => ({
    MapsRepository: { findByPk: jest.fn() },
    ObstaclesRepository: {
        create: mockCreate,
        findByPk: mockFindByPk,
        findAll: mockFindAll,
        destroy: mockDestroy,
    },
    WaypointsRepository: {},
    RoutesRepository: {},
    UsersRepository: {},
}));

const obstacleService = await import('../../src/service/obstacle-service.js');
const { MapsRepository } =
    await import('../../src/repository/main-repository.js');

describe('obstacle-service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createObstacle', () => {
        it('should create obstacle when map exists', async () => {
            MapsRepository.findByPk.mockResolvedValue({ id: 1 });
            mockCreate.mockResolvedValue({
                id: 1,
                map_id: 1,
                x: 2,
                y: 3,
                size: 1,
                createdAt: '2026',
            });

            const result = await obstacleService.createObstacle({
                mapId: 1,
                position: { x: 2, y: 3 },
                size: 1,
            });

            expect(result.ok).toBe(true);
            expect(result.status).toBe(201);
        });

        it('should return 404 when map not found', async () => {
            MapsRepository.findByPk.mockResolvedValue(null);

            const result = await obstacleService.createObstacle({
                mapId: 999,
                position: { x: 0, y: 0 },
                size: 1,
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('getObstacleById', () => {
        it('should return obstacle when found', async () => {
            mockFindByPk.mockResolvedValue({
                id: 1,
                map_id: 1,
                x: 2,
                y: 3,
                size: 1,
            });

            const result = await obstacleService.getObstacleById(1);

            expect(result.ok).toBe(true);
        });

        it('should return 404 when not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await obstacleService.getObstacleById(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('listObstacles', () => {
        it('should list all obstacles', async () => {
            mockFindAll.mockResolvedValue([
                { id: 1, map_id: 1, x: 0, y: 0, size: 1 },
            ]);

            const result = await obstacleService.listObstacles();

            expect(result.ok).toBe(true);
        });

        it('should filter by mapId', async () => {
            mockFindAll.mockResolvedValue([]);

            const result = await obstacleService.listObstacles(1);

            expect(mockFindAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { map_id: 1 },
                }),
            );
            expect(result.ok).toBe(true);
        });
    });

    describe('updateObstacle', () => {
        it('should update existing obstacle', async () => {
            const existing = {
                id: 1,
                map_id: 1,
                x: 0,
                y: 0,
                size: 1,
                update: jest.fn().mockResolvedValue(true),
            };
            mockFindByPk.mockResolvedValue(existing);
            MapsRepository.findByPk.mockResolvedValue({ id: 1 });

            const result = await obstacleService.updateObstacle(1, {
                mapId: 1,
                position: { x: 5, y: 5 },
                size: 2,
            });

            expect(result.ok).toBe(true);
        });

        it('should return 404 when obstacle not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await obstacleService.updateObstacle(999, {
                mapId: 1,
                position: { x: 0, y: 0 },
                size: 1,
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('deleteObstacle', () => {
        it('should delete existing obstacle', async () => {
            mockFindByPk.mockResolvedValue({ id: 1 });
            mockDestroy.mockResolvedValue(1);

            const result = await obstacleService.deleteObstacle(1);

            expect(result.ok).toBe(true);
            expect(result.status).toBe(204);
        });
    });
});
