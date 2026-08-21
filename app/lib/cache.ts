import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 }); // 5 minutos

export default cache;

export function getCacheKey(prefix: string, ...parts: Array<string | number | boolean | null | undefined>): string {
  return [prefix, ...parts.map((part) => String(part))].join(':');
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
