const express = require("express");
const router = express.Router();
const {
  getRepos,
  startReview,
} = require("../controllers/githubCoachController");

router.get("/repos", getRepos);
router.post("/review", startReview);

module.exports = router;