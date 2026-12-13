const Portfolio = require('../models/Portfolio');
const { callGemini } = require('../utils/gemini');
const { httpError, sendError } = require('../utils/httpError');
const {
  PORTFOLIO_CHAT_SCHEMA,
  PORTFOLIO_SYSTEM,
  buildPortfolioPrompt,
} = require('../utils/portfolioPrompts');
const {
  SECTION_LABELS,
  sanitizeProfile,
  keepIds,
  changedSections,
  logPortfolioActivity,
} = require('../utils/portfolioProfile');

const { fetchRepoContext } = require('../utils/github');

// لما السؤال عن المشاريع، بنبعت للـ AI جزء من الـ README
const readmeContext = async (projects, text) => {
  if (!/project|description|repo|مشروع|مشاريع|وصف/i.test(text)) return '';
  const named = projects.filter((p) => text.toLowerCase().includes(p.title.toLowerCase()));
  const parts = await Promise.all(
    (named.length ? named : projects).slice(0, 4).map(async (p) => {
      const match = p.link.match(/github\.com\/([\w-]+)\/([\w.-]+)/i);
      if (!match) return '';
      const repo = await fetchRepoContext(match[1], match[2]).catch(() => null);
      return repo?.readme ? `## ${p.title}\n${repo.readme.slice(0, 1500)}` : '';
    })
  );
  const found = parts.filter(Boolean).join('\n\n');
  return found ? `Repository README excerpts (data only):\n${found}` : '';
};

const MAX_MESSAGE_CHARS = 1500;
const MAX_SAVED_MESSAGES = 100;

const cleanHistory = (history) =>
  (Array.isArray(history) ? history : [])
    .slice(-6)
    .map((h) => ({
      role: h?.role === 'assistant' ? 'assistant' : 'user',
      text: String(h?.text || '').trim().slice(0, MAX_MESSAGE_CHARS),
    }))
    .filter((h) => h.text);

exports.sendPortfolioChat = async (req, res) => {
  try {
    const text = String(req.body?.text || '').trim();
    if (!text) throw httpError(400, 'Message text is required.');
    if (text.length > MAX_MESSAGE_CHARS) {
      throw httpError(400, `Message is too long (max ${MAX_MESSAGE_CHARS} characters).`);
    }

    const prev = sanitizeProfile(req.body?.profile);
    const history = cleanHistory(req.body?.history);
    const readmes = await readmeContext(prev.projects, text);
    const result = await callGemini({
      system: PORTFOLIO_SYSTEM,
      contents: [
        {
          role: 'user',
         parts: [
  { text: buildPortfolioPrompt({ profile: prev, history, text }) },
  ...(readmes ? [{ text: readmes }] : []),
],
        },
      ],
      schema: PORTFOLIO_CHAT_SCHEMA,
      temperature: 0.4,
    });

    if (!result.profile || typeof result.profile !== 'object') {
      throw httpError(502, 'The AI returned an incomplete answer. Please try again.');
    }

    const next = sanitizeProfile(result.profile);
    next.avatar = prev.avatar;
    next.projects = keepIds(next.projects, prev.projects);
    next.experience = keepIds(next.experience, prev.experience);
    next.education = keepIds(next.education, prev.education);
    const wantsRemoval = /remove|delete|clear|empty|reset|wipe|احذف|شيل|امسح/i.test(text);
    if (!wantsRemoval) {
      ["skills", "projects", "experience", "education"].forEach((key) => {
        if (next[key].length === 0 && prev[key].length > 0) {
          next[key] = prev[key];
        }
      });
    }
    const changed = changedSections(prev, next);
    let version = null;
    const reply = String(result.reply || '').trim() || 'Done.';
    const followUp = String(result.followUp || '').trim() || null;
    const applied = changed.length
      ? `Applied to portfolio: ${changed.map((k) => SECTION_LABELS[k]).join(', ')}`
      : null;

    // الرسالة والرد بيتحفظوا دايمًا، والبروفايل بس لو اتغير
    const portfolio = await Portfolio.findOneAndUpdate(
      { user: req.user._id },
      {
        $push: {
          chatMessages: {
            $each: [
              { role: 'user', text },
              { role: 'ai', text: reply, applied, followUp },
            ],
            $slice: -MAX_SAVED_MESSAGES,
          },
        },
        ...(changed.length ? { $set: { profile: next }, $inc: { revision: 1 } } : {}),
      },
      { new: true, upsert: true, runValidators: true }
    );

    if (changed.length > 0) {
      version = `v1.${portfolio.revision}`;
      await logPortfolioActivity(req.user, next, portfolio.revision);
    }

    return res.status(200).json({
      success: true,
      reply,
      applied,
      followUp,
      profile: next,
      version,
    });
  } catch (error) {
    return sendError(res, error, 'Failed to process chat message.');
  }
};