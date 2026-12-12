const mongoose = require('mongoose');
const CoachReview = require('../models/CoachReview');
const { fetchRepoContext, fetchProfileContext } = require('../utils/github');
const { callGemini } = require('../utils/gemini');
const { lineDiff } = require('../utils/lineDiff');
const { checksFor } = require('../utils/coachChecks');
const { httpError, sendError } = require('../utils/httpError');
const {
  ANALYSIS_SCHEMA,
  CHAT_SCHEMA,
  analysisSystem,
  buildAnalysisPrompt,
  chatSystem,
} = require('../utils/coachPrompts');

const MAX_MESSAGE_CHARS = 2000;
const MAX_MESSAGES_PER_TARGET = 60;
const HISTORY_LIMIT = 20;

const loadReview = async (req) => {
  const { reviewId } = req.params;
  if (!mongoose.isValidObjectId(reviewId)) {
    throw httpError(404, 'Review not found.');
  }
  const review = await CoachReview.findOne({
    _id: reviewId,
    user: req.user._id,
  });
  if (!review) throw httpError(404, 'Review not found.');
  return review;
};

const findTarget = (review, targetId) => {
  const target = review.targets.find((t) => t.targetId === targetId);
  if (!target) throw httpError(404, 'This item is not part of the review.');
  return target;
};

const toMessage = (m) => ({
  id: String(m._id),
  role: m.role,
  content: m.content,
  attachments: [],
  createdAt: m.createdAt,
});

const toReadme = (target, suggested, tagline) => ({
  original: target.originalReadme || '',
  suggested,
  diff: lineDiff(target.originalReadme, suggested),
  pitchTagline: tagline,
  title: target.name,
});

const toSession = (review, target) => {
  const passedByKey = new Map(
    (target.vitality || []).map((v) => [v.key, v.passed])
  );

  return {
    repo: {
      id: target.targetId,
      name: target.name,
      kind: target.kind,
      owner: review.handle,
      status: target.status,
      issuesCount: target.issuesCount,
    },
    messages: (target.messages || []).map(toMessage),
    readme: toReadme(target, target.suggestedReadme || '', target.pitchTagline || ''),
    vitality: checksFor(target.kind).map((c) => {
      const passed = Boolean(passedByKey.get(c.key));
      return {
        key: c.key,
        label: c.label,
        sub: passed ? c.passSub : c.failSub,
        passed,
      };
    }),
  };
};

// بيمنع تحليلين لنفس الهدف في نفس الوقت (React بيبعت الطلب مرتين في وضع التطوير)
const inFlight = new Map();

const analyzeTarget = async (review, target) => {
  const isProfile = target.kind === 'profile';
  const checks = checksFor(target.kind);

  const context = isProfile
    ? await fetchProfileContext(review.handle)
    : await fetchRepoContext(review.handle, target.name);

  const otherRepos = review.targets
    .filter((t) => t.kind === 'repo')
    .map((t) => t.name);

  const result = await callGemini({
    system: analysisSystem(checks, isProfile),
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: buildAnalysisPrompt({
              target,
              handle: review.handle,
              context,
              otherRepos,
            }),
          },
        ],
      },
    ],
    schema: ANALYSIS_SCHEMA,
  });

  const suggested = String(result.suggestedReadme || '').trim();
  const opening = String(result.openingMessage || '').trim();
  if (!suggested || !opening) {
    throw httpError(502, 'The AI returned an incomplete answer. Please try again.');
  }

  const passedByKey = new Map(
    (result.checks || []).map((c) => [c.key, Boolean(c.passed)])
  );
  const vitality = checks.map((c) => ({
    key: c.key,
    passed: passedByKey.get(c.key) ?? false,
  }));

  await CoachReview.updateOne(
    { _id: review._id, 'targets.targetId': target.targetId },
    {
      $set: {
        'targets.$.status': 'done',
        'targets.$.originalReadme': context.readme || '',
        'targets.$.suggestedReadme': suggested,
        'targets.$.pitchTagline': String(result.pitchTagline || '').trim(),
        'targets.$.vitality': vitality,
        'targets.$.issuesCount': vitality.filter((v) => !v.passed).length,
      },
      $push: {
        'targets.$.messages': { role: 'assistant', content: opening },
      },
    }
  );
};

const ensureAnalyzed = (review, target) => {
  const key = `${review._id}:${target.targetId}`;
  if (!inFlight.has(key)) {
    const promise = analyzeTarget(review, target).finally(() =>
      inFlight.delete(key)
    );
    inFlight.set(key, promise);
  }
  return inFlight.get(key);
};

const loadAnalyzed = async (req) => {
  let review = await loadReview(req);
  let target = findTarget(review, req.params.targetId);

  if (target.status !== 'done') {
    await ensureAnalyzed(review, target);
    review = await loadReview(req);
    target = findTarget(review, req.params.targetId);
  }
  return { review, target };
};

exports.getReview = async (req, res) => {
  try {
    const review = await loadReview(req);
    return res.json({
      success: true,
      review: {
        id: String(review._id),
        handle: review.handle,
        createdAt: review.createdAt,
      },
      targets: review.targets.map((t) => ({
        id: t.targetId,
        name: t.name,
        kind: t.kind,
        status: t.status,
        issuesCount: t.issuesCount,
      })),
    });
  } catch (error) {
    return sendError(res, error, 'Failed to load the review.');
  }
};

exports.getTargetSession = async (req, res) => {
  try {
    const { review, target } = await loadAnalyzed(req);
    return res.json({ success: true, ...toSession(review, target) });
  } catch (error) {
    return sendError(res, error, 'Failed to load the coach session.');
  }
};

exports.sendTargetMessage = async (req, res) => {
  try {
    const text = String(req.body?.text || '').trim();
    if (!text) throw httpError(400, 'Message cannot be empty.');
    if (text.length > MAX_MESSAGE_CHARS) {
      throw httpError(400, `Message is too long (max ${MAX_MESSAGE_CHARS} characters).`);
    }

    const { review, target } = await loadAnalyzed(req);

    if ((target.messages || []).length >= MAX_MESSAGES_PER_TARGET) {
      throw httpError(429, 'This conversation reached its message limit.');
    }

    // أول رسالة (افتتاحية الـ AI) بتروح في الـ system prompt، والباقي هو المحادثة
    const history = target.messages
      .slice(1)
      .slice(-HISTORY_LIMIT)
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
    while (history.length && history[0].role === 'model') history.shift();

    const result = await callGemini({
      system: chatSystem(target, review.handle),
      contents: [...history, { role: 'user', parts: [{ text }] }],
      schema: CHAT_SCHEMA,
      temperature: 0.5,
    });

    const reply = String(result.reply || '').trim() || 'Done.';
    const updatedReadme = String(result.updatedReadme || '').trim();
    const newTagline = String(result.pitchTagline || '').trim();

    const now = Date.now();
    const userMsg = {
      _id: new mongoose.Types.ObjectId(),
      role: 'user',
      content: text,
      createdAt: new Date(now),
    };
    const botMsg = {
      _id: new mongoose.Types.ObjectId(),
      role: 'assistant',
      content: reply,
      createdAt: new Date(now + 1),
    };

    const set = {};
    if (updatedReadme) set['targets.$.suggestedReadme'] = updatedReadme;
    if (newTagline) set['targets.$.pitchTagline'] = newTagline;

    await CoachReview.updateOne(
      { _id: review._id, 'targets.targetId': target.targetId },
      {
        ...(Object.keys(set).length ? { $set: set } : {}),
        $push: { 'targets.$.messages': { $each: [userMsg, botMsg] } },
      }
    );

    const changed = Boolean(updatedReadme || newTagline);

    return res.status(201).json({
      success: true,
      userMessage: toMessage(userMsg),
      assistantMessage: toMessage(botMsg),
      readme: changed
        ? toReadme(
            target,
            updatedReadme || target.suggestedReadme,
            newTagline || target.pitchTagline
          )
        : null,
    });
  } catch (error) {
    return sendError(res, error, 'Failed to send the message.');
  }
};