const test = require("node:test");
const assert = require("node:assert");
const { config } = require("../config");
const { parseEvaluation, generateQuestion } = require("../services/aiService");
const { calculateAnswerMetrics } = require("../services/metricsService");

test("a valid AI evaluation is parsed and the score is clamped", () => {
  const evaluation = parseEvaluation('{"score": 112.4, "feedback": " Clear and well structured. "}');

  assert.deepStrictEqual(evaluation, { score: 100, feedback: "Clear and well structured." });
});

test("an AI evaluation without feedback is rejected instead of guessed", () => {
  assert.throws(() => parseEvaluation('{"score": 80}'), { status: 502 });
  assert.throws(() => parseEvaluation("not json"), { status: 502 });
});

test("AI calls stop with a setup message when no API key is configured", async () => {
  const savedKey = config.ai.apiKey;
  config.ai.apiKey = "";

  await assert.rejects(
    generateQuestion({ jobRole: "Tester", experienceLevel: "Senior", questions: [] }),
    { status: 503 }
  );

  config.ai.apiKey = savedKey;
});

test("the Python script reports word counts, filler words and repeated words", async () => {
  const metrics = await calculateAnswerMetrics([
    "Basically I used caching, and caching made the API basically twice as fast.",
    "You know, I mean the caching layer was Redis."
  ]);

  assert.strictEqual(metrics.totalWords, 22);
  assert.strictEqual(metrics.averageWordsPerAnswer, 11);
  assert.deepStrictEqual(metrics.fillerWords, { basically: 2, "you know": 1, "i mean": 1 });
  assert.strictEqual(metrics.fillerWordCount, 4);
  assert.deepStrictEqual(metrics.mostRepeatedWords[0], { word: "caching", count: 3 });
});
