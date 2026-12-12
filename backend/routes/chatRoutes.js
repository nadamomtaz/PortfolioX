const express = require("express");
const { rateLimit } = require("express-rate-limit");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { sendPortfolioChat } = require("../controllers/chatController");

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user._id),
  message: {
    success: false,
    message: "You are sending messages too fast. Please wait a moment.",
  },
});

router.post("/", protect, chatLimiter, sendPortfolioChat);

module.exports = router;