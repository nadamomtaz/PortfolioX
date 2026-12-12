const Activity = require('../models/Activity');

const logActivity = async (userId, { type, title, subtitle = '', refId = '' }) => {
  try {
    await Activity.findOneAndUpdate(
      { user: userId, type, refId },
      { $set: { title, subtitle } },
      { upsert: true, new: true }
    );
  } catch (error) {
    console.error('Activity log error:', error.message);
  }
};

module.exports = { logActivity };