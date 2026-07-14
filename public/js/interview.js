const recordButton = document.getElementById("recordButton");
const recordingStatus = document.getElementById("recordingStatus");

let mediaRecorder;
let audioChunks = [];
let audioStream;

const updateStatus = (message) => {
  recordingStatus.textContent = message;
};

const resetRecorder = () => {
  if (audioStream) {
    audioStream.getTracks().forEach((track) => track.stop());
  }

  mediaRecorder = null;
  audioStream = null;
  audioChunks = [];
  recordButton.disabled = false;
  recordButton.textContent = "Record Answer";
};

const uploadRecording = async () => {
  const audioBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType });
  const formData = new FormData();

  formData.append("audio", audioBlob, "answer.webm");
  updateStatus("Uploading your recording...");

  try {
    const response = await fetch("/interview/audio", {
      method: "POST",
      body: formData
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message);
    }

    updateStatus(result.message);

    if (result.transcript) {
      const transcriptContainer = document.getElementById("transcriptContainer");
      const transcriptText = document.getElementById("transcriptText");
      if (transcriptContainer && transcriptText) {
        transcriptText.textContent = result.transcript;
        transcriptContainer.classList.remove("d-none");
      }
    }

    if (result.evaluation) {
      const evaluationContainer = document.getElementById("evaluationContainer");
      const evaluationScore = document.getElementById("evaluationScore");
      const evaluationFeedback = document.getElementById("evaluationFeedback");
      const nextQuestionButton = document.getElementById("nextQuestionButton");

      if (evaluationContainer && evaluationScore && evaluationFeedback) {
        evaluationScore.textContent = `Score: ${result.evaluation.score}`;
        evaluationFeedback.textContent = result.evaluation.feedback;
        evaluationContainer.classList.remove("d-none");

        if (nextQuestionButton && result.nextQuestion) {
          nextQuestionButton.onclick = () => {
            const questionLabel = document.getElementById("questionLabel");
            const questionText = document.getElementById("questionText");
            const scoreBadge = document.getElementById("scoreBadge");
            const transcriptContainer = document.getElementById("transcriptContainer");

            if (questionLabel && result.questionNumber) {
              questionLabel.textContent = `Question ${result.questionNumber}`;
            }
            if (questionText) {
              questionText.textContent = result.nextQuestion;
            }
            if (scoreBadge && typeof result.finalScore !== "undefined") {
              scoreBadge.textContent = `Overall Score: ${result.finalScore}`;
            }
            if (transcriptContainer) {
              transcriptContainer.classList.add("d-none");
            }
            evaluationContainer.classList.add("d-none");
            updateStatus("Press the button to begin recording your answer.");
          };
        }
      }
    }
  } catch (error) {
    updateStatus(error.message || "Unable to upload the recording.");
  } finally {
    resetRecorder();
  }
};

const startRecording = async () => {
  try {
    audioStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });
    mediaRecorder = new MediaRecorder(audioStream);
    audioChunks = [];

    mediaRecorder.addEventListener("dataavailable", (event) => {
      audioChunks.push(event.data);
    });
    mediaRecorder.addEventListener("stop", uploadRecording);
    mediaRecorder.start();

    recordButton.textContent = "Stop Recording";
    updateStatus("Recording in progress. Press the button again to stop.");
  } catch (error) {
    updateStatus(error.message || "Microphone access was not available.");
    resetRecorder();
  }
};

const stopRecording = () => {
  recordButton.disabled = true;
  mediaRecorder.stop();
};

const recordingSupported =
  navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder;

if (!recordingSupported) {
  recordButton.disabled = true;
  updateStatus("Audio recording is not supported by this browser.");
} else {
  recordButton.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      stopRecording();
      return;
    }

    startRecording();
  });
}
