const mongoose = require("mongoose");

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
    evaluation: {
      feedback: {
        type: String,
        default: "",
        trim: true
      },
      score: {
        type: Number,
        min: 0,
        max: 100
      }
    }
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    candidateName: {
      type: String,
      required: true,
      trim: true
    },
    questions: {
      type: [questionSchema],
      default: []
    },
    finalScore: {
      type: Number,
      min: 0,
      max: 100
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Interview", interviewSchema);
