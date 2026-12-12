const Portfolio = require('../models/Portfolio');

const getPublicPortfolio = async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const portfolio = slug
      ? await Portfolio.findOne({ slug, published: true }).select(
          'slug publishedProfile publishedAt'
        )
      : null;

    if (!portfolio || !portfolio.publishedProfile) {
      return res.status(404).json({
        success: false,
        message: 'This portfolio was not found or is not published.',
      });
    }

    return res.status(200).json({
      success: true,
      portfolio: {
        slug: portfolio.slug,
        profile: portfolio.publishedProfile,
        publishedAt: portfolio.publishedAt,
      },
    });
  } catch (error) {
    console.error('Public portfolio error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load the portfolio.',
    });
  }
};

module.exports = { getPublicPortfolio };