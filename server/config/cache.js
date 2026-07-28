import NodeCache from 'node-cache';

// Create a local singleton in-memory cache instance
export const cache = new NodeCache({
  stdTTL: 3600, // Default 1 hour TTL
  checkperiod: 600, // Check for expired keys every 10 minutes
});

export default cache;
