const Portfolio = require('../models/Portfolio');

// @desc    Get logged-in user's portfolio
// @route   GET /api/portfolio
// @access  Private
const getMyPortfolio = async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ user: req.user._id });

    return res.status(200).json({
      success: true,
      portfolio: portfolio || null,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch portfolio',
      error: error.message,
    });
  }
};

// @desc    Create or update logged-in user's portfolio
// @route   POST /api/portfolio & PUT /api/portfolio
// @access  Private
const savePortfolio = async (req, res) => {
  try {
    const { profile, canvasCode } = req.body;

    const updateData = {};
    if (profile !== undefined) updateData.profile = profile;
    if (canvasCode !== undefined) updateData.canvasCode = canvasCode;

    const portfolio = await Portfolio.findOneAndUpdate(
      { user: req.user._id },
      { $set: updateData, $setOnInsert: { user: req.user._id } },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Portfolio saved successfully',
      portfolio,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to save portfolio',
      error: error.message,
    });
  }
};

// @desc    Delete logged-in user's portfolio
// @route   DELETE /api/portfolio
// @access  Private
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
    return res.status(500).json({
      success: false,
      message: 'Failed to delete portfolio',
      error: error.message,
    });
  }
};

module.exports = { getMyPortfolio, savePortfolio, deletePortfolio };