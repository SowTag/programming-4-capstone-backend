import { describe, expect, test } from '@jest/globals';
import {
    chebyshev,
    euclidean,
    nullHeuristic,
    octile,
    taxicab,
    uniformCost,
} from '../../../src/algorithm/nodejs/metrics.js';

describe('Metrics', () => {
    const a = { x: 0, y: 0 };
    const b = { x: 3, y: 4 };

    test('euclidean should calculate sqrt(dx^2 + dy^2)', () => {
        expect(euclidean(a, b)).toBe(5);
    });

    test('taxicab should calculate |dx| + |dy|', () => {
        expect(taxicab(a, b)).toBe(7);
    });

    test('chebyshev should calculate max(|dx|, |dy|)', () => {
        expect(chebyshev(a, b)).toBe(4);
    });

    test('octile should calculate dx + dy + (sqrt(2) - 2) * min(dx, dy)', () => {
        const dx = 3;
        const dy = 4;
        const expected = dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy);
        expect(octile(a, b)).toBeCloseTo(expected);
    });

    test('nullHeuristic should always return 0', () => {
        expect(nullHeuristic(a, b)).toBe(0);
        expect(nullHeuristic(b, a)).toBe(0);
    });

    test('uniformCost should always return 1', () => {
        expect(uniformCost(a, b)).toBe(1);
    });
});
