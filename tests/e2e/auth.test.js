import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { apiFetch, startServer, stopServer } from './helpers.js';

describe('e2e user authentication flow', () => {
    /** @type {{ username: string; password: string; token?: string }} */
    let testUser = {
        password: '',
        username: '',
    };

    beforeAll(async () => {
        await startServer();
        testUser = {
            password: 'password',
            username: `testuser_${Date.now()}`,
        };
    });

    afterAll(async () => {
        await stopServer();
    });

    it('should register a new user successfully', async () => {
        const { data, status } = await apiFetch('/users', {
            body: JSON.stringify(testUser),
            method: 'POST',
        });

        expect(status).toBe(201);
        expect(data).toHaveProperty('id');
        expect(data).toHaveProperty('username', testUser.username);
    });

    it('should log in with the newly created user and receive a token', async () => {
        const { data, status } = await apiFetch('/auth/login', {
            body: JSON.stringify(testUser),
            method: 'POST',
        });

        expect(status).toBe(200);
        expect(data).toHaveProperty('token');
        expect(typeof data.token).toBe('string');
        // Save for next tests
        // eslint-disable-next-line require-atomic-updates
        testUser.token = data.token;
    });

    it('should fetch the user profile using the token', async () => {
        const { data, status } = await apiFetch('/users/me', {
            method: 'GET',
            token: testUser.token,
        });

        expect(status).toBe(200);
        expect(data).toHaveProperty('id');
        expect(data).toHaveProperty('username', testUser.username);
    });

    it('should fail to fetch user profile with invalid token', async () => {
        const { status } = await apiFetch('/users/me', {
            method: 'GET',
            token: 'invalid_token',
        });

        // 401 unauthorized
        expect(status).toBe(401);
    });
});
