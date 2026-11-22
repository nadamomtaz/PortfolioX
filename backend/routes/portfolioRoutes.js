const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getMyPortfolio,
  savePortfolio,
  deletePortfolio,
} = require('../controllers/portfolioController');

router.get('/', protect, getMyPortfolio);
router.post('/', protect, savePortfolio);
router.put('/', protect, savePortfolio);
router.delete('/', protect, deletePortfolio);

module.exports = router;