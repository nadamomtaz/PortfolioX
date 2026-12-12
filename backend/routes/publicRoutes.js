const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const { getPublicPortfolio } = require('../controllers/publicController');

const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Try again later.' },
});

router.get('/:slug', limiter, getPublicPortfolio);

module.exports = router;