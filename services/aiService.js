const { config, isAiConfigured } = require("../config");
const createError = require("../utils/createError");

const REQUEST_TIMEOUT_MS = 60000;

const sendAiRequest = async (endpoint, options) => {
  if (!isAiConfigured()) {
    throw createError(
      503,
      "The AI service is not set up yet. Add AI_API_KEY to the server's settings (the .env file when running locally) and restart the server."
    );
  }

  let response;

  try {
    response = await fetch(`${config.ai.baseUrl}${endpoint}`, {
      ...options,
      headers: { ...options.headers, Authorization: `Bearer ${config.ai.apiKey}` },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });
  } catch {
    throw createError(502, "Could not reach the AI service. Check your internet connection and try again.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const reason = data.error?.message || `status ${response.status}`;
    throw createError(502, `The AI service returned an error: ${reason}`);
  }

  return data;
};

const askChatModel = async (messages, expectJson = false) => {
  const requestBody = {
    model: config.ai.chatModel,
    messages,
    temperature: 0.6
  };

  if (expectJson) {
    requestBody.response_format = { type: "json_object" };
  }

  const data = await sendAiRequest("/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody)
  });

  const content = data.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw createError(502, "The AI service sent back an empty response. Please try again.");
  }

  return content;
};

const generateQuestion = async (interview) => {
  const previousQuestions = interview.questions.length
    ? interview.questions
        .map((item, index) => `${index + 1}. ${item.question}\nCandidate's answer: ${item.answer}`)
        .join("\n\n")
    : "None yet. This is the first question.";

  const messages = [
    {
      role: "system",
      content:
        "You are an experienced interviewer running a mock job interview. Ask exactly one clear question at a time. Mix technical and behavioural questions that suit the role and experience level, do not repeat earlier topics, and build on the candidate's previous answers when it makes sense. Reply with the question text only, without numbering, quotes or any extra commentary."
    },
    {
      role: "user",
      content: `Role: ${interview.jobRole}\nExperience level: ${interview.experienceLevel}\n\nQuestions asked so far:\n${previousQuestions}\n\nAsk the next question.`
    }
  ];

  return askChatModel(messages);
};

const parseEvaluation = (content) => {
  let result;

  try {
    result = JSON.parse(content);
  } catch {
    result = {};
  }

  const score = Number(result.score);
  const feedback = typeof result.feedback === "string" ? result.feedback.trim() : "";

  if (!Number.isFinite(score) || feedback === "") {
    throw createError(502, "The AI service sent feedback in an unexpected format. Please submit your answer again.");
  }

  return {
    score: Math.min(100, Math.max(0, Math.round(score))),
    feedback
  };
};

const evaluateAnswer = async (interview, question, answer) => {
  const messages = [
    {
      role: "system",
      content:
        'You are an experienced interviewer reviewing one answer from a mock interview. Judge it on relevance, clarity, depth and correctness for the given role and experience level. Respond with a JSON object containing two keys: "score" (an integer from 0 to 100) and "feedback" (two to four sentences addressed to the candidate as "you", naming one strength and one specific thing to improve).'
    },
    {
      role: "user",
      content: `Role: ${interview.jobRole}\nExperience level: ${interview.experienceLevel}\nQuestion: ${question}\nCandidate's answer: ${answer}`
    }
  ];

  const content = await askChatModel(messages, true);
  return parseEvaluation(content);
};

const transcribeAudio = async (audioFile) => {
  const formData = new FormData();
  const audioBlob = new Blob([audioFile.buffer], { type: audioFile.mimetype });

  formData.append("file", audioBlob, audioFile.originalname);
  formData.append("model", config.ai.transcriptionModel);
  formData.append("language", "en");
  formData.append("temperature", "0");

  const data = await sendAiRequest("/audio/transcriptions", {
    method: "POST",
    body: formData
  });

  return (data.text || "").trim();
};

module.exports = { generateQuestion, evaluateAnswer, parseEvaluation, transcribeAudio };
