const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const {
  register,
  verifyEmail,
  resendOtp,
  login,
  getMe,
} = require('../controllers/authController');
const {
  googleStart,
  googleCallback,
  githubStart,
  githubCallback,
} = require('../controllers/socialAuthController');
const { protect } = require('../middleware/authMiddleware');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Try again later.' },
});

router.post('/register', authLimiter, register);
router.post('/verify-email', authLimiter, verifyEmail);
router.post('/resend-otp', authLimiter, resendOtp);
router.post('/login', authLimiter, login);
router.get('/me', protect, getMe);

router.get('/google', authLimiter, googleStart);
router.get('/google/callback', authLimiter, googleCallback);
router.get('/github', authLimiter, githubStart);
router.get('/github/callback', authLimiter, githubCallback);

module.exports = router;