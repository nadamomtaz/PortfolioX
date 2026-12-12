const express = require('express');
const multer = require('multer');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getMyPortfolio,
  savePortfolio,
  publishPortfolio,
  unpublishPortfolio,
  deletePortfolio,
} = require('../controllers/portfolioController');
const { importPortfolio } = require('../controllers/importController');

const importLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user._id),
  message: {
    success: false,
    message: 'Too many imports. Please wait a few minutes and try again.',
  },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

const uploadLinkedin = (req, res, next) =>
  upload.single('linkedin')(req, res, (err) => {
    if (!err) return next();
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'The PDF is too large (max 5 MB).'
        : 'Could not read the uploaded file.';
    return res.status(400).json({ success: false, message });
  });

router.get('/', protect, getMyPortfolio);
router.post('/', protect, savePortfolio);
router.put('/', protect, savePortfolio);
router.post('/publish', protect, publishPortfolio);
router.post('/unpublish', protect, unpublishPortfolio);
router.post('/import', protect, importLimiter, uploadLinkedin, importPortfolio);
router.delete('/', protect, deletePortfolio);

module.exports = router;