const test = require("node:test");
const assert = require("node:assert");
const { Interview } = require("../models/interviewModel");

const createInterview = (questions) => {
  return new Interview({
    candidateName: "Riya",
    jobRole: "Backend Developer",
    experienceLevel: "Entry level",
    totalQuestions: 3,
    questions
  });
};

test("the last unanswered question is the current question", () => {
  const interview = createInterview([
    { question: "What is REST?", answer: "An architectural style.", score: 70, feedback: "Good." },
    { question: "What is an index?" }
  ]);

  assert.strictEqual(interview.getCurrentQuestion().question, "What is an index?");
});

test("there is no current question once the interview is completed", () => {
  const interview = createInterview([{ question: "What is REST?" }]);
  interview.status = "completed";

  assert.strictEqual(interview.getCurrentQuestion(), null);
});

test("overall score is the rounded average of answered questions", () => {
  const interview = createInterview([
    { question: "Q1", answer: "A1", score: 80, feedback: "Good." },
    { question: "Q2", answer: "A2", score: 65, feedback: "Okay." },
    { question: "Q3" }
  ]);

  interview.updateOverallScore();

  assert.strictEqual(interview.overallScore, 73);
});

test("overall score is empty when nothing has been answered", () => {
  const interview = createInterview([{ question: "Q1" }]);

  interview.updateOverallScore();

  assert.strictEqual(interview.overallScore, null);
});
