const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    age: {
      type: Number,
      min: [1, 'Age must be at least 1'],
      max: [120, 'Invalid age'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      // مطلوب بس لو الحساب مش جاي من Google/GitHub
      required: [
        function () {
          return !this.googleId && !this.githubId;
        },
        'Password is required',
      ],
      select: false,
    },
    googleId: { type: String, unique: true, sparse: true },
    githubId: { type: String, unique: true, sparse: true },
    isVerified: { type: Boolean, default: false },

    otpCode: { type: String },
    otpExpires: { type: Date },
    otpAttempts: { type: Number, default: 0 },
    otpLastSentAt: { type: Date },
        // اختيارات صفحة GitHub Coach (المصدر، اللينك، الريبوهات المختارة)
    coachPrefs: {
      source: { type: String, enum: ['connected', 'link'] },
      githubInput: { type: String, default: '' },
      selectedRepoIds: { type: [String], default: [] },
    },
    avatar: { type: String, default: '' },
    githubUsername: { type: String, default: '' },
    credits: { type: Number, default: 5 },
    plan: { type: String, enum: ['free', 'pro'], default: 'free' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);