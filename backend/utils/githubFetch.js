// كل طلبات GitHub API بتعدي من هنا: cache قصير + رسالة واضحة وقت الرفض
const TTL_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 500;
const cache = new Map();

const ghFetchCached = async (url, options = {}) => {
  const key = `${options.headers?.Accept || ''} ${url}`;
  const hit = cache.get(key);
  if (hit && Date.now() < hit.expires) return hit.res.clone();

  const res = await fetch(url, options);

  if (res.ok || res.status === 404) {
    if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value);
    cache.set(key, { res: res.clone(), expires: Date.now() + TTL_MS });
  }
  return res;
};

const limitMessage = (res) => {
  const limit = res.headers.get('x-ratelimit-limit');
  const remaining = res.headers.get('x-ratelimit-remaining');
  const reset = Number(res.headers.get('x-ratelimit-reset'));
  const token = process.env.GITHUB_TOKEN ? 'token set' : 'no token';
  console.warn(
    `GitHub ${res.status}: limit=${limit} remaining=${remaining} (${token})`
  );

  if (remaining === '0') {
    const minutes = Math.max(1, Math.ceil((reset * 1000 - Date.now()) / 60000));
    return `GitHub rate limit reached (${limit}/hour, ${token}). Try again in ${minutes} min.`;
  }
  return 'GitHub refused the request. Please wait a minute and try again.';
};

module.exports = { ghFetchCached, limitMessage };