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
  } catch (error) {
    updateStatus(error.message || "Unable to upload the recording.");
  } finally {
    resetRecorder();
  }
};

const startRecording = async () => {
  try {
    audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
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
