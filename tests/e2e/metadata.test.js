import { apiFetch, startServer, stopServer } from './helpers.js';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';

describe('e2e server metadata flow', () => {
    beforeAll(async () => {
        await startServer();
    });

    afterAll(async () => {
        await stopServer();
    });

    it('1. Should fetch base system metadata algorithms', async () => {
        const { data, status } = await apiFetch('/metadata/algorithms', {
            method: 'GET',
        });

        expect(status).toBe(200);
        expect(data).toHaveProperty('nodejs');
        expect(data.nodejs).toHaveProperty('astar');
        expect(data.nodejs.astar).toContain('euclidean');
        expect(data.nodejs.astar).toContain('taxicab');
        expect(data.nodejs.astar).toContain('octile');
        expect(data.nodejs.astar).toContain('chebyshev');
    });

    it('2. Should fetch server stats', async () => {
        const { data, status } = await apiFetch('/metadata/stats', {
            method: 'GET',
        });

        expect(status).toBe(200);
        expect(data).toHaveProperty('bootTime');
        expect(data).toHaveProperty('requests');
        expect(data).toHaveProperty('statusCodes');
    });
});
