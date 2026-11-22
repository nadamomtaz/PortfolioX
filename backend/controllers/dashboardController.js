const Portfolio = require('../models/Portfolio');

// @desc    Get dashboard summary for logged-in user
// @route   GET /api/dashboard
// @access  Private
const getDashboardSummary = async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ user: req.user._id });

    const skillsCount = Array.isArray(portfolio?.profile?.skills)
      ? portfolio.profile.skills.length
      : 0;
    const projectsCount = Array.isArray(portfolio?.profile?.projects)
      ? portfolio.profile.projects.length
      : 0;

    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        email: req.user.email,
        isVerified: req.user.isVerified,
      },
      stats: {
        hasPortfolio: Boolean(portfolio),
        skillsCount,
        projectsCount,
        hasCanvasCode: Boolean(portfolio?.canvasCode && portfolio.canvasCode.trim()),
        lastUpdated: portfolio?.updatedAt || null,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to load dashboard summary',
      error: error.message,
    });
  }
};

module.exports = { getDashboardSummary };