import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import bcrypt from 'bcrypt';

/* eslint-disable sort-keys */
const mockCreate = jest.fn();
const mockFindByPk = jest.fn();
const mockFindOne = jest.fn();
const mockDestroy = jest.fn();
const mockHash = jest.spyOn(bcrypt, 'hash');

jest.unstable_mockModule('../../src/repository/main-repository.js', () => ({
    MapsRepository: {},
    ObstaclesRepository: {},
    WaypointsRepository: {},
    RoutesRepository: {},
    UsersRepository: {
        create: mockCreate,
        findByPk: mockFindByPk,
        findOne: mockFindOne,
        destroy: mockDestroy,
    },
}));

const userService = await import('../../src/service/user-service.js');

describe('user-service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createUser', () => {
        it('should create a user and hash password', async () => {
            mockCreate.mockResolvedValue({
                id: 1,
                username: 'testuser',
            });
            mockHash.mockResolvedValue('hashed_password');

            const result = await userService.createUser({
                username: 'testuser',
                password: 'password123',
            });

            expect(result.ok).toBe(true);
            expect(result.status).toBe(201);
            expect(mockHash).toHaveBeenCalledWith(
                'password123',
                expect.any(Number),
            );
        });

        it('should handle constraint violation due to a username being taken', async () => {
            const error = new Error('Constraint');
            error.name = 'SequelizeUniqueConstraintError';
            mockCreate.mockRejectedValue(error);
            mockHash.mockResolvedValue('hashed_password');

            const result = await userService.createUser({
                username: 'duplicate',
                password: 'password123',
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(409);
        });
    });

    describe('getUserById', () => {
        it('should return user when found', async () => {
            mockFindByPk.mockResolvedValue({
                id: 1,
                username: 'testuser',
            });

            const result = await userService.getUserById(1);

            expect(result.ok).toBe(true);
            expect(result.data.username).toBe('testuser');
        });

        it('should return 404 when not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await userService.getUserById(999);

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });

    describe('updateUser', () => {
        it('should update existing user', async () => {
            const existing = {
                id: 1,
                username: 'old',
                update: jest.fn().mockResolvedValue(true),
            };
            mockFindByPk.mockResolvedValue(existing);

            const result = await userService.updateUser(1, {
                username: 'new',
            });

            expect(result.ok).toBe(true);
        });

        it('should return 404 when user not found', async () => {
            mockFindByPk.mockResolvedValue(null);

            const result = await userService.updateUser(999, {
                username: 'x',
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(404);
        });
    });
});
