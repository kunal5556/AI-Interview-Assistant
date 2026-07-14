const Joi = require("joi");

const evaluationValidationSchema = Joi.object({
  feedback: Joi.string().trim().allow("").max(2000),
  score: Joi.number().min(0).max(100)
});

const questionValidationSchema = Joi.object({
  question: Joi.string().trim().min(1).max(1000).required(),
  answer: Joi.string().trim().allow("").max(5000).default(""),
  evaluation: evaluationValidationSchema
});

const interviewValidationSchema = Joi.object({
  candidateName: Joi.string().trim().min(2).max(100).required(),
  questions: Joi.array().items(questionValidationSchema).default([]),
  finalScore: Joi.number().min(0).max(100)
});

module.exports = {
  evaluationValidationSchema,
  questionValidationSchema,
  interviewValidationSchema
};
