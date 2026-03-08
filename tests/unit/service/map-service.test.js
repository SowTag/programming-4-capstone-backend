import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys */
const mockCreate = jest.fn();
const mockFindByPk = jest.fn();
const mockFindOne = jest.fn();
const mockFindAll = jest.fn();
const mockDestroy = jest.fn();
const mockUpdate = jest.fn();

jest.unstable_mockModule('../../../src/repository/main-repository.js', () => ({
    Map: {
        create: mockCreate,
        findByPk: mockFindByPk,
        findOne: mockFindOne,
        findAll: mockFindAll,
        destroy: mockDestroy,
    },
    MapVersion: {
        create: jest.fn(),
    },
}));

const mapService = await import('../../../src/service/map-service.js');

describe('map-service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createMap', () => {
        it('should create map and initial MapVersion', async () => {
            const mockMap = {
                id: 1,
                get: () => ({
                    id: 1,
                    name: 'Map',
                    width: 10,
                    height: 10,
                }),
            };
            mockCreate.mockResolvedValue(mockMap);
            mockFindByPk.mockResolvedValue(mockMap);

            const result = await mapService.createMap(123, {
                name: 'Map',
                width: 10,
                height: 10,
            });

            expect(result.ok).toBe(true);
            expect(result.status).toBe(201);
            expect(mockCreate).toHaveBeenCalledWith({
                name: 'Map',
                width: 10,
                height: 10,
                userId: 123,
            });
        });

        it('should handle creation failure', async () => {
            mockCreate.mockRejectedValue(new Error('DB error'));

            const result = await mapService.createMap(123, {
                name: 'Fail',
                width: 5,
                height: 5,
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(500);
        });
    });

    describe('getMapById', () => {
        it('should return map with base64 encoded obstacles when found', async () => {
            const mockMap = {
                MapVersions: [
                    {
                        version: 1,
                        obstacles: Buffer.from('zeroed_data'),
                    },
                ],
                get: () => ({
                    id: 1,
                    name: 'Map',
                    width: 10,
                    height: 10,
                }),
            };
            mockFindOne.mockResolvedValue(mockMap);

            const result = await mapService.getMapById(1, 123);

            expect(result.ok).toBe(true);
            expect(result.data.name).toBe('Map');
            expect(result.data.version).toBe(1);
            expect(result.data.obstacles).toBe(
                Buffer.from('zeroed_data').toString('base64'),
            );
        });

        it('should query for a specific version when provided', async () => {
            const mockMap = {
                MapVersions: [
                    {
                        version: 2,
                        obstacles: Buffer.from('v2_data'),
                    },
                ],
                get: () => ({
                    id: 1,
                    name: 'Map',
                    width: 10,
                    height: 10,
                }),
            };
            mockFindOne.mockResolvedValue(mockMap);

            const result = await mapService.getMapById(1, 123, 2);

            expect(result.ok).toBe(true);
            expect(result.data.version).toBe(2);
            expect(mockFindOne).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { id: 1, userId: 123 },
                }),
            );
            // eslint-disable-next-line prefer-destructuring
            const callArgs = mockFindOne.mock.calls[0][0];
            expect(callArgs.include[0].where).toEqual({ version: 2 });
        });

        it('should return 404 when not found or unauthorized', async () => {
            mockFindOne.mockResolvedValue(null);

            const result = await mapService.getMapById(999, 123);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('listMaps', () => {
        it('should list all maps for a specific user', async () => {
            mockFindAll.mockResolvedValue([
                {
                    get: () => ({
                        id: 1,
                        name: 'A',
                        width: 5,
                        height: 5,
                    }),
                },
            ]);

            const result = await mapService.listMaps(123);

            expect(result.ok).toBe(true);
            expect(result.data).toHaveLength(1);
            expect(mockFindAll).toHaveBeenCalledWith({
                where: { userId: 123 },
            });
        });
    });

    describe('updateMap', () => {
        it('should update existing map belonging to user', async () => {
            const existing = {
                id: 1,
                update: mockUpdate,
                get: () => ({
                    id: 1,
                    name: 'Updated',
                    width: 5,
                    height: 5,
                }),
            };
            mockUpdate.mockResolvedValue(true);
            mockFindOne.mockResolvedValue(existing);

            const result = await mapService.updateMap(1, 123, {
                name: 'Updated',
            });

            expect(result.ok).toBe(true);
            expect(mockUpdate).toHaveBeenCalledWith({ name: 'Updated' });
        });

        it('should return 404 when map not found or unauthorized', async () => {
            mockFindOne.mockResolvedValue(null);

            const result = await mapService.updateMap(999, 123, {
                name: 'X',
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('deleteMap', () => {
        it('should delete existing map belonging to user', async () => {
            const existing = {
                id: 1,
                destroy: mockDestroy,
            };
            mockDestroy.mockResolvedValue(1);
            mockFindOne.mockResolvedValue(existing);

            const result = await mapService.deleteMap(1, 123);

            expect(result.ok).toBe(true);
            expect(result.status).toBe(204);
            expect(mockDestroy).toHaveBeenCalled();
        });

        it('should return 404 when map not found or unauthorized', async () => {
            mockFindOne.mockResolvedValue(null);

            const result = await mapService.deleteMap(999, 123);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });
});
