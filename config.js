require("dotenv").config({ quiet: true });

const config = {
  port: process.env.PORT || 3000,
  isProduction: process.env.NODE_ENV === "production",
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ai_interview_assistant",
  sessionSecret: process.env.SESSION_SECRET,
  ai: {
    apiKey: process.env.AI_API_KEY,
    baseUrl: process.env.AI_BASE_URL || "https://api.groq.com/openai/v1",
    chatModel: process.env.AI_CHAT_MODEL || "openai/gpt-oss-120b",
    transcriptionModel: process.env.AI_TRANSCRIPTION_MODEL || "whisper-large-v3-turbo"
  },
  pythonCommand: process.env.PYTHON_COMMAND || (process.platform === "win32" ? "python" : "python3")
};

const getMissingSettings = () => {
  const missing = [];

  if (!config.sessionSecret) {
    missing.push("SESSION_SECRET");
  }
  if (!config.ai.apiKey) {
    missing.push("AI_API_KEY");
  }

  return missing;
};

module.exports = { config, getMissingSettings };
