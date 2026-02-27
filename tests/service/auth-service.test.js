import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

/* eslint-disable sort-keys */
const mockFindOne = jest.fn();
const mockCompare = jest.spyOn(bcrypt, 'compare');
const mockSign = jest.spyOn(jwt, 'sign');

jest.unstable_mockModule('../../src/repository/main-repository.js', () => ({
    UsersRepository: {
        findOne: mockFindOne,
    },
}));

const authService = await import('../../src/service/auth-service.js');

describe('auth-service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('login', () => {
        it('should return a token for valid credentials', async () => {
            mockFindOne.mockResolvedValue({
                id: 1,
                username: 'testuser',
                password: 'hashed_password',
            });
            mockCompare.mockResolvedValue(true);
            mockSign.mockReturnValue('fake_jwt');

            const result = await authService.login({
                username: 'testuser',
                password: 'password123',
            });

            expect(result.ok).toBe(true);
            expect(result.status).toBe(200);
            expect(result.data.token).toBe('fake_jwt');
        });

        it('should return 401 if user not found', async () => {
            mockFindOne.mockResolvedValue(null);

            const result = await authService.login({
                username: 'testuser',
                password: 'password123',
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(401);
        });

        it('should return 401 if password invalid', async () => {
            mockFindOne.mockResolvedValue({
                id: 1,
                username: 'testuser',
                password: 'hashed_password',
            });
            mockCompare.mockResolvedValue(false);

            const result = await authService.login({
                username: 'testuser',
                password: 'wrong_password',
            });

            expect(result.ok).toBe(false);
            expect(result.status).toBe(401);
        });
    });
});
