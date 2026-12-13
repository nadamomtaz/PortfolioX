const { httpError } = require('./httpError');
const { ghFetchCached, limitMessage } = require('./githubFetch');

const GITHUB_API = 'https://api.github.com';
const RAW = 'application/vnd.github.raw+json';
const MAX_README_CHARS = 12000;
const enc = encodeURIComponent;

const clip = (text, max) =>
  text.length > max ? `${text.slice(0, max)}\n...(truncated)` : text;

const ghFetch = async (path, accept = 'application/vnd.github+json') => {
  let res;
  try {
    res = await ghFetchCached(`${GITHUB_API}${path}`, {
      headers: {
        Accept: accept,
        'User-Agent': 'PortfolioX-GitHub-Coach',
        ...(process.env.GITHUB_TOKEN
          ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
          : {}),
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw httpError(504, 'Could not reach GitHub. Please try again.');
  }

  if (res.status === 403 || res.status === 429) {
  throw httpError(429, limitMessage(res));
  }
  return res;
};

const readRaw = async (path) => {
  const res = await ghFetch(path, RAW);
  return res.ok ? res.text() : '';
};

const readJson = async (path, fallback) => {
  const res = await ghFetch(path);
  return res.ok ? res.json() : fallback;
};

const fetchRepoContext = async (handle, repoName) => {
  const base = `/repos/${enc(handle)}/${enc(repoName)}`;

  const metaRes = await ghFetch(base);
  if (metaRes.status === 404) {
    throw httpError(
      404,
      `Repository "${repoName}" was not found or is no longer public.`
    );
  }
  if (!metaRes.ok) {
    throw httpError(502, 'Failed to read the repository from GitHub.');
  }
  const meta = await metaRes.json();

  const [readme, contents, languages] = await Promise.all([
    readRaw(`${base}/readme`),
    readJson(`${base}/contents`, []),
    readJson(`${base}/languages`, {}),
  ]);

  const files = Array.isArray(contents)
    ? contents
        .map((f) => (f.type === 'dir' ? `${f.name}/` : f.name))
        .slice(0, 80)
    : [];

  let dependencies = '';
  if (files.includes('package.json')) {
    try {
      const pkg = JSON.parse(await readRaw(`${base}/contents/package.json`));
      dependencies = Object.keys({
        ...pkg.dependencies,
        ...pkg.devDependencies,
      })
        .slice(0, 40)
        .join(', ');
    } catch {
      // package.json مش JSON صالح، نكمّل من غيره
    }
  } else if (files.includes('requirements.txt')) {
    dependencies = clip(await readRaw(`${base}/contents/requirements.txt`), 800);
  }

  return {
    description: meta.description || '',
    homepage: meta.homepage || '',
    language: meta.language || '',
    topics: Array.isArray(meta.topics) ? meta.topics : [],
    stars: meta.stargazers_count || 0,
    languages: Object.keys(languages || {}),
    files,
    dependencies,
    readme: clip(readme, MAX_README_CHARS),
  };
};

const fetchProfileContext = async (handle) => {
  const userRes = await ghFetch(`/users/${enc(handle)}`);
  if (userRes.status === 404) {
    throw httpError(404, `GitHub user "${handle}" was not found.`);
  }
  if (!userRes.ok) {
    throw httpError(502, 'Failed to read the profile from GitHub.');
  }
  const user = await userRes.json();
  const readme = await readRaw(`/repos/${enc(handle)}/${enc(handle)}/readme`);

  return {
    name: user.name || '',
    bio: user.bio || '',
    location: user.location || '',
    blog: user.blog || '',
    company: user.company || '',
    email: user.email || '',
    twitter: user.twitter_username || '',
    followers: user.followers || 0,
    publicRepos: user.public_repos || 0,
    readme: clip(readme, MAX_README_CHARS),
  };
};
const parseGithubHandle = (raw) => {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0]
    .trim();
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(cleaned) ? cleaned : '';
};

const fetchPortfolioSources = async (handle) => {
  const userRes = await ghFetch(`/users/${enc(handle)}`);
  if (userRes.status === 404) {
    throw httpError(404, `GitHub user "${handle}" was not found.`);
  }
  if (!userRes.ok) throw httpError(502, 'Failed to read the GitHub profile.');
  const user = await userRes.json();

  const all = [];
  for (let page = 1; page <= 3; page += 1) {
    const res = await ghFetch(
      `/users/${enc(handle)}/repos?per_page=100&page=${page}&sort=pushed`
    );
    if (!res.ok) throw httpError(502, 'Failed to read the GitHub repositories.');
    const list = await res.json();
    if (!Array.isArray(list)) break;
    all.push(...list);
    if (list.length < 100) break;
  }

  const picked = all
    .filter((r) => !r.fork && r.name.toLowerCase() !== handle.toLowerCase())
    .sort(
      (a, b) =>
        b.stargazers_count - a.stargazers_count ||
        new Date(b.pushed_at) - new Date(a.pushed_at)
    )
    .slice(0, 100);

  const readmes = await Promise.all(
    picked.slice(0, 6).map(async (r) =>
      clip(await readRaw(`/repos/${enc(handle)}/${enc(r.name)}/readme`), 1500)
    )
  );

  return {
    handle: user.login || handle,
    name: user.name || '',
    bio: user.bio || '',
    location: user.location || '',
    blog: user.blog || '',
    company: user.company || '',
    email: user.email || '',
    followers: user.followers || 0,
    publicRepos: user.public_repos || 0,
    avatar: user.avatar_url || '',
    repos: picked.map((r, i) => ({
      name: r.name,
      description: r.description || '',
      language: r.language || '',
      topics: Array.isArray(r.topics) ? r.topics : [],
      stars: r.stargazers_count || 0,
      homepage: r.homepage || '',
      url: r.html_url,
      created: r.created_at ? r.created_at.slice(0, 4) : '',
      pushed: r.pushed_at ? r.pushed_at.slice(0, 4) : '',
      readme: readmes[i] || '',
    })),
  };
};
module.exports = {
  fetchRepoContext,
  fetchProfileContext,
  fetchPortfolioSources,
  parseGithubHandle,
};