import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys */
const mockMapFindOne = jest.fn();
const mockMapVersionFindAll = jest.fn();
const mockMapVersionFindOne = jest.fn();
const mockMapVersionCreate = jest.fn();

jest.unstable_mockModule('../../../src/repository/main-repository.js', () => ({
    Map: {
        findOne: mockMapFindOne,
    },
    MapVersion: {
        findAll: mockMapVersionFindAll,
        findOne: mockMapVersionFindOne,
        create: mockMapVersionCreate,
    },
}));

const obstacleService =
    await import('../../../src/service/obstacle-service.js');

describe('obstacle-service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getObstacles', () => {
        it('should return base64 obstacles for latest version', async () => {
            mockMapFindOne.mockResolvedValue({ id: 'map-1' });
            mockMapVersionFindAll.mockResolvedValue([
                {
                    version: 2,
                    obstacles: Buffer.from([0b00000101]),
                },
            ]);

            const result = await obstacleService.getObstacles(
                'map-1',
                'user-1',
            );

            expect(result.ok).toBe(true);
            expect(result.data.version).toBe(2);
            expect(result.data.obstacles).toBe(
                Buffer.from([0b00000101]).toString('base64'),
            );

            expect(mockMapVersionFindAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { mapId: 'map-1' },
                    order: [['version', 'DESC']],
                    limit: 1,
                }),
            );
        });

        it('should return obstacles for a specific version', async () => {
            mockMapFindOne.mockResolvedValue({ id: 'map-1' });
            mockMapVersionFindAll.mockResolvedValue([
                {
                    version: 1,
                    obstacles: Buffer.from([0b00000001]),
                },
            ]);

            const result = await obstacleService.getObstacles(
                'map-1',
                'user-1',
                1,
            );

            expect(result.ok).toBe(true);
            expect(result.data.version).toBe(1);

            expect(mockMapVersionFindAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { mapId: 'map-1', version: 1 },
                }),
            );
        });

        it('should return 404 when map not found', async () => {
            mockMapFindOne.mockResolvedValue(null);

            const result = await obstacleService.getObstacles(
                'map-999',
                'user-1',
            );

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
            expect(result.error.code).toBe('map_not_found');
        });

        it('should return 404 when version not found', async () => {
            mockMapFindOne.mockResolvedValue({ id: 'map-1' });
            mockMapVersionFindAll.mockResolvedValue([]);

            const result = await obstacleService.getObstacles(
                'map-1',
                'user-1',
                99,
            );

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
            expect(result.error.code).toBe('version_not_found');
        });
    });

    describe('updateObstacles', () => {
        it('should create a new MapVersion with incremented version', async () => {
            // 4x4 grid → ceil(16/8) = 2 bytes
            const buf = Buffer.alloc(2);
            buf[0] = 0b00000101;
            const base64 = buf.toString('base64');

            mockMapFindOne.mockResolvedValue({
                id: 'map-1',
                width: 4,
                height: 4,
            });
            mockMapVersionFindOne.mockResolvedValue({ version: 1 });
            mockMapVersionCreate.mockResolvedValue({
                version: 2,
                obstacles: buf,
            });

            const result = await obstacleService.updateObstacles(
                'map-1',
                'user-1',
                base64,
            );

            expect(result.ok).toBe(true);
            expect(result.status).toBe(201);
            expect(result.data.version).toBe(2);
            expect(result.data.obstacles).toBe(base64);

            expect(mockMapVersionCreate).toHaveBeenCalledWith(
                expect.objectContaining({
                    mapId: 'map-1',
                    version: 2,
                    obstacles: buf,
                }),
            );
        });

        it('should create version 1 when no versions exist', async () => {
            const buf = Buffer.alloc(2);
            const base64 = buf.toString('base64');

            mockMapFindOne.mockResolvedValue({
                id: 'map-1',
                width: 4,
                height: 4,
            });
            mockMapVersionFindOne.mockResolvedValue(null);
            mockMapVersionCreate.mockResolvedValue({
                version: 1,
                obstacles: buf,
            });

            const result = await obstacleService.updateObstacles(
                'map-1',
                'user-1',
                base64,
            );

            expect(result.ok).toBe(true);
            expect(result.data.version).toBe(1);
        });

        it('should return 404 when map not found', async () => {
            const base64 = Buffer.alloc(1).toString('base64');

            mockMapFindOne.mockResolvedValue(null);

            const result = await obstacleService.updateObstacles(
                'map-999',
                'user-1',
                base64,
            );

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });

        it('should return 400 when buffer size does not match grid dimensions', async () => {
            // 4x4 grid expects 2 bytes, but we send 3
            const buf = Buffer.alloc(3);
            const base64 = buf.toString('base64');

            mockMapFindOne.mockResolvedValue({
                id: 'map-1',
                width: 4,
                height: 4,
            });

            const result = await obstacleService.updateObstacles(
                'map-1',
                'user-1',
                base64,
            );

            expect(result.ok).toBe(false);
            expect(result.status).toBe(400);
            expect(result.error.code).toBe('invalid_obstacle_size');
        });
    });
});
