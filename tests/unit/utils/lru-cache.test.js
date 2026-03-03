import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    jest,
} from '@jest/globals';
import { createLRUCache } from '../../../src/utils/lru-cache.js';

describe('createLRUCache', () => {
    // eslint-disable-next-line init-declarations
    let cache;
    const maxItems = 3;
    const ttl = 1000;

    beforeEach(() => {
        cache = createLRUCache({ maxItems, ttl });
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('should store and retrieve values', () => {
        cache.set('a', 1);
        expect(cache.get('a')).toBe(1);
    });

    it('should delete the least recently used item when maxItems is reached', () => {
        cache.set('a', 1);
        jest.advanceTimersByTime(10);
        cache.set('b', 2);
        jest.advanceTimersByTime(10);
        cache.set('c', 3);
        jest.advanceTimersByTime(10);

        // Cache is full here
        expect(cache.size()).toBe(3);

        // Accessing 'a' makes it more recently used.
        cache.get('a');
        jest.advanceTimersByTime(10);

        cache.set('d', 4);

        // 'b' should be deleted, since it's the oldest and has never been used
        expect(cache.get('b')).toBeNull();
        expect(cache.get('a')).toBe(1);
        expect(cache.get('c')).toBe(3);
        expect(cache.get('d')).toBe(4);
    });

    it('should expire items after maxAge', () => {
        cache.set('old', 'data');
        jest.advanceTimersByTime(ttl + 10);
        expect(cache.get('old')).toBeNull();
    });

    it('should update the access timestamp when updating existing item', () => {
        cache.set('key', 'val1');
        jest.advanceTimersByTime(ttl - 100);

        cache.set('key', 'val2');
        jest.advanceTimersByTime(200);

        expect(cache.get('key')).toBe('val2');
    });
});
