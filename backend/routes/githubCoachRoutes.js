const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getRepos,
  startReview,
  getPrefs,
  savePrefs,
} = require('../controllers/githubCoachController');
const {
  getReview,
  getTargetSession,
  sendTargetMessage,
} = require('../controllers/coachSessionController');

const messageLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user._id),
  message: {
    success: false,
    message: 'You are sending messages too fast. Please wait a moment.',
  },
});

router.use(protect);

router.get('/repos', getRepos);
router.get('/prefs', getPrefs);
router.put('/prefs', savePrefs);
router.post('/review', startReview);

router.get('/reviews/:reviewId', getReview);
router.get('/reviews/:reviewId/targets/:targetId', getTargetSession);
router.post(
  '/reviews/:reviewId/targets/:targetId/messages',
  messageLimiter,
  sendTargetMessage
);

module.exports = router;