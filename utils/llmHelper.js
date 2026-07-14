const getLlmConfig = () => {
  const apiKey =
    process.env.GROK_API_KEY ||
    process.env.GROQ_API_KEY ||
    process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("No LLM API key configured (set OPENAI_API_KEY, GROK_API_KEY, or GROQ_API_KEY).");
  }

  let endpoint = process.env.LLM_API_URL;
  let model = process.env.LLM_MODEL;

  if (!endpoint) {
    if (process.env.GROK_API_KEY || apiKey.startsWith("xai-")) {
      endpoint = "https://api.x.ai/v1/chat/completions";
      model = model || "grok-2-latest";
    } else if (process.env.GROQ_API_KEY || apiKey.startsWith("gsk_")) {
      endpoint = "https://api.groq.com/openai/v1/chat/completions";
      model = model || "llama-3.3-70b-versatile";
    } else {
      endpoint = "https://api.openai.com/v1/chat/completions";
      model = model || "gpt-4o-mini";
    }
  }

  return { apiKey, endpoint, model: model || "gpt-4o-mini" };
};

const generateQuestion = async ({ topic = "Software Engineering", history = [] } = {}) => {
  const { apiKey, endpoint, model } = getLlmConfig();

  const historyText = history.length
    ? history
        .map((item, idx) => `Q${idx + 1}: ${item.question}\nA${idx + 1}: ${item.answer}`)
        .join("\n\n")
    : "No previous questions.";

  const systemPrompt =
    "You are an expert technical interviewer. Generate ONE single, clear, professional interview question tailored to the topic and candidate history. Return ONLY the question text without numbering, markdown formatting, or preamble.";

  const userPrompt = `Interview Topic/Role: ${topic}\n\nPrevious Interview History:\n${historyText}\n\nGenerate the next relevant interview question:`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || `LLM API error (${response.status})`);
  }

  const questionText = data.choices?.[0]?.message?.content?.trim();
  return (
    questionText || "Can you describe a challenging technical project you worked on recently?"
  );
};

const evaluateAnswer = async ({ question, answer }) => {
  const { apiKey, endpoint, model } = getLlmConfig();

  const systemPrompt =
    'You are an expert technical interviewer evaluating a candidate\'s response. Analyze the answer for relevance, clarity, depth, and technical accuracy. Return a JSON object with exactly two fields:\n- "feedback": string (constructive feedback on strengths and areas for improvement)\n- "score": integer between 0 and 100 based on answer quality.';

  const userPrompt = `Question: ${question}\nCandidate Answer: ${answer}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.4
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || `LLM evaluation error (${response.status})`);
  }

  const content = data.choices?.[0]?.message?.content;
  try {
    const parsed = JSON.parse(content);
    const score = Number.isFinite(parsed.score)
      ? Math.min(100, Math.max(0, Math.round(parsed.score)))
      : 70;
    const feedback =
      typeof parsed.feedback === "string" && parsed.feedback.trim()
        ? parsed.feedback.trim()
        : "Good response overall. Consider adding more specific details or examples.";

    return { feedback, score };
  } catch {
    return {
      feedback: "Answer received and recorded.",
      score: 70
    };
  }
};

module.exports = { generateQuestion, evaluateAnswer };
