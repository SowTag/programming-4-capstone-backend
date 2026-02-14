import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys, camelcase, id-length */

const mockMapsRepository = {
    findByPk: jest.fn(),
};

const mockWaypointsRepository = {
    create: jest.fn(),
    findByPk: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    findAll: jest.fn(),
};

jest.unstable_mockModule('../repository/main-repository.js', () => ({
    MapsRepository: mockMapsRepository,
    ObstaclesRepository: {},
    WaypointsRepository: mockWaypointsRepository,
    RoutesRepository: {},
    UsersRepository: {},
}));

const service = await import('../service/waypoint-service.js');
const {
    createWaypoint,
    getWaypointById,
    listWaypoints,
    updateWaypoint,
    deleteWaypoint,
} = service;

describe('Waypoint service CRUD operations', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createWaypoint', () => {
        it('should create a waypoint successfully', async () => {
            const waypointData = {
                mapId: 1,
                position: { x: 2, y: 2 },
                name: 'Start',
            };

            mockMapsRepository.findByPk.mockResolvedValue({ id: 1 });

            mockWaypointsRepository.create.mockResolvedValue({
                id: 1,
                map_id: 1,
                x: 2,
                y: 2,
                name: 'Start',
                createdAt: new Date(),
                updatedAt: new Date(),
                get() {
                    return this;
                },
            });

            const result = await createWaypoint(waypointData);

            expect(mockMapsRepository.findByPk).toHaveBeenCalledWith(1);
            expect(mockWaypointsRepository.create).toHaveBeenCalled();
            expect(result.status).toBe(201);
            expect(result.data.id).toBe(1);
        });

        it('should fail if map does not exist', async () => {
            mockMapsRepository.findByPk.mockResolvedValue(null);

            const result = await createWaypoint({
                mapId: 999,
                position: { x: 1, y: 1 },
            });

            expect(result.status).toBe(404);
            expect(result.error.code).toBe('map_not_found');
        });
    });

    describe('listWaypoints', () => {
        it('should list all waypoints', async () => {
            const mockWaypoints = [
                {
                    id: 1,
                    map_id: 1,
                    x: 5,
                    y: 5,
                    name: 'Point A',
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    get: () => ({
                        id: 1,
                        map_id: 1,
                        x: 5,
                        y: 5,
                        name: 'Point A',
                    }),
                },
            ];

            mockWaypointsRepository.findAll.mockResolvedValue(mockWaypoints);

            const result = await listWaypoints();

            expect(result.status).toBe(200);
            expect(result.data).toHaveLength(1);
            expect(mockWaypointsRepository.findAll).toHaveBeenCalledWith({
                where: {},
            });
        });

        it('should list waypoints by mapId', async () => {
            const mockWaypoints = [
                {
                    id: 1,
                    map_id: 1,
                    x: 5,
                    y: 5,
                    name: 'Point A',
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    get: () => ({
                        id: 1,
                        map_id: 1,
                        x: 5,
                        y: 5,
                        name: 'Point A',
                    }),
                },
            ];

            mockWaypointsRepository.findAll.mockResolvedValue(mockWaypoints);

            const result = await listWaypoints(1);

            expect(result.status).toBe(200);
            expect(result.data).toHaveLength(1);
            expect(mockWaypointsRepository.findAll).toHaveBeenCalledWith({
                where: { map_id: 1 },
            });
        });

        it('should handle errors during listing', async () => {
            mockWaypointsRepository.findAll.mockRejectedValue(
                new Error('DB Error'),
            );

            const result = await listWaypoints();

            expect(result.status).toBe(500);
            expect(result.error.code).toBe('waypoint_list_failed');
        });
    });

    describe('getWaypointById', () => {
        it('should return a waypoint if it exists', async () => {
            mockWaypointsRepository.findByPk.mockResolvedValue({
                id: 1,
                map_id: 1,
                x: 2,
                y: 2,
                name: 'Start',
                createdAt: new Date(),
                updatedAt: new Date(),
                get() {
                    return this;
                },
            });

            const result = await getWaypointById(1);

            expect(result.status).toBe(200);
            expect(result.data.id).toBe(1);
        });

        it('should return 404 if waypoint does not exist', async () => {
            mockWaypointsRepository.findByPk.mockResolvedValue(null);

            const result = await getWaypointById(999);

            expect(result.status).toBe(404);
        });
    });

    describe('updateWaypoint', () => {
        it('should update a waypoint successfully', async () => {
            const existingWaypoint = {
                id: 1,
                update: jest.fn().mockResolvedValue(true),
                get() {
                    return this;
                },
            };

            mockWaypointsRepository.findByPk.mockResolvedValue(
                existingWaypoint,
            );
            mockMapsRepository.findByPk.mockResolvedValue({ id: 1 });

            const updateData = {
                mapId: 1,
                position: { x: 3, y: 3 },
                name: 'Moved',
            };

            await updateWaypoint(1, updateData);

            expect(existingWaypoint.update).toHaveBeenCalledWith({
                map_id: 1,
                x: 3,
                y: 3,
                name: 'Moved',
            });
        });

        it('should fail if waypoint not found', async () => {
            mockWaypointsRepository.findByPk.mockResolvedValue(null);
            const result = await updateWaypoint(999, {});
            expect(result.status).toBe(404);
        });

        it('should fail if new map does not exist', async () => {
            mockWaypointsRepository.findByPk.mockResolvedValue({ id: 1 });
            mockMapsRepository.findByPk.mockResolvedValue(null);

            const result = await updateWaypoint(1, { mapId: 999 });
            expect(result.status).toBe(404);
        });
    });

    describe('deleteWaypoint', () => {
        it('should delete a waypoint successfully', async () => {
            mockWaypointsRepository.findByPk.mockResolvedValue({ id: 1 });
            mockWaypointsRepository.destroy.mockResolvedValue(1);

            const result = await deleteWaypoint(1);

            expect(mockWaypointsRepository.destroy).toHaveBeenCalledWith({
                where: { id: 1 },
            });
            expect(result.status).toBe(204);
        });

        it('should fail if waypoint not found', async () => {
            mockWaypointsRepository.findByPk.mockResolvedValue(null);
            const result = await deleteWaypoint(999);
            expect(result.status).toBe(404);
        });
    });
});
