const mongoose = require('mongoose');

// رسالة واحدة في شات الـ Portfolio Builder
const chatMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'ai'], required: true },
    text: { type: String, required: true },
    applied: { type: String },
    followUp: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const portfolioSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    profile: {
      avatar: { type: String, default: '' },
      name: { type: String, default: '' },
      title: { type: String, default: '' },
      headline: { type: String, default: '' },
      availability: { type: String, default: '' },
      bio: { type: String, default: '' },
      skills: { type: [String], default: [] },
      projects: { type: Array, default: [] },
      experience: { type: Array, default: [] },
      education: { type: Array, default: [] },
      contact: { type: mongoose.Schema.Types.Mixed, default: {} },
    },
    chatMessages: { type: [chatMessageSchema], default: [] },
    // المصادر اللي المستخدم استوردها
    sources: {
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
    canvasCode: {
      type: String,
      default: '',
    },
    revision: {
      type: Number,
      default: 0,
    },

    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date },
    publishedProfile: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Portfolio', portfolioSchema);