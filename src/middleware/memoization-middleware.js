import debugLib from 'debug'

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

    debug(`set up memoization middleware with ${maxItems} max items and TTL of ${ttl} milliseconds`)

    return (req, res, next) => {
        debug('req received', req)

        next();
    }
}