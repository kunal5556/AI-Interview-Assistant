const MAX_RECORDING_SECONDS = 300;

const answerPanel = document.getElementById("answerPanel");
const panelStates = answerPanel.querySelectorAll("[data-state]");
const answerError = document.getElementById("answerError");

const questionText = document.getElementById("questionText");
const questionNumber = document.getElementById("questionNumber");
const overallScore = document.getElementById("overallScore");
const progressFill = document.getElementById("progressFill");
const endInterviewForm = document.getElementById("endInterviewForm");

const startRecordingButton = document.getElementById("startRecordingButton");
const stopRecordingButton = document.getElementById("stopRecordingButton");
const discardRecordingButton = document.getElementById("discardRecordingButton");
const recordingTimer = document.getElementById("recordingTimer");

const typedAnswerForm = document.getElementById("typedAnswerForm");
const typedAnswer = document.getElementById("typedAnswer");
const showTypingButton = document.getElementById("showTypingButton");
const showRecordingButton = document.getElementById("showRecordingButton");
const recordingUnsupported = document.getElementById("recordingUnsupported");

const answerScore = document.getElementById("answerScore");
const feedbackText = document.getElementById("feedbackText");
const answerText = document.getElementById("answerText");
const nextQuestionButton = document.getElementById("nextQuestionButton");
const viewReportLink = document.getElementById("viewReportLink");

const totalQuestions = Number(answerPanel.dataset.totalQuestions);
let answeredCount = Number(answerPanel.dataset.answeredCount);
let answerMode = "voice";
let mediaRecorder = null;
let recordedChunks = [];
let shouldSubmitRecording = false;
let timerId = null;
let secondsRecorded = 0;
let upcomingQuestion = null;

const showState = (stateName) => {
  panelStates.forEach((element) => {
    element.hidden = element.dataset.state !== stateName;
  });
};

const showInputState = () => {
  showState(answerMode === "text" ? "typing" : "idle");
};

const showError = (message) => {
  answerError.textContent = message;
  answerError.hidden = false;
};

const hideError = () => {
  answerError.hidden = true;
};

const formatTime = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

const getFileExtension = (mimeType) => {
  if (mimeType.includes("mp4")) {
    return "mp4";
  }
  if (mimeType.includes("ogg")) {
    return "ogg";
  }
  return "webm";
};

const showFeedback = (result) => {
  answeredCount += 1;
  progressFill.style.width = `${Math.round((answeredCount / totalQuestions) * 100)}%`;
  overallScore.textContent = result.overallScore;

  answerScore.textContent = result.score;
  answerScore.className = `score-pill score-${result.scoreLevel}`;
  feedbackText.textContent = result.feedback;
  answerText.textContent = result.answer;

  if (result.nextQuestion) {
    upcomingQuestion = { text: result.nextQuestion, number: result.questionNumber };
    nextQuestionButton.hidden = false;
    viewReportLink.hidden = true;
  } else {
    nextQuestionButton.hidden = true;
    viewReportLink.hidden = false;
    endInterviewForm.hidden = true;
  }

  showState("feedback");
};

const sendAnswer = async (formData) => {
  hideError();
  showState("processing");

  try {
    const response = await fetch(answerPanel.dataset.answerUrl, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.message || "Your answer could not be processed. Please try again.");
    }

    showFeedback(result);
  } catch (error) {
    const message =
      error instanceof TypeError
        ? "Could not reach the server. Check your connection and try again."
        : error.message;
    showError(message);
    showInputState();
  }
};

const handleRecordingStopped = () => {
  mediaRecorder.stream.getTracks().forEach((track) => track.stop());

  if (!shouldSubmitRecording) {
    showState("idle");
    return;
  }

  const mimeType = mediaRecorder.mimeType || "audio/webm";
  const audioBlob = new Blob(recordedChunks, { type: mimeType });
  const formData = new FormData();

  formData.append("audio", audioBlob, `answer.${getFileExtension(mimeType)}`);
  sendAnswer(formData);
};

const stopRecording = (submit) => {
  clearInterval(timerId);
  shouldSubmitRecording = submit;

  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
};

const updateTimer = () => {
  secondsRecorded += 1;
  recordingTimer.textContent = formatTime(secondsRecorded);

  if (secondsRecorded >= MAX_RECORDING_SECONDS) {
    stopRecording(true);
  }
};

const getRecordingErrorMessage = (error) => {
  if (error.name === "NotAllowedError") {
    return "Microphone access was blocked. Allow it in your browser's site settings, or type your answer instead.";
  }
  if (error.name === "NotFoundError") {
    return "No microphone could be found. Connect one, or type your answer instead.";
  }
  return "Recording could not start. Please try again, or type your answer instead.";
};

const startRecording = async () => {
  hideError();
  let stream;

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    });

    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) {
        recordedChunks.push(event.data);
      }
    });
    mediaRecorder.addEventListener("stop", handleRecordingStopped);
    mediaRecorder.start();
  } catch (error) {
    stream?.getTracks().forEach((track) => track.stop());
    showError(getRecordingErrorMessage(error));
    return;
  }

  secondsRecorded = 0;
  recordingTimer.textContent = formatTime(0);
  timerId = setInterval(updateTimer, 1000);
  showState("recording");
};

const showNextQuestion = () => {
  questionText.textContent = upcomingQuestion.text;
  questionNumber.textContent = upcomingQuestion.number;
  typedAnswer.value = "";
  showInputState();
  questionText.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const switchAnswerMode = (mode) => {
  answerMode = mode;
  hideError();
  showInputState();

  if (mode === "text") {
    typedAnswer.focus();
  }
};

const canRecord = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

if (!canRecord) {
  showRecordingButton.hidden = true;
  recordingUnsupported.hidden = false;
  switchAnswerMode("text");
}

startRecordingButton.addEventListener("click", startRecording);
stopRecordingButton.addEventListener("click", () => stopRecording(true));
discardRecordingButton.addEventListener("click", () => stopRecording(false));
showTypingButton.addEventListener("click", () => switchAnswerMode("text"));
showRecordingButton.addEventListener("click", () => switchAnswerMode("voice"));
nextQuestionButton.addEventListener("click", showNextQuestion);

typedAnswerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendAnswer(new FormData(typedAnswerForm));
});
