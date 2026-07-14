const fs = require("fs").promises;
const mongoose = require("mongoose");
const Interview = require("../models/interviewModel");
const { transcribeAudio } = require("../utils/whisperHelper");
const { generateQuestion, evaluateAnswer } = require("../utils/llmHelper");
const { runPythonMetrics } = require("../utils/pythonRunner");

const inMemoryInterviews = new Map();
let nextInMemoryId = 1;

const getOrCreateInterview = async (req) => {
  const isDbConnected = mongoose.connection.readyState === 1;

  if (req.session && req.session.interviewId) {
    if (isDbConnected) {
      try {
        const existing = await Interview.findById(req.session.interviewId);
        if (existing && existing.questions && existing.questions.length > 0) {
          return existing;
        }
      } catch {
      }
    }
    if (inMemoryInterviews.has(req.session.interviewId)) {
      return inMemoryInterviews.get(req.session.interviewId);
    }
  }

  let firstQuestion = "Tell me about yourself and your professional background.";
  try {
    firstQuestion = await generateQuestion({
      topic: "Software Engineering",
      history: []
    });
  } catch {
  }

  const interviewData = {
    candidateName: req.session?.candidateName || "Candidate",
    questions: [{ question: firstQuestion }],
    finalScore: 0
  };

  if (isDbConnected) {
    try {
      const newInterview = new Interview(interviewData);
      await newInterview.save();
      if (req.session) {
        req.session.interviewId = newInterview._id.toString();
        req.session.currentScore = 0;
      }
      return newInterview;
    } catch {
    }
  }

  const memoryId = `mem_${nextInMemoryId++}`;
  const memoryInterview = {
    _id: memoryId,
    ...interviewData,
    save: async () => {}
  };
  inMemoryInterviews.set(memoryId, memoryInterview);

  if (req.session) {
    req.session.interviewId = memoryId;
    req.session.currentScore = 0;
  }

  return memoryInterview;
};

const showInterviewPage = async (req, res) => {
  try {
    const interview = await getOrCreateInterview(req);
    const currentQuestionObj = interview.questions[interview.questions.length - 1];

    res.render("interview", {
      title: "Practice Interview",
      currentQuestion: currentQuestionObj.question,
      questionNumber: interview.questions.length,
      score: interview.finalScore || "-"
    });
  } catch {
    res.render("interview", {
      title: "Practice Interview",
      currentQuestion: "Tell me about yourself.",
      questionNumber: 1,
      score: "-"
    });
  }
};

const uploadAudio = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No audio recording was received." });
  }

  const filePath = req.file.path;

  try {
    const transcript = await transcribeAudio(filePath, req.file.originalname);

    let interview;
    try {
      interview = await getOrCreateInterview(req);
    } catch (err) {
      throw new Error("Unable to load interview session.");
    }

    const currentQuestionObj = interview.questions[interview.questions.length - 1];
    currentQuestionObj.answer = transcript;

    const evaluation = await evaluateAnswer({
      question: currentQuestionObj.question,
      answer: transcript
    });

    currentQuestionObj.evaluation = evaluation;

    const evaluatedQuestions = interview.questions.filter(
      (q) => q.evaluation && typeof q.evaluation.score === "number"
    );
    if (evaluatedQuestions.length > 0) {
      const totalScore = evaluatedQuestions.reduce(
        (sum, q) => sum + q.evaluation.score,
        0
      );
      interview.finalScore = Math.round(totalScore / evaluatedQuestions.length);
      if (req.session) {
        req.session.currentScore = interview.finalScore;
      }
    }

    const history = interview.questions.map((q) => ({
      question: q.question,
      answer: q.answer || ""
    }));

    const nextQuestionText = await generateQuestion({
      topic: "Software Engineering",
      history
    });

    interview.questions.push({
      question: nextQuestionText
    });

    await interview.save();

    return res.status(200).json({
      message: "Answer evaluated successfully.",
      transcript,
      evaluation,
      nextQuestion: nextQuestionText,
      questionNumber: interview.questions.length,
      finalScore: interview.finalScore
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Failed to process audio recording."
    });
  } finally {
    try {
      await fs.unlink(filePath);
    } catch {
    }
  }
};

const showResultPage = async (req, res) => {
  try {
    let interview = null;
    const isDbConnected = mongoose.connection.readyState === 1;

    if (req.session && req.session.interviewId) {
      if (isDbConnected) {
        try {
          interview = await Interview.findById(req.session.interviewId);
        } catch {
        }
      }
      if (!interview && inMemoryInterviews.has(req.session.interviewId)) {
        interview = inMemoryInterviews.get(req.session.interviewId);
      }
    }

    if (!interview) {
      if (isDbConnected) {
        try {
          interview = await Interview.findOne().sort({ createdAt: -1 });
        } catch {
        }
      }
      if (!interview && inMemoryInterviews.size > 0) {
        const allEntries = Array.from(inMemoryInterviews.values());
        interview = allEntries[allEntries.length - 1];
      }
    }

    let metrics = {
      wordCount: 0,
      uniqueWordCount: 0,
      averageWordLength: 0,
      wordFrequency: {}
    };

    if (interview && interview.questions && interview.questions.length > 0) {
      const combinedAnswers = interview.questions
        .map((q) => q.answer)
        .filter(Boolean)
        .join(" ");

      if (combinedAnswers.trim() !== "") {
        try {
          metrics = await runPythonMetrics(combinedAnswers);
        } catch {
        }
      }
    }

    res.render("result", {
      title: "Interview Results",
      interview,
      metrics
    });
  } catch {
    res.render("result", {
      title: "Interview Results",
      interview: null,
      metrics: {
        wordCount: 0,
        uniqueWordCount: 0,
        averageWordLength: 0,
        wordFrequency: {}
      }
    });
  }
};

const resetInterviewSession = (req, res) => {
  if (req.session) {
    if (req.session.interviewId && inMemoryInterviews.has(req.session.interviewId)) {
      inMemoryInterviews.delete(req.session.interviewId);
    }
    req.session.interviewId = null;
    req.session.currentScore = null;
  }
  res.redirect("/interview");
};

module.exports = {
  showInterviewPage,
  uploadAudio,
  showResultPage,
  resetInterviewSession
};
