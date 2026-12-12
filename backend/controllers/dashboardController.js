const Portfolio = require('../models/Portfolio');
const Activity = require('../models/Activity');
const CoachReview = require('../models/CoachReview');
const { checksFor } = require('../utils/coachChecks');
const timeAgo = require('../utils/timeAgo');

const TOTAL_CREDITS = 5;

const activityLink = (activity) =>
  activity.type === 'portfolio'
    ? '/portfolio-builder'
    : `/github-coach/${activity.refId}`;

const buildGithubSummary = async (userId) => {
  const reviews = await CoachReview.find({ user: userId })
    .sort({ updatedAt: -1 })
    .limit(20)
    .select(
      'targets.targetId targets.kind targets.name targets.status targets.issuesCount targets.vitality'
    );

  // آخر نتيجة لكل ريبو (أو للبروفايل)
  const seen = new Set();
  const items = [];
  for (const review of reviews) {
    for (const target of review.targets) {
      if (target.status !== 'done') continue;
      const key = `${target.kind}:${String(target.name).toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({ review, target });
    }
  }

  const checks = items.slice(0, 4).map(({ review, target }) => {
    const failedKeys = (target.vitality || [])
      .filter((v) => !v.passed)
      .map((v) => v.key);
    const firstFail = checksFor(target.kind).find((c) =>
      failedKeys.includes(c.key)
    );
    const status =
      target.issuesCount === 0
        ? 'ready'
        : target.issuesCount >= 3
        ? 'needs_work'
        : 'suggestion';

    return {
      id: `${review._id}:${target.targetId}`,
      kind: target.kind,
      label: target.kind === 'profile' ? 'profile README' : target.name,
      status,
      message:
        status === 'ready'
          ? 'Recruiter ready!'
          : firstFail?.failSub || 'Needs improvements',
      to: `/github-coach/${review._id}`,
    };
  });

  return {
    reposAnalyzed: items.filter((i) => i.target.kind === 'repo').length,
    statusLabel: items.length > 0 ? 'Diagnostics Active' : 'Not started',
    checks,
  };
};

const getDashboardSummary = async (req, res) => {
  try {
    const user = req.user;

    const [portfolio, activities, github] = await Promise.all([
      Portfolio.findOne({ user: user._id }),
      Activity.find({ user: user._id }).sort({ updatedAt: -1 }).limit(6),
      buildGithubSummary(user._id),
    ]);

    const profile = portfolio?.profile || {};
    const draftTitle =
      profile.name && profile.title
        ? `${profile.name} - ${profile.title}`
        : profile.name || `${user.fullName} Portfolio`;

    const data = {
      appVersion: 'v1.0',

      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        avatar: user.avatar,
        githubUsername: user.githubUsername,
        credits: user.credits,
        plan: user.plan,
      },

      credits: {
        left: user.credits,
        total: TOTAL_CREDITS,
        plan: user.plan === 'pro' ? 'Pro' : 'Free Tier',
        resetsIn: 'next month',
        canUpgrade: user.plan !== 'pro',
      },

      github,

      portfolio: {
        version: portfolio ? `v1.${portfolio.revision || 0}` : null,
        syncLabel: !portfolio
          ? 'No draft yet'
          : portfolio.published
          ? 'Published'
          : 'Autosaved',
        draft: portfolio
          ? {
              id: String(portfolio._id),
              title: draftTitle,
              name: profile.name || user.fullName,
              updatedAt: timeAgo(portfolio.updatedAt),
              previewUrl:
                portfolio.published && portfolio.slug
                  ? `/p/${portfolio.slug}`
                  : 'Draft (not published)',
              to: '/portfolio-builder',
            }
          : null,
      },

      activity: activities.map((a) => ({
        id: String(a._id),
        type: a.type,
        title: a.title,
        subtitle: a.subtitle,
        time: timeAgo(a.updatedAt),
        to: activityLink(a),
      })),

      system: {
        online: true,
        message: 'All systems online',
        syncId: `#px-${String(user._id).slice(-4)}`,
      },
    };

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Dashboard error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load dashboard',
    });
  }
};

module.exports = { getDashboardSummary };