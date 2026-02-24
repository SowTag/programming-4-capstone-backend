import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys */
const mockCreate = jest.fn();
const mockFindByPk = jest.fn();
const mockFindAll = jest.fn();
const mockDestroy = jest.fn();

jest.unstable_mockModule('../../src/repository/main-repository.js', () => ({
    MapsRepository: {},
    ObstaclesRepository: {},
    WaypointsRepository: {},
    RoutesRepository: {},
    UsersRepository: {
        create: mockCreate,
        findByPk: mockFindByPk,
        findAll: mockFindAll,
        destroy: mockDestroy,
    },
}));

const userService = await import('../../src/service/user-service.js');

describe('user-service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createUser', () => {
        it('should create a user', async () => {
            mockCreate.mockResolvedValue({
                id: 1,
                username: 'alice',
                email: 'alice@test.com',
                createdAt: '2026',
            });

            const result = await userService.createUser({
                username: 'alice',
                email: 'alice@test.com',
            });

            expect(result.ok).toBe(true);
            expect(result.status).toBe(201);
        });

        it('should handle creation failure', async () => {
            mockCreate.mockRejectedValue(new Error('DB error'));

            const result = await userService.createUser({
                username: 'fail',
                email: 'fail@test.com',
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(500);
        });
    });

    describe('getUserById', () => {
        it('should return user when found', async () => {
            mockFindByPk.mockResolvedValue({
                id: 1,
                username: 'alice',
                email: 'alice@test.com',
            });

            const result = await userService.getUserById(1);

            expect(result.ok).toBe(true);
            expect(result.data.username).toBe('alice');
        });

        it('should return 404 when not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await userService.getUserById(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('listUsers', () => {
        it('should list all users', async () => {
            mockFindAll.mockResolvedValue([
                { id: 1, username: 'alice', email: 'a@b.com' },
            ]);

            const result = await userService.listUsers();

            expect(result.ok).toBe(true);
            expect(result.data).toHaveLength(1);
        });
    });

    describe('updateUser', () => {
        it('should update existing user', async () => {
            const existing = {
                id: 1,
                username: 'old',
                email: 'old@test.com',
                update: jest.fn().mockResolvedValue(true),
            };
            mockFindByPk.mockResolvedValue(existing);

            const result = await userService.updateUser(1, {
                username: 'new',
                email: 'new@test.com',
            });

            expect(result.ok).toBe(true);
        });

        it('should return 404 when user not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await userService.updateUser(999, {
                username: 'x',
                email: 'x@test.com',
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('deleteUser', () => {
        it('should delete existing user', async () => {
            mockFindByPk.mockResolvedValue({ id: 1 });
            mockDestroy.mockResolvedValue(1);

            const result = await userService.deleteUser(1);

            expect(result.ok).toBe(true);
            expect(result.status).toBe(204);
        });

        it('should return 404 when user not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await userService.deleteUser(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });
});
