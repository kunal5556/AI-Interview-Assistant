const express = require("express");
const loadInterview = require("../middleware/loadInterview");
const audioUpload = require("../middleware/audioUpload");
const { newInterviewLimiter, answerLimiter } = require("../middleware/rateLimiters");
const {
  showSetupPage,
  createInterview,
  showInterview,
  submitAnswer,
  finishInterview,
  showResult,
  showHistory,
  deleteInterview
} = require("../controllers/interviewController");

const router = express.Router();

router.get("/", showSetupPage);
router.get("/interviews", showHistory);
router.post("/interviews", newInterviewLimiter, createInterview);
router.get("/interviews/:id", loadInterview, showInterview);
router.post("/interviews/:id/answers", answerLimiter, loadInterview, audioUpload, submitAnswer);
router.post("/interviews/:id/finish", loadInterview, finishInterview);
router.get("/interviews/:id/result", loadInterview, showResult);
router.post("/interviews/:id/delete", loadInterview, deleteInterview);

module.exports = router;
