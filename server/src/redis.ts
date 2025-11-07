import { Redis } from 'ioredis';
import { config } from './config.js';

export const redis = config.redis.host
    ? new Redis({ host: config.redis.host, port: config.redis.port, lazyConnect: true })
    : null;