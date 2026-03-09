import { apiFetch, startServer, stopServer } from './helpers.js';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { deserializePath } from '../../src/utils/pathfinding-serialization-utils.js';

describe('e2e pathfinding flow', () => {
    /** @type {string} */
    let userToken = '';
    /** @type {string|null} */
    let testMapId = null;
    /** @type {string|null} */
    let savedRouteId = null;

    beforeAll(async () => {
        await startServer();
        const username = `testuser_${Date.now()}`;
        const password = 'password';

        await apiFetch('/users', {
            body: JSON.stringify({ password, username }),
            method: 'POST',
        });

        const loginRes = await apiFetch('/auth/login', {
            body: JSON.stringify({ password, username }),
            method: 'POST',
        });

        userToken = loginRes.data.token;

        const mapRes = await apiFetch('/maps', {
            body: JSON.stringify({
                height: 24,
                name: 'test map',
                width: 24,
            }),
            method: 'POST',
            token: userToken,
        });

        testMapId = mapRes.data.id;

        const buf = Buffer.alloc((24 * 24) / 8);
        await apiFetch(`/maps/${testMapId}/obstacles`, {
            body: JSON.stringify({
                obstacles: buf.toString('base64'),
            }),
            method: 'PUT',
            token: userToken,
        });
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

    it('should calculate the optimal path', async () => {
        /** @type {{ start: {x:number, y:number}; end: {x:number, y:number}; engine: string; algorithm: string; distanceMetric: string }} */
        const payload = {
            algorithm: 'astar',
            distanceMetric: 'euclidean',
            end: { x: 20, y: 20 },
            engine: 'nodejs',
            start: { x: 0, y: 0 },
        };

        const { data, status } = await apiFetch(`/maps/${testMapId}/routes`, {
            body: JSON.stringify(payload),
            method: 'POST',
            token: userToken,
        });

        expect(status).toBe(200);
        expect(data).toHaveProperty('id');
        expect(data.start.x).toBe(0);
        expect(data.end.x).toBe(20);

        savedRouteId = data.id;
    });

    it('should calculate a path with waypoints', async () => {
        const payload = {
            algorithm: 'astar',
            distanceMetric: 'taxicab',
            end: { x: 2, y: 0 },
            engine: 'nodejs',
            start: { x: 0, y: 0 },
            waypoints: [{ x: 1, y: 1 }],
        };

        const { data, status } = await apiFetch(`/maps/${testMapId}/routes`, {
            body: JSON.stringify(payload),
            method: 'POST',
            token: userToken,
        });

        expect(status).toBe(200);
        expect(data).toHaveProperty('id');

        const path = deserializePath({
            buffer: Buffer.from(data.path, 'base64'),
            start: payload.start,
        });

        // Path should go (0,0) -> ... -> (1,1) -> ... -> (2,0)
        // Length should be 5 (0,0; 0,1; 1,1; 1,0; 2,0 or similar)
        // If waypoint is ignored, length would be 3 (0,0; 1,0; 2,0)
        expect(path.length).toBeGreaterThan(3);
        expect(path).toEqual(
            expect.arrayContaining([expect.objectContaining({ x: 1, y: 1 })]),
        );

        const wpIndex = path.findIndex(p => p.x === 1 && p.y === 1);
        expect(wpIndex).toBeGreaterThan(0);
        expect(wpIndex).toBeLessThan(path.length - 1);
    });

    it('should fetch the calculated route', async () => {
        expect(savedRouteId).toBeDefined();

        const { data, status } = await apiFetch(
            `/maps/${testMapId}/routes/${savedRouteId}`,
            {
                method: 'GET',
                token: userToken,
            },
        );

        expect(status).toBe(200);
        expect(data.id).toBe(savedRouteId);
    });

    it('should fail to calculate path if destination is identical to start point', async () => {
        const payload = {
            algorithm: 'astar',
            distanceMetric: 'euclidean',
            end: { x: 10, y: 10 },
            engine: 'nodejs',
            start: { x: 10, y: 10 },
        };

        const { status } = await apiFetch(`/maps/${testMapId}/routes`, {
            body: JSON.stringify(payload),
            method: 'POST',
            token: userToken,
        });

        expect(status).toBe(400);
    });
});
