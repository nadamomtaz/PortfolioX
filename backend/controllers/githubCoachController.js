const CoachReview = require('../models/CoachReview');
const User = require('../models/User');
const { logActivity } = require('../utils/activity');

const GITHUB_API = 'https://api.github.com';
const HANDLE_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const MAX_REPOS_PER_REVIEW = 8;

const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  'C++': '#f34b7d',
  'C#': '#178600',
  Java: '#b07219',
  HTML: '#e34c26',
  CSS: '#563d7c',
  PHP: '#4F5D95',
  Dart: '#00B4AB',
  C: '#555555',
  Go: '#00ADD8',
  Rust: '#dea584',
  Ruby: '#701516',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
  Shell: '#89e051',
};

const httpError = (status, message) =>
  Object.assign(new Error(message), { status });

const sendError = (res, error, fallback) => {
  if (error.status) {
    return res
      .status(error.status)
      .json({ success: false, message: error.message });
  }
  console.error('GitHub Coach error:', error);
  return res.status(500).json({ success: false, message: fallback });
};

const ghHeaders = () => ({
  Accept: 'application/vnd.github+json',
  'User-Agent': 'PortfolioX-GitHub-Coach',
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}),
});

// بيقبل: رابط كامل، github.com/user، @user، أو user مباشرة
const parseHandle = (raw) => {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0]
    .trim();
  return HANDLE_REGEX.test(cleaned) ? cleaned : '';
};

const resolveHandle = (req, source, url) =>
  source === 'link' ? parseHandle(url) : parseHandle(req.user.githubUsername);

const MAX_GITHUB_PAGES = 3; // 3 صفحات × 100 = لحد 300 ريبو
const DEFAULT_PAGE_SIZE = 6;

const pushedTime = (repo) =>
  new Date(repo.pushed_at || repo.updated_at || repo.created_at || 0).getTime();

const fetchPublicRepos = async (handle, limit = 300) => {
  const all = [];

  for (let page = 1; page <= MAX_GITHUB_PAGES; page += 1) {
    const res = await fetch(
      `${GITHUB_API}/users/${encodeURIComponent(handle)}/repos?per_page=100&page=${page}&sort=pushed&direction=desc`,
      { headers: ghHeaders() }
    );

    if (res.status === 404) {
      throw httpError(404, `No GitHub user named "${handle}" was found.`);
    }
    if (res.status === 403 || res.status === 429) {
      throw httpError(
        429,
        'GitHub rate limit reached. Add a GITHUB_TOKEN to your .env file, or try again later.'
      );
    }
    if (!res.ok) {
      throw httpError(502, 'Failed to fetch repositories from GitHub.');
    }

    const list = await res.json();
    if (!Array.isArray(list)) break;
    all.push(...list);
    if (list.length < 100) break;
  }

  // من الأحدث للأقدم (آخر push)
  return all
    .filter((repo) => !repo.fork)
    .sort((a, b) => pushedTime(b) - pushedTime(a))
    .slice(0, limit);
};

async function checkReadmeStatus(handle, repoName) {
  try {
    const res = await fetch(
      `${GITHUB_API}/repos/${encodeURIComponent(handle)}/${encodeURIComponent(repoName)}/readme`,
      { headers: ghHeaders() }
    );

    if (res.status === 404) return 'none';
    if (!res.ok) return 'short';

    const data = await res.json();
    const size = Number(data.size || 0);
    if (size >= 1500) return 'ok';
    if (size >= 300) return 'short';
    return 'title_only';
  } catch {
    return 'short';
  }
}

const toRepoDto = (repo, readmeStatus, index) => {
  const language = repo.language || 'Other';
  return {
    id: repo.id,
    name: repo.name,
    description: repo.description || '',
    htmlUrl: repo.html_url,
    stars: repo.stargazers_count || 0,
    forks: repo.forks_count || 0,
    language,
    languageColor: LANGUAGE_COLORS[language] || '#8b5cf6',
    readmeStatus,
    pushedAt: repo.pushed_at || repo.updated_at || null,
    hasDescription: Boolean(repo.description && repo.description.trim()),
    selectedByDefault: index < 2,
  };
};

exports.getRepos = async (req, res) => {
  try {
    const source = req.query.source === 'link' ? 'link' : 'connected';
    const handle = resolveHandle(req, source, req.query.url);

    if (!handle) {
      if (source === 'link') {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid GitHub profile link or username.',
        });
      }
      // مفيش حساب GitHub مربوط لسه: الفرونت هيعرض Sample Data
      return res.json({ success: true, handle: '', repos: [] });
    }

    const publicRepos = await fetchPublicRepos(handle, MAX_REPOS_PER_REVIEW);

    const repos = await Promise.all(
      publicRepos.map(async (repo, index) =>
        toRepoDto(repo, await checkReadmeStatus(handle, repo.name), index)
      )
    );

    return res.json({ success: true, handle, repos });
  } catch (error) {
    return sendError(res, error, 'Server error while loading GitHub repositories.');
  }
};

exports.startReview = async (req, res) => {
  let charged = false;
  let credits = req.user.credits;

  try {
    const { source, githubUrl, includeProfile = true, repoIds } = req.body || {};
    const mode = source === 'link' ? 'link' : 'connected';
    const handle = resolveHandle(req, mode, githubUrl);

    if (!handle) {
      return res.status(400).json({
        success: false,
        message:
          mode === 'link'
            ? 'Please enter a valid GitHub profile link or username.'
            : 'No GitHub account is linked yet. Use a profile link instead.',
      });
    }

    const ids = Array.isArray(repoIds) ? repoIds.map(String) : [];

    if (!includeProfile && ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Select at least one repository or the profile.',
      });
    }
    if (ids.length > MAX_REPOS_PER_REVIEW) {
      return res.status(400).json({
        success: false,
        message: `You can review up to ${MAX_REPOS_PER_REVIEW} repositories at a time.`,
      });
    }

    // بنجيب الريبوهات من GitHub تاني بدل ما نثق في اللي جاي من الفرونت
    const allRepos = await fetchPublicRepos(handle, 100);
    const chosen = allRepos.filter((repo) => ids.includes(String(repo.id)));

    if (ids.length > 0 && chosen.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'The selected repositories were not found on GitHub. Please reload the list.',
      });
    }

    const statuses = await Promise.all(
      chosen.map((repo) => checkReadmeStatus(handle, repo.name))
    );

    const targets = [];
    if (includeProfile) {
      targets.push({
        targetId: 'profile',
        kind: 'profile',
        name: 'Profile README',
      });
    }
    chosen.forEach((repo, i) => {
      targets.push({
        targetId: String(repo.id),
        kind: 'repo',
        name: repo.name,
        description: repo.description || '',
        language: repo.language || 'Other',
        readmeStatus: statuses[i],
      });
    });

    // خصم كريدت واحد (الـ Pro مش بيتخصم منه). الخصم atomic عشان مفيش سباق
    if (req.user.plan !== 'pro') {
      const updated = await User.findOneAndUpdate(
        { _id: req.user._id, credits: { $gt: 0 } },
        { $inc: { credits: -1 } },
        { new: true }
      );
      if (!updated) {
        return res.status(402).json({
          success: false,
          message: 'You have no credits left. Upgrade to Pro to continue.',
        });
      }
      charged = true;
      credits = updated.credits;
    }

    const review = await CoachReview.create({
      user: req.user._id,
      handle,
      source: mode,
      targets,
    });

    await logActivity(req.user._id, {
      type: 'readme',
      title: `README review for ${targets[0].name}`,
      subtitle: `${targets.length} targets • @${handle}`,
      refId: String(review._id),
    });

    return res.status(201).json({
      success: true,
      reviewId: String(review._id),
      analyzedCount: targets.length,
      credits,
      createdAt: review.createdAt,
    });
  } catch (error) {
    if (charged) {
      await User.updateOne({ _id: req.user._id }, { $inc: { credits: 1 } }).catch(() => {});
    }
    return sendError(res, error, 'Failed to start repository review.');
  }
};
// ---------- اختيارات المستخدم المحفوظة ----------

const sanitizePrefs = (body = {}) => ({
  source: body.source === 'link' ? 'link' : 'connected',
  githubInput: String(body.githubInput || '').trim().slice(0, 200),
  selectedRepoIds: (Array.isArray(body.selectedRepoIds) ? body.selectedRepoIds : [])
    .map(String)
    .filter((id) => /^\d{1,20}$/.test(id))
    .slice(0, MAX_REPOS_PER_REVIEW),
});

exports.getPrefs = async (req, res) => {
  const prefs = req.user.coachPrefs || {};
  return res.json({
    success: true,
    source: prefs.source || '',
    githubInput: prefs.githubInput || '',
    selectedRepoIds: prefs.selectedRepoIds || [],
    connectedHandle: parseHandle(req.user.githubUsername),
  });
};

exports.savePrefs = async (req, res) => {
  try {
    await User.updateOne(
      { _id: req.user._id },
      { $set: { coachPrefs: sanitizePrefs(req.body) } }
    );
    return res.json({ success: true });
  } catch (error) {
    return sendError(res, error, 'Could not save your GitHub Coach choices.');
  }
};