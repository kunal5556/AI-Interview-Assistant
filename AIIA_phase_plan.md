# AI Interview Assistant - Phase-wise Implementation Plan

This document outlines the complete, phase-by-phase development roadmap for the AI Interview Assistant. Each phase is independent and must be implemented sequentially. Do not move to the next phase until the current one is fully complete and functional.

## Phase 1: Project Setup and Base Architecture
**Objective:** Initialize the project, set up the MVC folder structure, and configure the basic Express web server.
**Prerequisites:** Node.js and MongoDB installed locally.
**Tasks:**
- Initialize the Node.js project using `npm init`.
- Install core dependencies: `express`, `mongoose`, `ejs`, `dotenv`, `nodemon`.
- Create the MVC folder structure: `models`, `views`, `controllers`, `routes`, `public` (with `css`, `js`, `images` subfolders).
- Create the main entry point `app.js` and set up the Express server to listen on a port (e.g., 3000).
- Configure EJS as the view engine and set the static folder to `public`.
- Test that the server runs successfully without errors.
**Files Created/Modified:** 
- `package.json`
- `app.js`
- Folders: `models/`, `views/`, `controllers/`, `routes/`, `public/css/`, `public/js/`
**Functionality Completed:** A basic running Express server that is ready to serve web pages and handle routes.

## Phase 2: Database Connection and Mongoose Models
**Objective:** Connect the application to MongoDB and define the necessary data schemas.
**Prerequisites:** Phase 1 completed.
**Tasks:**
- Install `joi` for data validation.
- Set up a connection to MongoDB in `app.js` using Mongoose.
- Create a `Session` or `Interview` model in the `models/` directory to store interview data (e.g., candidate name, questions asked, user answers, evaluations, final score).
- Create Joi validation schemas to ensure data integrity before saving to the database.
**Files Created/Modified:**
- `app.js` (updated with DB connection)
- `models/interviewModel.js`
- `models/validationSchemas.js` (for Joi)
**Functionality Completed:** The application can successfully connect to the database and has structured schemas ready to store interview sessions.

## Phase 3: Frontend Layout and UI Setup
**Objective:** Create the core frontend views using EJS, HTML, CSS, Bootstrap, and Font Awesome.
**Prerequisites:** Phase 2 completed.
**Tasks:**
- Create reusable EJS partials for the header and footer (`views/partials/header.ejs`, `views/partials/footer.ejs`).
- Include Bootstrap and Font Awesome CDN links in the header.
- Create a custom `styles.css` file in `public/css/` for additional styling.
- Create the `index.ejs` view for the homepage (welcome screen, start interview button).
- Create basic routes in a `routes/indexRoutes.js` file to render the homepage.
- Link the routes to `app.js`.
**Files Created/Modified:**
- `views/partials/header.ejs`, `views/partials/footer.ejs`
- `views/index.ejs`
- `public/css/styles.css`
- `routes/indexRoutes.js`
- `app.js` (updated to use routes)
**Functionality Completed:** A styled, responsive homepage is accessible via the browser, establishing the look and feel of the app.

## Phase 4: Python Core Logic Integration
**Objective:** Implement a Python module to handle a specific backend processing task, satisfying the strict programming language requirement.
**Prerequisites:** Phase 3 completed.
**Tasks:**
- Create a `python_modules/` folder in the project root.
- Write a Python script (`metrics.py`) that calculates specific interview metrics or processes string data (e.g., a simple word frequency counter or complexity analyzer for the answers).
- Ensure the Python script can be run via the Python interpreter.
- Set up a Node.js utility function using the `child_process` module to pass data to the Python script and read its output.
**Files Created/Modified:**
- `python_modules/metrics.py`
- `utils/pythonRunner.js` (Node.js helper to run the Python script)
**Functionality Completed:** The Node.js backend can successfully execute and retrieve data from a custom Python script.

## Phase 5: Interview Interface and Audio Recording
**Objective:** Build the main interview screen and implement frontend audio recording functionality.
**Prerequisites:** Phase 4 completed.
**Tasks:**
- Install `multer` for handling file uploads (audio files).
- Create `views/interview.ejs` to display the current question and an interface for answering.
- Write frontend JavaScript (`public/js/interview.js`) using the MediaRecorder API to capture the user's microphone input.
- Add logic to send the recorded audio blob to the backend via a POST request.
- Create a route and controller to receive the audio upload using `multer`.
**Files Created/Modified:**
- `views/interview.ejs`
- `public/js/interview.js`
- `routes/interviewRoutes.js`
- `controllers/interviewController.js`
**Functionality Completed:** The user can navigate to the interview page, record their answer using their microphone, and successfully send the audio file to the Node.js server.

## Phase 6: Whisper Speech-to-Text Integration
**Objective:** Connect the backend to the Whisper API to transcribe the user's recorded audio into text.
**Prerequisites:** Phase 5 completed.
**Tasks:**
- Update `controllers/interviewController.js` to take the uploaded audio file and send it to the Whisper API.
- Receive the transcribed text from the API.
- Send the transcribed text back to the frontend to display to the user for confirmation or immediate processing.
- Clean up (delete) the temporary audio file from the server after transcription.
**Files Created/Modified:**
- `controllers/interviewController.js` (updated)
- `utils/whisperHelper.js`
**Functionality Completed:** When a user submits an audio answer, the server converts it into plain text and returns it.

## Phase 7: LLM Integration (Questions & Evaluation)
**Objective:** Use an LLM API to generate dynamic interview questions and evaluate the user's transcribed answers.
**Prerequisites:** Phase 6 completed.
**Tasks:**
- Install `express-session` to keep track of the interview context (past questions, current score) for each user.
- Create an LLM helper function to request a new interview question based on a topic or previous answers.
- Create an LLM helper function to evaluate the user's transcribed answer against the current question and provide feedback and a score.
- Update the interview controller to orchestrate this flow: receive transcription -> send to LLM for evaluation -> get next question -> save to MongoDB -> return data to frontend.
**Files Created/Modified:**
- `app.js` (add session middleware)
- `utils/llmHelper.js`
- `controllers/interviewController.js` (updated)
- `routes/interviewRoutes.js` (updated)
**Functionality Completed:** The core AI loop is functional. The app asks a question, transcribes the user's answer, evaluates it using an LLM, and prepares the next question.

## Phase 8: Results Page and Final Polish
**Objective:** Build the final evaluation report screen and ensure all requirements (like no comments, DRY principles) are met.
**Prerequisites:** Phase 7 completed.
**Tasks:**
- Create `views/result.ejs` to display the final interview summary, including all questions, user answers, LLM feedback, the Python module metrics, and a total score.
- Create a controller function to fetch the completed interview session from MongoDB and render the result page.
- Review the entire codebase to ensure no comments are present, code is DRY, and the MVC structure is strictly followed.
- Ensure the app runs without any errors from start to finish.
**Files Created/Modified:**
- `views/result.ejs`
- `controllers/interviewController.js` (updated)
- `routes/interviewRoutes.js` (updated)
**Functionality Completed:** The user can finish the interview and see a comprehensive, well-styled feedback report. The application codebase is clean, modular, and production-ready.

## Phase 9: Documentation (README)
**Objective:** Create the comprehensive README.md file as specified in the requirements.
**Prerequisites:** Phase 8 completed (Project must be fully functional).
**Tasks:**
- Write `README.md` at the root of the project.
- Include project title, description, features, and technologies used.
- Explain the folder structure, every file, and its purpose in simple terms.
- Provide step-by-step installation instructions, environment variables, and how to run the app.
**Files Created/Modified:**
- `README.md`
**Functionality Completed:** The project is fully documented and ready for a beginner to understand and run.
