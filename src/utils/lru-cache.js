const isExpired = (item, maxAge, now) => {
    return now - item.timestamp > maxAge;
};

const filterExpired = (cacheArray, maxAge, now) => {
    return cacheArray.filter(item => !isExpired(item, maxAge, now));
};

// Removes the least recently used item from cacheArray, this is sometimes called "eviction" apparently.
// See https://en.wikipedia.org/wiki/Cache_replacement_policies#Least_Recently_Used_(LRU)
const pruneLeastRecentlyUsed = (cacheArray, max) => {
    if (cacheArray.length <= max) {
        return cacheArray;
    }

    const leastRecentlyUsed = cacheArray.reduce((acc, current) => {
        return current.lastAccess < acc.lastAccess ? current : acc;
    });

    return cacheArray.filter(item => item.key !== leastRecentlyUsed.key);
};

export const createLRUCache = options => {
    const { maxItems, ttl } = options;

    let cache = [];

    const get = key => {
        const now = Date.now();
        cache = filterExpired(cache, ttl, now);

        const item = cache.find(entry => entry.key === key);
        if (!item) {
            return null;
        }

        cache = cache.map(entry =>
            entry.key === key ? { ...entry, lastAccess: now } : entry,
        );

        return item.value;
    };

    const set = (key, value) => {
        const now = Date.now();
        cache = filterExpired(cache, ttl, now);

        const exists = cache.some(entry => entry.key === key);

        if (exists) {
            cache = cache.map(entry =>
                entry.key === key
                    ? { ...entry, lastAccess: now, timestamp: now, value }
                    : entry,
            );
        } else {
            cache = [...cache, { key, lastAccess: now, timestamp: now, value }];
            cache = pruneLeastRecentlyUsed(cache, maxItems);
        }
    };

    const size = () => cache.length;

    const clear = () => {
        cache = [];
    };

    return { clear, get, set, size };
};
