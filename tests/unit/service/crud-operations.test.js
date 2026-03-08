import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys */

const mockRepository = {
    create: jest.fn(),
    findByPk: jest.fn(),
    findAll: jest.fn(),
    destroy: jest.fn(),
};

jest.unstable_mockModule('../../../src/repository/main-repository.js', () => ({
    MapsRepository: {},
    ObstaclesRepository: {},
    WaypointsRepository: {},
    RoutesRepository: {},
    UsersRepository: {},
}));

const { makeReadable, makeWritable, makeDeletable, makeCrudService } =
    await import('../../../src/service/crud-operations.js');

const toDto = entity => ({ id: entity.id, name: entity.name });
const toDbRecord = data => ({ name: data.name });

describe('CRUD operations factory', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('makeReadable', () => {
        const readable = makeReadable(mockRepository, toDto, 'item');

        it('should get entity by id', async () => {
            mockRepository.findByPk.mockResolvedValue({
                id: 1,
                name: 'Test',
            });

            const result = await readable.getById(1);

            expect(result.ok).toBe(true);
            expect(result.data).toEqual({ id: 1, name: 'Test' });
        });

        it('should return 404 when entity not found', async () => {
            mockRepository.findByPk.mockResolvedValue(null);

            const result = await readable.getById(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
            expect(result.error.code).toBe('item_not_found');
        });

        it('should list all entities', async () => {
            mockRepository.findAll.mockResolvedValue([
                { id: 1, name: 'A' },
                { id: 2, name: 'B' },
            ]);

            const result = await readable.listAll();

            expect(result.ok).toBe(true);
            expect(result.data).toHaveLength(2);
        });

        it('should list entities with where clause', async () => {
            mockRepository.findAll.mockResolvedValue([{ id: 1, name: 'A' }]);

            const result = await readable.listAll({ name: 'A' });

            expect(mockRepository.findAll).toHaveBeenCalledWith(
                expect.objectContaining({ where: { name: 'A' } }),
            );
            expect(result.data).toHaveLength(1);
        });

        it('should handle errors during getById', async () => {
            mockRepository.findByPk.mockRejectedValue(new Error('DB error'));

            const result = await readable.getById(1);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(500);
        });

        it('should handle errors during listAll', async () => {
            mockRepository.findAll.mockRejectedValue(new Error('DB error'));

            const result = await readable.listAll();

            expect(result.ok).toBe(false);
            expect(result.status).toBe(500);
        });
    });

    describe('makeWritable', () => {
        const writable = makeWritable(
            mockRepository,
            toDto,
            'item',
            toDbRecord,
        );

        it('should create an entity', async () => {
            mockRepository.create.mockResolvedValue({ id: 1, name: 'New' });

            const result = await writable.create({ name: 'New' });

            expect(result.ok).toBe(true);
            expect(result.status).toBe(201);
            expect(result.data.name).toBe('New');
        });

        it('should update an entity', async () => {
            const existing = {
                id: 1,
                name: 'Old',
                update: jest.fn().mockResolvedValue(true),
            };
            mockRepository.findByPk.mockResolvedValue(existing);

            const result = await writable.update(1, { name: 'Updated' });

            expect(existing.update).toHaveBeenCalledWith({ name: 'Updated' });
            expect(result.ok).toBe(true);
        });

        it('should return 404 when updating non-existent entity', async () => {
            mockRepository.findByPk.mockResolvedValue(null);

            const result = await writable.update(999, { name: 'X' });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });

        it('should handle errors during create', async () => {
            mockRepository.create.mockRejectedValue(new Error('DB error'));

            const result = await writable.create({ name: 'Fail' });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(500);
        });

        it('should handle errors during update', async () => {
            mockRepository.findByPk.mockRejectedValue(new Error('DB error'));

            const result = await writable.update(1, { name: 'Fail' });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(500);
        });
    });

    describe('makeDeletable', () => {
        const deletable = makeDeletable(mockRepository, 'item');

        it('should delete an entity', async () => {
            mockRepository.findByPk.mockResolvedValue({ id: 1 });
            mockRepository.destroy.mockResolvedValue(1);

            const result = await deletable.remove(1);

            expect(result.ok).toBe(true);
            expect(result.status).toBe(204);
        });

        it('should return 404 when deleting non-existent entity', async () => {
            mockRepository.findByPk.mockResolvedValue(null);

            const result = await deletable.remove(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });

        it('should execute beforeDelete hook', async () => {
            mockRepository.findByPk.mockResolvedValue({ id: 1 });
            mockRepository.destroy.mockResolvedValue(1);
            const beforeDelete = jest.fn();

            await deletable.remove(1, beforeDelete);

            expect(beforeDelete).toHaveBeenCalledWith(1);
        });

        it('should handle errors during delete', async () => {
            mockRepository.findByPk.mockRejectedValue(new Error('DB error'));

            const result = await deletable.remove(1);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(500);
        });
    });

    describe('makeCrudService', () => {
        it('should compose all capabilities', () => {
            const crud = makeCrudService({
                repository: mockRepository,
                toDto,
                entityName: 'maps',
                toDbRecord,
            });

            expect(crud.getById).toBeDefined();
            expect(crud.listAll).toBeDefined();
            expect(crud.create).toBeDefined();
            expect(crud.update).toBeDefined();
            expect(crud.remove).toBeDefined();
        });
    });
});
