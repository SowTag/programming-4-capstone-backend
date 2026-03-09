import { apiFetch, startServer, stopServer } from './helpers.js';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';

describe('e2e map obstacle management flow', () => {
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

        const mapRes = await apiFetch('/maps', {
            body: JSON.stringify({ height: 100, name: 'Obs Map', width: 100 }),
            method: 'POST',
            token: userToken,
        });

        testMapId = mapRes.data.id;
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

    it('should add obstacles to the map', async () => {
        // Map is 100x100. Expected buffer is 1250 bytes (10000 bits)
        const buf = Buffer.alloc(1250);
        /** @type {{ obstacles: string }} */
        const payload = {
            obstacles: buf.toString('base64'),
        };

        const { data, status } = await apiFetch(
            `/maps/${testMapId}/obstacles`,
            {
                body: JSON.stringify(payload),
                method: 'PUT',
                token: userToken,
            },
        );

        expect(status).toBe(201);
        expect(typeof data.obstacles).toBe('string');
        expect(data.obstacles.length).toBeGreaterThan(0);
    });

    it('should retrieve the obstacles successfully', async () => {
        const { data, status } = await apiFetch(
            `/maps/${testMapId}/obstacles`,
            {
                method: 'GET',
                token: userToken,
            },
        );

        expect(status).toBe(200);
        expect(typeof data.obstacles).toBe('string');
        // The return is a base64 string (since it's JSON-serialized)
        expect(data.obstacles.length).toBeGreaterThan(0);
    });
});
