const Redis = require('ioredis');
const NodeCache = require('node-cache');
require('dotenv').config();

let cacheClient = null;
let isRedis = false;

const initCache = async () => {
  try {
    const redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      retryStrategy: () => null, // Don't retry on connection error
      maxRetriesPerRequest: null,
      connectTimeout: 2000
    });

    // Set timeout for ping
    const pingPromise = redis.ping();
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Redis ping timeout')), 2000)
    );

    await Promise.race([pingPromise, timeoutPromise]);
    cacheClient = redis;
    isRedis = true;
    console.log('✓ Redis cache connected');
    return cacheClient;
  } catch (error) {
    console.log('⚠ Redis unavailable, using in-memory cache');
    cacheClient = new NodeCache({ stdTTL: 600 });
    isRedis = false;
    return cacheClient;
  }
};

const getCache = () => cacheClient;
const isRedisAvailable = () => isRedis;

// Cache utility methods
const cacheGet = async (key) => {
  if (!cacheClient) return null;
  if (isRedis) {
    return await cacheClient.get(key);
  }
  return cacheClient.get(key);
};

const cacheSet = async (key, value, ttl) => {
  if (!cacheClient) return;
  const stringValue = JSON.stringify(value);
  if (isRedis) {
    if (ttl) {
      await cacheClient.setex(key, ttl, stringValue);
    } else {
      await cacheClient.set(key, stringValue);
    }
  } else {
    cacheClient.set(key, value, ttl || 600);
  }
};

const cacheDelete = async (key) => {
  if (!cacheClient) return;
  if (isRedis) {
    await cacheClient.del(key);
  } else {
    cacheClient.del(key);
  }
};

const cacheDeletePattern = async (pattern) => {
  if (!cacheClient) return;
  if (isRedis) {
    const keys = await cacheClient.keys(pattern);
    if (keys.length > 0) {
      await cacheClient.del(...keys);
    }
  } else {
    const allKeys = cacheClient.keys();
    allKeys.forEach(key => {
      if (key.match(pattern)) cacheClient.del(key);
    });
  }
};

module.exports = {
  initCache,
  getCache,
  isRedisAvailable,
  cacheGet,
  cacheSet,
  cacheDelete,
  cacheDeletePattern
};
