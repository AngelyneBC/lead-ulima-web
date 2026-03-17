import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 }); // 5 minutos

export default cache;

export function getCacheKey(prefix: string, ...parts: any[]): string {
  return [prefix, ...parts].join(':');
}

export function invalidatePattern(pattern: string) {
  const keys = cache.keys();
  const regex = new RegExp(`^${pattern.replace('*', '.*')}`);
  keys.forEach((key) => {
    if (regex.test(key)) {
      cache.del(key);
    }
  });
}
