const express = require("express");
const router = express.Router();
const { sendPortfolioChat } = require("../controllers/chatController");

router.post("/", sendPortfolioChat);

module.exports = router;