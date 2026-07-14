const fs = require("fs").promises;
const path = require("path");

const getWhisperConfig = () => {
  const apiKey =
    process.env.WHISPER_API_KEY ||
    process.env.GROQ_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("No speech transcription API key configured (set OPENAI_API_KEY or GROQ_API_KEY).");
  }

  let endpoint = process.env.WHISPER_API_URL;
  let model = process.env.WHISPER_MODEL;

  if (!endpoint) {
    if (process.env.GROQ_API_KEY || apiKey.startsWith("gsk_")) {
      endpoint = "https://api.groq.com/openai/v1/audio/transcriptions";
      model = model || "whisper-large-v3";
    } else {
      endpoint = "https://api.openai.com/v1/audio/transcriptions";
      model = model || "whisper-1";
    }
  }

  return { apiKey, endpoint, model: model || "whisper-1" };
};

const transcribeAudio = async (filePath, originalName = "audio.webm") => {
  const { apiKey, endpoint, model } = getWhisperConfig();

  const fileBuffer = await fs.readFile(filePath);
  let fileName = originalName || path.basename(filePath);
  const ext = path.extname(fileName).toLowerCase();
  const validExtensions = [
    ".flac",
    ".m4a",
    ".mp3",
    ".mp4",
    ".mpeg",
    ".mpga",
    ".oga",
    ".ogg",
    ".wav",
    ".webm"
  ];

  if (!validExtensions.includes(ext)) {
    fileName = `${fileName}.webm`;
  }

  const fileBlob = new Blob([fileBuffer], { type: "application/octet-stream" });
  const formData = new FormData();
  formData.append("file", fileBlob, fileName);
  formData.append("model", model);
  formData.append("temperature", "0");
  formData.append("language", process.env.WHISPER_LANGUAGE || "en");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`
    },
    body: formData
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message ||
        `Whisper API request failed (${response.status} ${response.statusText})`
    );
  }

  return data.text || "";
};

module.exports = { transcribeAudio };
