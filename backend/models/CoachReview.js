const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const vitalitySchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    passed: { type: Boolean, default: false },
  },
  { _id: false }
);

const targetSchema = new mongoose.Schema(
  {
    targetId: { type: String, required: true },
    kind: { type: String, enum: ['profile', 'repo'], required: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    language: { type: String, default: '' },
    readmeStatus: { type: String, default: '' },
    status: {
      type: String,
      enum: ['queued', 'analyzing', 'done'],
      default: 'queued',
    },
    issuesCount: { type: Number, default: 0 },

    originalReadme: { type: String, default: '' },
    suggestedReadme: { type: String, default: '' },
    pitchTagline: { type: String, default: '' },
    vitality: { type: [vitalitySchema], default: [] },
    messages: { type: [messageSchema], default: [] },
  },
  { _id: false }
);

const coachReviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    handle: { type: String, required: true },
    source: { type: String, enum: ['connected', 'link'], default: 'connected' },
    targets: { type: [targetSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CoachReview', coachReviewSchema);