const mongoose = require("mongoose");

const EXPERIENCE_LEVELS = ["Entry level", "Mid level", "Senior"];
const QUESTION_COUNTS = [3, 5, 7];

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true
    },
    answer: {
      type: String,
      default: "",
      trim: true
    },
    answerType: {
      type: String,
      enum: ["voice", "text"]
    },
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    feedback: {
      type: String,
      default: "",
      trim: true
    }
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    candidateName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },
    jobRole: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    experienceLevel: {
      type: String,
      required: true,
      enum: EXPERIENCE_LEVELS
    },
    totalQuestions: {
      type: Number,
      required: true,
      enum: QUESTION_COUNTS
    },
    questions: {
      type: [questionSchema],
      default: []
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },
    status: {
      type: String,
      enum: ["in-progress", "completed"],
      default: "in-progress"
    }
  },
  { timestamps: true }
);

interviewSchema.methods.getAnsweredQuestions = function () {
  return this.questions.filter((item) => item.answer);
};

interviewSchema.methods.getCurrentQuestion = function () {
  const lastQuestion = this.questions[this.questions.length - 1];

  if (this.status === "completed" || !lastQuestion || lastQuestion.answer) {
    return null;
  }

  return lastQuestion;
};

interviewSchema.methods.updateOverallScore = function () {
  const answeredQuestions = this.getAnsweredQuestions();

  if (answeredQuestions.length === 0) {
    this.overallScore = null;
    return;
  }

  const totalScore = answeredQuestions.reduce((sum, item) => sum + item.score, 0);
  this.overallScore = Math.round(totalScore / answeredQuestions.length);
};

const Interview = mongoose.model("Interview", interviewSchema);

module.exports = { Interview, EXPERIENCE_LEVELS, QUESTION_COUNTS };
