import { apiFetch, startServer, stopServer } from './helpers.js';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';

describe('e2e map setup flow', () => {
    /** @type {string} */
    let userToken = '';
    /** @type {string|null} */
    let testMapId = null;

    beforeAll(async () => {
        await startServer();
        const username = `testuser_${Date.now()}`;
        const password = 'password';

        await apiFetch('/users', {
            body: JSON.stringify({ password, username }),
            method: 'POST',
        });

        const response = await apiFetch('/auth/login', {
            body: JSON.stringify({ password, username }),
            method: 'POST',
        });

        userToken = response.data.token;
    });

    afterAll(async () => {
        if (testMapId) {
            await apiFetch(`/maps/${testMapId}`, {
                method: 'DELETE',
                token: userToken,
            });
        }
        await stopServer();
    });

    it('should create a new map', async () => {
        /** @type {{ name: string; width: number; height: number }} */
        const payload = {
            height: 20,
            name: 'test map',
            width: 20,
        };

        const { data, status } = await apiFetch('/maps', {
            body: JSON.stringify(payload),
            method: 'POST',
            token: userToken,
        });

        expect(status).toBe(201);
        expect(data).toHaveProperty('id');
        expect(data.dimensions.width).toBe(payload.width);
        expect(data.dimensions.height).toBe(payload.height);

        testMapId = data.id;
    });

    it('should fetch the created map', async () => {
        const { data, status } = await apiFetch(`/maps/${testMapId}`, {
            method: 'GET',
            token: userToken,
        });

        expect(status).toBe(200);
        expect(data.id).toBe(testMapId);
    });

    it('should update the map', async () => {
        /** @type {{ name: string }} */
        const updatePayload = {
            name: 'updated test map',
        };

        const { data, status } = await apiFetch(`/maps/${testMapId}`, {
            body: JSON.stringify(updatePayload),
            method: 'PUT',
            token: userToken,
        });

        expect(status).toBe(200);
        expect(data.name).toBe(updatePayload.name);
    });

    it('should fetch map list', async () => {
        const { data, status } = await apiFetch(`/maps`, {
            method: 'GET',
            token: userToken,
        });

        expect(status).toBe(200);
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThan(0);
        // Should contain the generated map
        // @ts-ignore
        expect(data.map(map => map.id)).toContain(testMapId);
    });

    it('should delete the map', async () => {
        const { status } = await apiFetch(`/maps/${testMapId}`, {
            method: 'DELETE',
            token: userToken,
        });

        expect(status).toBe(204);

        // Verify deletion
        const getRes = await apiFetch(`/maps/${testMapId}`, {
            method: 'GET',
            token: userToken,
        });
        expect(getRes.status).toBe(404);
        testMapId = null; // eslint-disable-line require-atomic-updates
    });
});
