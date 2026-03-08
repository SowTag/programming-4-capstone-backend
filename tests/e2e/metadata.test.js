import { apiFetch } from './helpers.js';
import { describe, expect, it } from '@jest/globals';

describe('e2e server metadata flow', () => {
    it('1. Should fetch base system metadata algorithms', async () => {
        const { data, status } = await apiFetch('/metadata/algorithms', {
            method: 'GET',
        });

        expect(status).toBe(200);
        expect(data).toHaveProperty('distanceMode');
        expect(data).toHaveProperty('executionEngine');
        expect(data).toHaveProperty('pathfinding');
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
