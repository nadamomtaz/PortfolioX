const crypto = require('crypto');
const Portfolio = require('../models/Portfolio');
const {
  sanitizeProfile,
  logPortfolioActivity,
} = require('../utils/portfolioProfile');

const makeSlug = async (name, fallback) => {
  const base =
    String(name || fallback || 'portfolio')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'portfolio';

  let slug = base;
  while (await Portfolio.exists({ slug })) {
    slug = `${base}-${crypto.randomBytes(2).toString('hex')}`;
  }
  return slug;
};

const getMyPortfolio = async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ user: req.user._id });

    return res.status(200).json({
      success: true,
      portfolio: portfolio || null,
    });
  } catch (error) {
    console.error('Get portfolio error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch portfolio',
    });
  }
};

const savePortfolio = async (req, res) => {
  try {
    const { profile, checkpoint } = req.body || {};

    if (!profile || typeof profile !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Profile data is required.',
      });
    }

    const clean = sanitizeProfile(profile);
    const update = { $set: { profile: clean } };
    if (checkpoint) update.$inc = { revision: 1 };

    const portfolio = await Portfolio.findOneAndUpdate(
      { user: req.user._id },
      update,
      { new: true, upsert: true, runValidators: true }
    );

    if (checkpoint) {
      await logPortfolioActivity(req.user, clean, portfolio.revision);
    }

    return res.status(200).json({
      success: true,
      message: 'Portfolio saved successfully',
      portfolio,
    });
  } catch (error) {
    console.error('Save portfolio error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to save portfolio',
    });
  }
};

const publishPortfolio = async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ user: req.user._id });
    const profile = sanitizeProfile(portfolio?.toObject().profile);

    if (!portfolio || !profile.name) {
      return res.status(400).json({
        success: false,
        message: 'Add your name in the About tab before publishing.',
      });
    }

    if (!portfolio.slug) {
      portfolio.slug = await makeSlug(profile.name, req.user.fullName);
    }
    portfolio.published = true;
    portfolio.publishedAt = new Date();
    portfolio.publishedProfile = profile;
    await portfolio.save();

    return res.status(200).json({
      success: true,
      slug: portfolio.slug,
      publishedAt: portfolio.publishedAt,
    });
  } catch (error) {
    console.error('Publish portfolio error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to publish portfolio',
    });
  }
};

const unpublishPortfolio = async (req, res) => {
  try {
    const portfolio = await Portfolio.findOneAndUpdate(
      { user: req.user._id },
      { $set: { published: false } },
      { new: true }
    );

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio not found',
      });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Unpublish portfolio error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to unpublish portfolio',
    });
  }
};

const deletePortfolio = async (req, res) => {
  try {
    const deleted = await Portfolio.findOneAndDelete({ user: req.user._id });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Portfolio deleted successfully',
    });
  } catch (error) {
    console.error('Delete portfolio error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete portfolio',
    });
  }
};

module.exports = {
  getMyPortfolio,
  savePortfolio,
  publishPortfolio,
  unpublishPortfolio,
  deletePortfolio,
};