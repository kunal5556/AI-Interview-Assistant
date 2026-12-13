const { Interview, EXPERIENCE_LEVELS, QUESTION_COUNTS } = require("../models/interviewModel");
const { validateNewInterview, validateTypedAnswer } = require("../validators/interviewValidator");
const { generateQuestion, evaluateAnswer, transcribeAudio } = require("../services/aiService");
const { calculateAnswerMetrics } = require("../services/metricsService");
const { getScoreLevel } = require("../utils/viewHelpers");
const createError = require("../utils/createError");

const ROLE_SUGGESTIONS = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "Data Scientist",
  "DevOps Engineer",
  "Product Manager"
];

const renderSetupPage = (res, form, errors = {}, status = 200) => {
  res.status(status).render("home", {
    title: "Practice a mock interview",
    form,
    errors,
    roleSuggestions: ROLE_SUGGESTIONS,
    experienceLevels: EXPERIENCE_LEVELS,
    questionCounts: QUESTION_COUNTS
  });
};

const showSetupPage = (req, res) => {
  renderSetupPage(res, {
    candidateName: "",
    jobRole: "",
    experienceLevel: EXPERIENCE_LEVELS[0],
    totalQuestions: 5
  });
};

const createInterview = async (req, res) => {
  const { value, errors } = validateNewInterview(req.body);

  if (errors) {
    return renderSetupPage(res, value, errors, 400);
  }

  const interview = new Interview(value);

  try {
    const firstQuestion = await generateQuestion(interview);
    interview.questions.push({ question: firstQuestion });
  } catch (error) {
    return renderSetupPage(res, value, { general: error.message }, error.status || 502);
  }

  await interview.save();

  req.session.interviewIds = [...(req.session.interviewIds || []), interview.id];
  res.redirect(`/interviews/${interview.id}`);
};

const showInterview = (req, res) => {
  const { interview } = req;
  const currentQuestion = interview.getCurrentQuestion();

  if (!currentQuestion) {
    return res.redirect(`/interviews/${interview.id}/result`);
  }

  res.render("interview", {
    title: `${interview.jobRole} interview`,
    interview,
    currentQuestion,
    questionNumber: interview.questions.length
  });
};

const getCandidateAnswer = async (req) => {
  if (req.file) {
    const transcript = await transcribeAudio(req.file);
    const wordCount = transcript.split(/\s+/).filter(Boolean).length;

    if (wordCount < 3) {
      throw createError(
        422,
        "We couldn't make out an answer in that recording. Please try again and speak clearly into your microphone."
      );
    }

    return { text: transcript, type: "voice" };
  }

  const { value, errorMessage } = validateTypedAnswer(req.body);

  if (errorMessage) {
    throw createError(400, errorMessage);
  }

  return { text: value.answer, type: "text" };
};

const submitAnswer = async (req, res) => {
  const { interview } = req;
  const currentQuestion = interview.getCurrentQuestion();

  if (!currentQuestion) {
    throw createError(409, "This interview has already finished.");
  }

  const answer = await getCandidateAnswer(req);
  const evaluation = await evaluateAnswer(interview, currentQuestion.question, answer.text);

  currentQuestion.answer = answer.text;
  currentQuestion.answerType = answer.type;
  currentQuestion.score = evaluation.score;
  currentQuestion.feedback = evaluation.feedback;
  interview.updateOverallScore();

  let nextQuestion = null;

  if (interview.questions.length < interview.totalQuestions) {
    nextQuestion = await generateQuestion(interview);
    interview.questions.push({ question: nextQuestion });
  } else {
    interview.status = "completed";
  }

  await interview.save();

  res.json({
    answer: answer.text,
    score: evaluation.score,
    scoreLevel: getScoreLevel(evaluation.score),
    feedback: evaluation.feedback,
    overallScore: interview.overallScore,
    nextQuestion,
    questionNumber: interview.questions.length
  });
};

const finishInterview = async (req, res) => {
  const { interview } = req;

  if (interview.status !== "completed") {
    interview.questions = interview.getAnsweredQuestions();
    interview.status = "completed";
    await interview.save();
  }

  res.redirect(`/interviews/${interview.id}/result`);
};

const showResult = async (req, res) => {
  const { interview } = req;
  const answeredQuestions = interview.getAnsweredQuestions();
  let metrics = null;

  if (answeredQuestions.length > 0) {
    try {
      metrics = await calculateAnswerMetrics(answeredQuestions.map((item) => item.answer));
    } catch (error) {
      console.error("Answer analysis failed:", error.message);
    }
  }

  res.render("result", {
    title: "Interview report",
    interview,
    answeredQuestions,
    metrics
  });
};

const showHistory = async (req, res) => {
  const myInterviewIds = req.session.interviewIds || [];
  const interviews = await Interview.find({ _id: { $in: myInterviewIds } }).sort({ createdAt: -1 });

  res.render("history", { title: "Your interviews", interviews });
};

const deleteInterview = async (req, res) => {
  const { interview } = req;

  await interview.deleteOne();
  req.session.interviewIds = req.session.interviewIds.filter((id) => id !== interview.id);

  res.redirect("/interviews");
};

module.exports = {
  showSetupPage,
  createInterview,
  showInterview,
  submitAnswer,
  finishInterview,
  showResult,
  showHistory,
  deleteInterview
};
