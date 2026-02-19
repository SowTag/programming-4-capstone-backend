/* eslint-disable consistent-return, no-underscore-dangle */
import debugLib from 'debug';
import { createLRUCache } from '../utils/lru-cache.js';

/**
 * Memoization middleware factory.
 *
 * @param {Object} options - Configuration options.
 * @param {number} options.maxItems - Maximum number of items to cache.
 * @param {number} options.ttl - Time to live for cached items, in milliseconds.
 * @returns a memoization middleware with the specified options
 */
export function memoizationMiddleware(options) {
    const { maxItems, ttl } = options;
    const debug = debugLib('app:memoization-middleware');

    debug(
        `set up memoization middleware with ${maxItems} max items and maxAge of ${ttl} milliseconds`,
    );

    const cache = createLRUCache({ max: maxItems, maxAge: ttl });

    const generateCacheKey = req => {
        return `${req.method}:${req.originalUrl || req.url}`;
    };

    return (req, res, next) => {
        const key = generateCacheKey(req);

        const cachedResponse = cache.get(key);

        if (cachedResponse) {
            return res.json(cachedResponse);
        }

        const originalJson = res.json;

        // Ensure .json only gets wrapped once
        if (!res.__isWrappedByMemoization) {
            res.json = function (body) {
                cache.set(key, body);
                return originalJson.call(this, body);
            };
            res.__isWrappedByMemoization = true;
        }

        next();
    };
}
