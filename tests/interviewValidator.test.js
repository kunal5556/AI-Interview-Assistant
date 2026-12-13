const test = require("node:test");
const assert = require("node:assert");
const { validateNewInterview, validateTypedAnswer } = require("../validators/interviewValidator");

test("a complete setup form is accepted and converted", () => {
  const { value, errors } = validateNewInterview({
    candidateName: "  Riya Sharma ",
    jobRole: "Data Analyst",
    experienceLevel: "Mid level",
    totalQuestions: "5"
  });

  assert.strictEqual(errors, null);
  assert.strictEqual(value.candidateName, "Riya Sharma");
  assert.strictEqual(value.totalQuestions, 5);
});

test("each invalid field gets its own message", () => {
  const { errors } = validateNewInterview({
    candidateName: "",
    jobRole: "Data Analyst",
    experienceLevel: "Expert",
    totalQuestions: "4"
  });

  assert.ok(errors.candidateName);
  assert.ok(errors.experienceLevel);
  assert.ok(errors.totalQuestions);
  assert.strictEqual(errors.jobRole, undefined);
});

test("a missing request body is reported as missing fields", () => {
  const { errors } = validateNewInterview(undefined);

  assert.ok(errors.candidateName);
});

test("typed answers must be at least 10 characters long", () => {
  assert.ok(validateTypedAnswer({ answer: "Too short" }).errorMessage);
  assert.strictEqual(validateTypedAnswer({ answer: "I would add an index on the email column." }).errorMessage, null);
});
