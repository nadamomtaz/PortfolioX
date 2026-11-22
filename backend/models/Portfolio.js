const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    profile: {
      name: { type: String, default: '' },
      title: { type: String, default: '' },
      bio: { type: String, default: '' },
      skills: { type: [String], default: [] },
      projects: { type: Array, default: [] },
      experience: { type: Array, default: [] },
      education: { type: Array, default: [] },
      contact: { type: mongoose.Schema.Types.Mixed, default: {} },
    },
    canvasCode: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Portfolio', portfolioSchema);