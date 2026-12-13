const mongoose = require("mongoose");
const { Interview } = require("../models/interviewModel");
const createError = require("../utils/createError");

const loadInterview = async (req, res, next) => {
  const interviewId = req.params.id;
  const myInterviewIds = req.session.interviewIds || [];

  if (!mongoose.isValidObjectId(interviewId) || !myInterviewIds.includes(interviewId)) {
    return next(createError(404, "We couldn't find that interview."));
  }

  const interview = await Interview.findById(interviewId);

  if (!interview) {
    return next(createError(404, "We couldn't find that interview."));
  }

  req.interview = interview;
  next();
};

module.exports = loadInterview;
