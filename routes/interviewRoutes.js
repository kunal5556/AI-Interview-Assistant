const express = require("express");
const multer = require("multer");
const path = require("path");
const {
  showInterviewPage,
  uploadAudio,
  showResultPage,
  resetInterviewSession
} = require("../controllers/interviewController");

const router = express.Router();
const upload = multer({ dest: path.join(__dirname, "..", "uploads") });

router.get("/", showInterviewPage);
router.get("/result", showResultPage);
router.get("/reset", resetInterviewSession);
router.post("/audio", upload.single("audio"), uploadAudio);

module.exports = router;
