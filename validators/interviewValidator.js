const Joi = require("joi");
const { EXPERIENCE_LEVELS, QUESTION_COUNTS } = require("../models/interviewModel");

const newInterviewSchema = Joi.object({
  candidateName: Joi.string().trim().min(2).max(60).required().label("Name"),
  jobRole: Joi.string().trim().min(2).max(80).required().label("Job role"),
  experienceLevel: Joi.string()
    .valid(...EXPERIENCE_LEVELS)
    .required()
    .label("Experience level"),
  totalQuestions: Joi.number()
    .integer()
    .valid(...QUESTION_COUNTS)
    .required()
    .label("Number of questions")
});

const typedAnswerSchema = Joi.object({
  answer: Joi.string().trim().min(10).max(4000).required().label("Answer")
});

const validationOptions = {
  abortEarly: false,
  errors: { wrap: { label: false } },
  messages: {
    "any.required": "{#label} is required.",
    "string.empty": "{#label} is required.",
    "string.min": "{#label} must be at least {#limit} characters.",
    "string.max": "{#label} must be at most {#limit} characters.",
    "any.only": "{#label} must be one of the listed options.",
    "number.base": "{#label} must be one of the listed options."
  }
};

const validateNewInterview = (formData = {}) => {
  const { value, error } = newInterviewSchema.validate(formData, validationOptions);

  if (!error) {
    return { value, errors: null };
  }

  const errors = {};
  error.details.forEach((detail) => {
    const fieldName = detail.path[0];
    if (!errors[fieldName]) {
      errors[fieldName] = detail.message;
    }
  });

  return { value, errors };
};

const validateTypedAnswer = (formData = {}) => {
  const { value, error } = typedAnswerSchema.validate(formData, validationOptions);
  return { value, errorMessage: error ? error.details[0].message : null };
};

module.exports = { validateNewInterview, validateTypedAnswer };
