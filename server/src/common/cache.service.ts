import NodeCache from "node-cache";

/**
 * Cache initialization
 * **/
export const cache = new NodeCache( { stdTTL: 120, checkperiod: 600 } );
export const CACHE_KEYS = {
    ALL_USERS : "All users"
}

export const clearAllCache = () => {
    for (const cacheKey of Object.keys(CACHE_KEYS)) {
        cache.del(cacheKey);
    }
}