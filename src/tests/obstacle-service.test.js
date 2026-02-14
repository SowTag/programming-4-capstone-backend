import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys, camelcase, id-length, no-invalid-this */

const mockMapsRepository = {
    findByPk: jest.fn(),
};

const mockObstaclesRepository = {
    create: jest.fn(),
    findByPk: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    findAll: jest.fn(),
};

jest.unstable_mockModule('../repository/main-repository.js', () => ({
    MapsRepository: mockMapsRepository,
    ObstaclesRepository: mockObstaclesRepository,
    WaypointsRepository: {},
    RoutesRepository: {},
    UsersRepository: {},
}));

const service = await import('../service/obstacle-service.js');
const {
    createObstacle,
    getObstacleById,
    listObstacles,
    updateObstacle,
    deleteObstacle,
} = service;

describe('Obstacle service CRUD operations', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createObstacle', () => {
        it('should create an obstacle successfully', async () => {
            const obstacleData = {
                mapId: 1,
                position: { x: 5, y: 5 },
                size: 1,
            };

            mockMapsRepository.findByPk.mockResolvedValue({ id: 1 });

            mockObstaclesRepository.create.mockResolvedValue({
                id: 1,
                map_id: 1,
                x: 5,
                y: 5,
                size: 1,
                createdAt: new Date(),
                updatedAt: new Date(),
                get() {
                    return this;
                },
            });

            const result = await createObstacle(obstacleData);

            expect(mockMapsRepository.findByPk).toHaveBeenCalledWith(1);
            expect(mockObstaclesRepository.create).toHaveBeenCalled();
            expect(result.status).toBe(201);
            expect(result.data.id).toBe(1);
        });

        it('should fail if map does not exist', async () => {
            mockMapsRepository.findByPk.mockResolvedValue(null);

            const result = await createObstacle({
                mapId: 999,
                position: { x: 1, y: 1 },
            });

            expect(result.status).toBe(404);
            expect(result.error.code).toBe('map_not_found');
        });
    });

    describe('listObstacles', () => {
        it('should list all obstacles', async () => {
            const mockObstacles = [
                {
                    id: 1,
                    map_id: 1,
                    x: 5,
                    y: 5,
                    size: 1,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    get: () => ({
                        id: 1,
                        map_id: 1,
                        x: 5,
                        y: 5,
                        size: 1,
                    }),
                },
            ];

            mockObstaclesRepository.findAll.mockResolvedValue(mockObstacles);

            const result = await listObstacles();

            expect(result.status).toBe(200);
            expect(result.data).toHaveLength(1);
            expect(mockObstaclesRepository.findAll).toHaveBeenCalledWith({
                where: {},
            });
        });

        it('should list obstacles by mapId', async () => {
            const mockObstacles = [
                {
                    id: 1,
                    map_id: 1,
                    x: 5,
                    y: 5,
                    size: 1,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    get: () => ({
                        id: 1,
                        map_id: 1,
                        x: 5,
                        y: 5,
                        size: 1,
                    }),
                },
            ];

            mockObstaclesRepository.findAll.mockResolvedValue(mockObstacles);

            const result = await listObstacles(1);

            expect(result.status).toBe(200);
            expect(result.data).toHaveLength(1);
            expect(mockObstaclesRepository.findAll).toHaveBeenCalledWith({
                where: { map_id: 1 },
            });
        });

        it('should handle errors during listing', async () => {
            mockObstaclesRepository.findAll.mockRejectedValue(
                new Error('DB error'),
            );

            const result = await listObstacles();

            expect(result.status).toBe(500);
            expect(result.error.code).toBe('obstacle_list_failed');
        });
    });

    describe('getObstacleById', () => {
        it('should return an obstacle if it exists', async () => {
            mockObstaclesRepository.findByPk.mockResolvedValue({
                id: 1,
                map_id: 1,
                x: 5,
                y: 5,
                size: 1,
                createdAt: new Date(),
                updatedAt: new Date(),
                get() {
                    return this;
                },
            });

            const result = await getObstacleById(1);

            expect(result.status).toBe(200);
            expect(result.data.id).toBe(1);
        });

        it('should return 404 if obstacle does not exist', async () => {
            mockObstaclesRepository.findByPk.mockResolvedValue(null);

            const result = await getObstacleById(999);

            expect(result.status).toBe(404);
        });
    });

    describe('updateObstacle', () => {
        it('should update an obstacle successfully', async () => {
            const existingObstacle = {
                id: 1,
                map_id: 1,
                x: 5,
                y: 5,
                size: 1,
                update: jest.fn().mockImplementation(function (data) {
                    Object.assign(this, data);
                    return Promise.resolve(this);
                }),
                get() {
                    return this;
                },
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            mockObstaclesRepository.findByPk.mockResolvedValue(
                existingObstacle,
            );
            mockMapsRepository.findByPk.mockResolvedValue({ id: 1 });

            const updateData = {
                mapId: 1,
                position: { x: 6, y: 6 },
                size: 2,
            };

            const result = await updateObstacle(1, updateData);

            expect(existingObstacle.update).toHaveBeenCalled();
            expect(result.data.position.x).toBe(6);
            expect(result.data.position.y).toBe(6);
            expect(existingObstacle.update).toHaveBeenCalledWith({
                map_id: 1,
                size: 2,
                x: 6,
                y: 6,
            });
        });

        it('should fail if obstacle not found', async () => {
            mockObstaclesRepository.findByPk.mockResolvedValue(null);
            const result = await updateObstacle(999, {});
            expect(result.status).toBe(404);
            expect(result.error.code).toBe('obstacle_not_found');
        });

        it('should fail if new map does not exist', async () => {
            mockObstaclesRepository.findByPk.mockResolvedValue({ id: 1 });
            mockMapsRepository.findByPk.mockResolvedValue(null);

            const result = await updateObstacle(1, { mapId: 999 });
            expect(result.status).toBe(404);
            expect(result.error.code).toBe('map_not_found');
        });
    });

    describe('deleteObstacle', () => {
        it('should delete an obstacle successfully', async () => {
            mockObstaclesRepository.findByPk.mockResolvedValue({ id: 1 });
            mockObstaclesRepository.destroy.mockResolvedValue(1);

            const result = await deleteObstacle(1);

            expect(mockObstaclesRepository.destroy).toHaveBeenCalledWith({
                where: { id: 1 },
            });
            expect(result.status).toBe(204);
        });

        it('should fail if obstacle not found', async () => {
            mockObstaclesRepository.findByPk.mockResolvedValue(null);
            const result = await deleteObstacle(999);
            expect(result.status).toBe(404);
        });
    });
});
