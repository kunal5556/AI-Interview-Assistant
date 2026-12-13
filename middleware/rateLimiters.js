const { rateLimit } = require("express-rate-limit");
const createError = require("../utils/createError");

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

const createLimiter = (maxRequests, message) => {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit: maxRequests,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res, next) => next(createError(429, message))
  });
};

const newInterviewLimiter = createLimiter(
  10,
  "You have started a lot of interviews in the last few minutes. Please wait about 15 minutes before starting another one."
);

const answerLimiter = createLimiter(
  40,
  "You have submitted a lot of answers in the last few minutes. Please wait about 15 minutes and try again."
);

module.exports = { newInterviewLimiter, answerLimiter };
