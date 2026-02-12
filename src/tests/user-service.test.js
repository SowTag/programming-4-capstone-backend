import { beforeEach, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable sort-keys, no-invalid-this */

const mockUsersRepository = {
    create: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
    destroy: jest.fn(),
};

jest.unstable_mockModule('../repository/main-repository.js', () => ({
    MapsRepository: {},
    ObstaclesRepository: {},
    WaypointsRepository: {},
    RoutesRepository: {},
    UsersRepository: mockUsersRepository,
}));

const service = await import('../service/user-service.js');
const { createUser, listUsers, getUserById, updateUser, deleteUser } = service;

describe('User service CRUD operations', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createUser', () => {
        it('should create a user successfully', async () => {
            const userData = {
                username: 'testuser',
                email: 'test@example.com',
            };

            mockUsersRepository.create.mockResolvedValue({
                id: 1,
                username: 'testuser',
                email: 'test@example.com',
                createdAt: new Date(),
                updatedAt: new Date(),
                get() {
                    return this;
                },
            });

            const result = await createUser(userData);

            expect(mockUsersRepository.create).toHaveBeenCalledWith(userData);
            expect(result.status).toBe(201);
            expect(result.data.username).toBe('testuser');
        });

        it('should handle errors during creation', async () => {
            mockUsersRepository.create.mockRejectedValue(
                new Error('Some database error'),
            );
            const result = await createUser({
                username: 'fail',
                email: 'fail@example.com',
            });
            expect(result.status).toBe(500);
            expect(result.error.code).toBe('user_create_failed');
        });
    });

    describe('listUsers', () => {
        it('should return a list of users', async () => {
            mockUsersRepository.findAll.mockResolvedValue([
                {
                    id: 1,
                    username: 'user1',
                    email: 'u1@example.com',
                    get() {
                        return this;
                    },
                },
                {
                    id: 2,
                    username: 'user2',
                    email: 'u2@example.com',
                    get() {
                        return this;
                    },
                },
            ]);

            const result = await listUsers();

            expect(mockUsersRepository.findAll).toHaveBeenCalled();
            expect(result.status).toBe(200);
            expect(result.data).toHaveLength(2);
        });
    });

    describe('getUserById', () => {
        it('should return a user if found', async () => {
            mockUsersRepository.findByPk.mockResolvedValue({
                id: 1,
                username: 'user1',
                get() {
                    return this;
                },
            });

            const result = await getUserById(1);

            expect(result.status).toBe(200);
            expect(result.data.id).toBe(1);
        });

        it('should return 404 if user not found', async () => {
            mockUsersRepository.findByPk.mockResolvedValue(null);
            const result = await getUserById(999);
            expect(result.status).toBe(404);
            expect(result.error.code).toBe('user_not_found');
        });
    });

    describe('updateUser', () => {
        it('should update a user successfully', async () => {
            const existingUser = {
                id: 1,
                username: 'old',
                email: 'old@example.com',
                update: jest.fn().mockImplementation(function (data) {
                    Object.assign(this, data);
                    return Promise.resolve(this);
                }),
                get() {
                    return this;
                },
            };

            mockUsersRepository.findByPk.mockResolvedValue(existingUser);

            const updateData = { username: 'new', email: 'new@example.com' };
            const result = await updateUser(1, updateData);

            expect(existingUser.update).toHaveBeenCalledWith(updateData);
            expect(result.status).toBe(200);
            expect(result.data.username).toBe('new');
        });

        it('should return 404 if user not found', async () => {
            mockUsersRepository.findByPk.mockResolvedValue(null);
            const result = await updateUser(999, {});
            expect(result.status).toBe(404);
        });
    });

    describe('deleteUser', () => {
        it('should delete a user successfully', async () => {
            mockUsersRepository.findByPk.mockResolvedValue({ id: 1 });
            mockUsersRepository.destroy.mockResolvedValue(1);

            const result = await deleteUser(1);

            expect(mockUsersRepository.destroy).toHaveBeenCalledWith({
                where: { id: 1 },
            });
            expect(result.status).toBe(204);
        });

        it('should return 404 if user not found', async () => {
            mockUsersRepository.findByPk.mockResolvedValue(null);
            const result = await deleteUser(999);
            expect(result.status).toBe(404);
        });
    });
});
