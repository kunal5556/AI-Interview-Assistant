const showInterviewPage = (req, res) => {
  res.render("interview", { title: "Practice Interview" });
};

const uploadAudio = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No audio recording was received." });
  }

  res.status(200).json({ message: "Audio uploaded successfully." });
};

module.exports = { showInterviewPage, uploadAudio };
