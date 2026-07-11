# AI Interview Assistant — Phase-by-Phase Implementation Roadmap

## Roadmap purpose

This document is the implementation contract for the AI Interview Assistant. Implement exactly one numbered phase only when requested. Each phase is designed to leave the application runnable, while later phases add the next complete capability.

## Scope and technical decisions

- The finished product is a browser-based mock-interview application. A registered user chooses an interview role and difficulty, answers questions by typing or recording audio, receives AI feedback, and can review saved results.
- The frontend will use EJS, HTML, CSS, Bootstrap, Font Awesome, and small plain browser-side JavaScript files. The backend will use Node.js and Express.js in MVC architecture with MongoDB through Mongoose.
- Speech-to-text will use the Whisper transcription API. Recorded browser audio will be uploaded to Express and forwarded by the server; API credentials will never be exposed to the browser.
- Question generation and answer evaluation will use a configurable LLM API called from the Node.js server with built-in `fetch`. The implementation will target a JSON response and provide a safe, readable fallback if an AI response cannot be parsed.
- Streamlit will not be used because it conflicts with the required EJS/Express frontend. C++ has no useful runtime role in an Express/MongoDB web application, so the project source will use JavaScript required by Node.js; Java will not be used.
- Required packages are limited to `express`, `mongoose`, `ejs`, `joi`, `nodemon`, `dotenv`, `express-session`, `connect-mongo`, `connect-flash`, `method-override`, `cookie-parser`, `bcrypt`, and `multer`. No package is added unless a phase needs it. Node.js 18 or later is assumed so the server can use built-in `fetch`.
- The first implementation phase must confirm the final API provider, model identifiers, supported audio formats, and account billing limits. The planned provider interface keeps those values in environment variables rather than hard-coding them.

## Global implementation rules for every phase

- Follow MVC: routes only map requests, controllers coordinate requests and responses, models own database schemas, services contain API/integration logic, middleware handles cross-cutting checks, and views render UI.
- Use server-side validation with Joi for every form and request body. Client-side checks may improve usability but never replace server validation.
- Keep user-facing messages clear, retain submitted form data where appropriate, and send unexpected errors to the central error handler.
- Do not add code comments, placeholder implementations, duplicate logic, unused dependencies, or future-phase features.
- Use environment variables for secrets and deployment-dependent values. Never commit a real MongoDB URI, session secret, Whisper API key, LLM API key, or generated audio file.
- Before declaring a phase complete, manually test every user path introduced in that phase and confirm all earlier completed paths still work.

---

## Phase 1 — Project foundation and runnable Express application

### Objective

Create a clean Node.js/Express MVC skeleton that starts successfully, renders a simple home page, loads environment configuration, and handles missing pages and server errors safely.

### Tasks

1. Confirm the project name, Node.js version, chosen Whisper/LLM API provider, and the local MongoDB or MongoDB Atlas connection approach.
2. Initialize the Node.js project and install only the foundation packages needed now: Express, EJS, dotenv, nodemon, cookie-parser, express-session, connect-flash, method-override, and Mongoose if the database connection is created in this phase.
3. Create npm scripts for normal startup and development startup with nodemon.
4. Configure Express to use EJS, serve static files, parse form bodies and JSON, parse cookies, support method override, initialize sessions and flash messages, and expose shared view data.
5. Add a single application configuration module that reads environment variables, provides non-secret defaults where sensible, and fails early with a clear message if required production secrets are absent.
6. Add a base route and controller that render a temporary but usable public landing page. The page should identify the app and link to sign-up/sign-in pages that will be built later.
7. Add a catch-all 404 handler and a central error-rendering handler that do not reveal stack traces in production.
8. Add a `.gitignore` for dependency folders, environment files, local uploads, logs, and OS/editor files. Add `.env.example` with variable names only.

### Files and folders created or modified

- Create: `package.json`, `.gitignore`, `.env.example`, `app.js`
- Create: `config/env.js`, `config/database.js`
- Create: `routes/indexRoutes.js`
- Create: `controllers/homeController.js`
- Create: `middleware/errorHandler.js`, `middleware/notFound.js`
- Create: `views/layouts/main.ejs`, `views/home.ejs`, `views/errors/404.ejs`, `views/errors/error.ejs`
- Create: `public/css/style.css`, `public/js/main.js`

### Completed functionality

The application can be installed, configured with a local `.env`, started with an npm command, visited in a browser, and returns a friendly page for both known and unknown URLs.

### Dependencies and completion gate

This is the first phase. It must be complete before any model, authentication, interview, API, or upload code is added. Verify the home page, 404 page, development restart script, and error handler before starting Phase 2.

---

## Phase 2 — Shared interface, navigation, and database connection

### Objective

Establish the reusable visual shell and reliable MongoDB connectivity that every later page and persistent feature will use.

### Tasks

1. Finalize a responsive Bootstrap-based layout with a header, navigation, flash-message area, footer, consistent page container, and accessible form/error styling.
2. Add shared EJS partials and make all existing pages use the main layout consistently.
3. Implement MongoDB connection startup with clear success/failure messages and graceful shutdown handling.
4. Configure session persistence with `connect-mongo` once the database connection is available. Set sensible session cookie settings for development and production based on environment configuration.
5. Add reusable middleware that makes the current user, flash messages, current path, and common application title available to views.
6. Add a health-check route suitable for local diagnostics and deployment checks. It should report only safe status information.
7. Improve the landing page into a finished public introduction that explains the interview practice workflow without claiming unbuilt features are already available.

### Files and folders created or modified

- Modify: `app.js`, `.env.example`, `config/env.js`, `config/database.js`, `controllers/homeController.js`, `routes/indexRoutes.js`
- Create: `middleware/viewLocals.js`
- Create: `views/partials/header.ejs`, `views/partials/footer.ejs`, `views/partials/flash.ejs`
- Modify: `views/layouts/main.ejs`, `views/home.ejs`, `views/errors/404.ejs`, `views/errors/error.ejs`, `public/css/style.css`, `public/js/main.js`

### Completed functionality

All pages share a polished responsive shell, MongoDB connects before the server accepts normal traffic, sessions survive server restarts, and a safe health endpoint is available.

### Dependencies and completion gate

Requires Phase 1. Confirm the application connects to the intended MongoDB database, session records appear in MongoDB, layout works at mobile and desktop widths, and the existing 404/error handling remains intact before Phase 3.

---

## Phase 3 — User accounts and access control

### Objective

Allow users to securely create accounts, sign in, sign out, and access only their own private interview data.

### Tasks

1. Define a `User` Mongoose model with name, normalized unique email, hashed password, timestamps, and only the profile fields needed by this project.
2. Create Joi schemas for registration and login. Enforce required values, reasonable lengths, valid email format, password policy, and confirmation matching.
3. Build registration, login, and logout controllers. Hash passwords with bcrypt before saving; compare hashes during login; never save or display plain passwords.
4. Add `requireAuth` and `requireGuest` middleware to protect private routes and keep signed-in users out of registration/login pages.
5. Build natural, beginner-friendly EJS pages for registration and login. Preserve safe entered values after validation failures, but never repopulate password fields.
6. Update navigation and landing-page calls to action based on the signed-in state.
7. Ensure logout destroys the session and clears the session cookie appropriately.
8. Test duplicate-email, malformed-input, incorrect-password, unauthenticated-route, sign-out, and sign-in-after-restart scenarios.

### Files and folders created or modified

- Create: `models/User.js`
- Create: `controllers/authController.js`
- Create: `routes/authRoutes.js`
- Create: `middleware/auth.js`
- Create: `validators/authValidator.js`
- Create: `views/auth/register.ejs`, `views/auth/login.ejs`
- Modify: `app.js`, `routes/indexRoutes.js`, `middleware/viewLocals.js`, `views/partials/header.ejs`, `views/home.ejs`, `public/css/style.css`, `public/js/main.js`

### Completed functionality

Users can register, sign in, sign out, see their own signed-in navigation, and are prevented from visiting private pages without a valid session.

### Dependencies and completion gate

Requires Phase 2. Before Phase 4, confirm passwords are stored only as bcrypt hashes, account-specific requests are protected, flash messages explain expected failures, and session-backed login persists as intended.

---

## Phase 4 — Core interview data models and dashboard

### Objective

Create the persistent interview domain and a protected dashboard that lets a user view only their own interview history.

### Tasks

1. Define the minimal interview lifecycle and statuses: `draft`, `in_progress`, `completed`, and `failed` where an unrecoverable AI operation prevents completion.
2. Create an `Interview` model linked to its owner. Include target role, selected difficulty, optional topic focus, requested question count, status, started/completed timestamps, aggregate score fields, and timestamps.
3. Create an `InterviewQuestion` model linked to an interview. Include ordered question text, category, expected skills/tags, answer text, optional transcription state, evaluation fields, question status, and timestamps.
4. Choose and consistently enforce ownership checks through a reusable controller helper or query pattern. No user can read, edit, or delete another user’s interview or question by changing an ID in a URL.
5. Build the protected dashboard route and controller. It should show the signed-in user’s recent interviews, status, role, date, and result summary when available, plus an empty state and a clear “Start practice” action.
6. Add a protected profile view that shows only the current account’s basic details. Do not add profile editing unless it is fully implemented in this phase.
7. Add database indexes needed for common owner/status/date dashboard queries.
8. Test empty dashboard, populated dashboard, direct-object-reference attempts, and profile route access.

### Files and folders created or modified

- Create: `models/Interview.js`, `models/InterviewQuestion.js`
- Create: `controllers/dashboardController.js`, `controllers/profileController.js`
- Create: `routes/dashboardRoutes.js`, `routes/profileRoutes.js`
- Create: `middleware/ownership.js`
- Create: `views/dashboard/index.ejs`, `views/profile/show.ejs`
- Modify: `app.js`, `views/partials/header.ejs`, `public/css/style.css`, `public/js/main.js`

### Completed functionality

The app has a secure, persistent place for a user’s interview sessions and questions. Users can reach a private dashboard and see their own history, even before question generation is implemented.

### Dependencies and completion gate

Requires Phase 3. Confirm the models save correctly, dashboard data is filtered by owner, indexes exist, and unauthorized or cross-user URLs cannot expose data before Phase 5.

---

## Phase 5 — Interview setup and question-generation workflow

### Objective

Let a signed-in user configure an interview and receive a validated, saved set of AI-generated interview questions.

### Tasks

1. Define the allowed roles, difficulty values, question-count bounds, and optional topic-focus length. Keep the initial choices small and explicit so validation and prompting remain reliable.
2. Create a Joi schema for interview setup. Validate every submitted field server-side and reject unexpected values.
3. Build an interview setup page with role, difficulty, topic focus, and question count. Show clear validation messages and preserve valid input after an error.
4. Create the interview creation controller. It should create a `draft` interview owned by the current user, request questions through a future reusable AI service interface, validate the returned structure, save ordered `InterviewQuestion` records, then mark the interview `in_progress`.
5. Create the question-generation service contract and provider implementation. Build a narrowly scoped prompt that requests only the required structured fields: question, category, and expected skills. Use configured model and API URL values from environment variables.
6. Handle API timeout, rejected credentials, invalid model output, and partial database failure without leaving unusable interview data. Show a retryable, non-technical message to the user and record safe server-side diagnostics.
7. Add a confirmation/start page that shows the generated interview summary and only begins the answer flow when questions were saved successfully.
8. Test valid generations, all form validation failures, malformed AI output, provider failure, and the no-orphan-data behavior.

### Files and folders created or modified

- Create: `controllers/interviewController.js`
- Create: `routes/interviewRoutes.js`
- Create: `services/aiClient.js`, `services/questionGenerationService.js`
- Create: `validators/interviewValidator.js`
- Create: `views/interviews/new.ejs`, `views/interviews/overview.ejs`, `views/interviews/generation-error.ejs`
- Modify: `models/Interview.js`, `models/InterviewQuestion.js`, `app.js`, `.env.example`, `config/env.js`, `controllers/dashboardController.js`, `views/dashboard/index.ejs`, `public/css/style.css`, `public/js/main.js`

### Completed functionality

A user can configure and start a new mock interview. The app stores a complete ordered question set created by the LLM and shows a controlled starting point for the interview.

### Dependencies and completion gate

Requires Phase 4 and valid LLM API configuration. Before Phase 6, verify each generated question belongs to the intended interview, only permitted settings are accepted, an AI failure produces no falsely active interview, and completed dashboard behavior still works.

---

## Phase 6 — Typed-answer interview experience and progress persistence

### Objective

Deliver the core question-by-question interview flow using typed answers, with reliable autosave or explicit save-and-continue behavior.

### Tasks

1. Build routes that load the current question by its safe internal order, render the question, show progress, and prevent access to questions outside the signed-in user’s active interview.
2. Decide on one clear navigation model: save an answer then advance, go back to a previous saved answer, and resume an unfinished interview from the dashboard. Do not allow users to skip unanswered questions unless the application explicitly records the skip.
3. Validate typed answers with Joi for maximum size and clean text. Preserve user text after a recoverable validation failure.
4. Save answers to their individual `InterviewQuestion` records and update question state. Keep a resume point on the parent interview.
5. Build a progress indicator, question counter, answer textarea, save/next control, previous-question control, and “finish interview” action that is only enabled under the planned completion rule.
6. Implement server-side checks that prevent a completed interview from being modified and prevent users from advancing an interview not in `in_progress` state.
7. Add a protected review-before-submit screen showing whether each question has an answer. It must not expose another user’s content.
8. Test fresh interviews, answer editing, refresh/resume, browser back navigation, skipped answers, completed-state protection, and attempts to alter IDs/order values.

### Files and folders created or modified

- Create: `validators/answerValidator.js`
- Create: `views/interviews/question.ejs`, `views/interviews/review.ejs`
- Modify: `controllers/interviewController.js`, `routes/interviewRoutes.js`, `models/Interview.js`, `models/InterviewQuestion.js`, `controllers/dashboardController.js`, `views/dashboard/index.ejs`, `public/css/style.css`, `public/js/main.js`

### Completed functionality

Users can complete a complete typed mock interview one question at a time, safely save their work, move backward to improve answers, and resume before final evaluation.

### Dependencies and completion gate

Requires Phase 5. Ensure saved answers remain after server restart, progress accurately reflects stored data, no completed interview can be changed, and only the owner can access every interview route before Phase 7.

---

## Phase 7 — Secure audio recording, upload, and Whisper transcription

### Objective

Add voice answering as a reliable alternative to typed input, using browser audio recording and server-side Whisper transcription without exposing credentials.

### Tasks

1. Confirm Whisper provider file-size, duration, MIME-type, and supported-format rules. Set conservative environment-configured limits below the provider maximum.
2. Add a temporary upload directory that is ignored by Git and not publicly served. Configure Multer with strict file-size limits, accepted audio MIME types, safe generated filenames, and a single expected field name.
3. Add audio upload middleware and a transcription service. The service must send the temporary file to the configured Whisper endpoint, return cleaned transcript text, and delete local temporary audio regardless of success or failure.
4. Extend answer data with transcription source/state and optional transcript metadata needed for safe retry messages. Do not store raw audio long-term unless a user-facing retention policy and secure storage are separately implemented.
5. Add a record/stop/re-record interface using the browser MediaRecorder API. Explain microphone permission and provide a visible typed-answer fallback for unsupported browsers or denied permission.
6. Submit recorded audio to a protected transcription endpoint, show a clear pending/error/success state, place the returned transcript in the answer editor, and let the user correct it before saving the final answer.
7. Validate that the uploaded question belongs to the user’s editable active interview and reject audio for another question or a completed interview.
8. Handle no microphone, permission denied, empty recording, unsupported browser, oversized file, invalid type, Whisper failure, and network interruption without losing an already typed answer.
9. Test the complete flow with a real microphone, an intentionally rejected file, a provider failure, and a browser without recording support.

### Files and folders created or modified

- Create: `config/upload.js`
- Create: `services/transcriptionService.js`
- Create: `middleware/uploadAudio.js`
- Create: `public/js/audioRecorder.js`
- Modify: `controllers/interviewController.js`, `routes/interviewRoutes.js`, `models/InterviewQuestion.js`, `app.js`, `.env.example`, `config/env.js`, `.gitignore`, `views/interviews/question.ejs`, `public/css/style.css`, `public/js/main.js`
- Runtime-created but never committed: `uploads/temporary-audio/`

### Completed functionality

Users can record a spoken answer, receive a Whisper transcript, correct it if needed, and save it through the same persistent answer workflow as typed responses.

### Dependencies and completion gate

Requires Phase 6 and a working Whisper API configuration. Before Phase 8, confirm temporary audio is always removed, endpoints reject unauthorized/cross-user uploads, the transcript can be edited, and typed answering continues to work without microphone access.

---

## Phase 8 — AI evaluation and feedback generation

### Objective

Evaluate each submitted answer with the LLM and save clear, useful, structured feedback without making the interview flow fragile when AI is unavailable.

### Tasks

1. Finalize the evaluation rubric: relevance, technical correctness, clarity, completeness, communication, an overall score range, strengths, improvements, and a suggested improved answer direction. Keep scoring language consistent across all views.
2. Extend `InterviewQuestion` with an evaluation object that stores normalized scores, feedback text, evaluation status, provider/model metadata safe for internal diagnostics, and evaluation timestamp.
3. Create an evaluation service that sends only the interview context necessary for assessment: role, difficulty, question, expected skills, and the user’s final answer. Explicitly request strict JSON that follows the rubric.
4. Validate and normalize the LLM result before saving it. Reject impossible score values, overlong fields, missing required feedback, or non-JSON results; use a controlled retry/error state rather than corrupting the question record.
5. Choose the trigger behavior: evaluate after the user submits the final review screen, not after every keystroke or speech transcript. Create a protected processing route that only evaluates answers for the active owner’s interview.
6. Prevent accidental duplicate evaluations through question evaluation state and server-side checks. Retrying a failed evaluation must be explicit and safe.
7. Build a progress/status page while the interview is being evaluated. It should distinguish completed, retryable-failed, and unrecoverable states without exposing provider errors to users.
8. Test strong, weak, short, empty/invalid, and off-topic answers; malformed LLM output; provider timeout; retry behavior; and protection against a user triggering evaluation of another user’s answers.

### Files and folders created or modified

- Create: `services/answerEvaluationService.js`, `validators/evaluationValidator.js`
- Create: `views/interviews/evaluating.ejs`, `views/interviews/evaluation-error.ejs`
- Modify: `controllers/interviewController.js`, `routes/interviewRoutes.js`, `models/Interview.js`, `models/InterviewQuestion.js`, `services/aiClient.js`, `config/env.js`, `.env.example`, `views/interviews/review.ejs`, `public/css/style.css`, `public/js/main.js`

### Completed functionality

The system can turn a finished interview into normalized, stored per-question evaluations. AI errors produce a controlled retry experience rather than losing interview answers.

### Dependencies and completion gate

Requires Phase 6; Phase 7 is optional for typed-only use but required for voice-answer evaluation. Before Phase 9, verify evaluation is performed against saved final answers, cannot be duplicated unintentionally, bad AI responses are rejected, and evaluation failure does not discard user work.

---

## Phase 9 — Results, feedback report, and interview completion

### Objective

Convert saved per-question evaluation into a complete results experience that users can understand and revisit.

### Tasks

1. Define the aggregate scoring calculation from validated per-question scores. Keep the calculation deterministic in application code rather than asking the LLM to calculate totals.
2. Calculate and save interview-level results: overall score, category averages, strengths summary, priority improvements, completion timestamp, and `completed` status only after all required question evaluations are valid.
3. Build a results controller and protected result page that shows the overall result, category breakdown, each question, the submitted final answer, detailed feedback, and improvement guidance.
4. Build a compact dashboard summary linking to completed reports and visibly distinguish unfinished, evaluating, failed, and completed interviews.
5. Add carefully scoped re-evaluation controls only if the data model supports it cleanly: users may re-evaluate a changed answer only while an interview is not marked complete, or create a new interview for fresh practice. Do not silently overwrite completed feedback.
6. Make result pages readable on small screens and usable with keyboard navigation. Use visual score labels in addition to color so the feedback does not rely on color alone.
7. Test completion with every question evaluated, incomplete evaluation, all score bounds, aggregate math, result refresh, dashboard links, and cross-user result URL attempts.

### Files and folders created or modified

- Create: `services/resultService.js`
- Create: `controllers/resultController.js`, `routes/resultRoutes.js`
- Create: `views/results/show.ejs`
- Modify: `controllers/interviewController.js`, `controllers/dashboardController.js`, `routes/interviewRoutes.js`, `app.js`, `models/Interview.js`, `models/InterviewQuestion.js`, `views/dashboard/index.ejs`, `views/partials/header.ejs`, `public/css/style.css`, `public/js/main.js`

### Completed functionality

Users receive a complete, persistent feedback report after an interview and can return to it from their dashboard. The app’s principal end-to-end path is now functional for typed and spoken answers.

### Dependencies and completion gate

Requires Phase 8. Before Phase 10, manually complete an entire interview through both typed and audio paths, verify all stored report data belongs to the correct user, and confirm calculated totals match individual feedback.

---

## Phase 10 — Interview history management and user experience refinement

### Objective

Make completed and unfinished interviews easy to find, resume, and manage without compromising data ownership or simplicity.

### Tasks

1. Add dashboard filtering and pagination for interview status, role, and date in a way that works without client-side frameworks.
2. Add a protected interview details page for unfinished sessions, letting a user resume from the correct question or return to review.
3. Add a deliberate delete action for a user’s own interviews, with a confirmation page or form confirmation, correct HTTP method override, and cascading deletion of that interview’s questions.
4. Decide and implement one consistent policy for failed interviews: retry the failed AI operation when possible, or delete and start again. Explain the status and next action clearly.
5. Add a small help/about page that explains typed answers, microphone use, transcription correction, how AI feedback is generated, and basic privacy expectations.
6. Polish empty states, loading states, long-answer display, form focus states, button labels, confirmation messages, and responsive results cards.
7. Test pagination/filter combinations, delete confirmation/cancel behavior, cascade cleanup, resuming from every question position, and all empty/error states.

### Files and folders created or modified

- Create: `controllers/helpController.js`, `routes/helpRoutes.js`
- Create: `views/interviews/details.ejs`, `views/interviews/delete-confirm.ejs`, `views/help/index.ejs`
- Modify: `controllers/dashboardController.js`, `controllers/interviewController.js`, `routes/dashboardRoutes.js`, `routes/interviewRoutes.js`, `app.js`, `models/Interview.js`, `models/InterviewQuestion.js`, `views/dashboard/index.ejs`, `views/partials/header.ejs`, `public/css/style.css`, `public/js/main.js`

### Completed functionality

The product supports practical repeat use: users can manage their own interview history, resume valid sessions, understand status messages, and delete records they no longer want.

### Dependencies and completion gate

Requires Phase 9. Confirm deletion removes only the owner’s selected interview and related questions, filtering does not leak data, and every status leads to a meaningful action before Phase 11.

---

## Phase 11 — Security, reliability, and production configuration

### Objective

Harden the application for safe real-world deployment while retaining the agreed simple stack.

### Tasks

1. Review every route for authentication, ownership, HTTP method, input validation, and safe error responses. Apply the existing middleware consistently rather than adding parallel checks.
2. Set production-safe session settings: a strong secret, `httpOnly`, appropriate `sameSite`, secure cookies behind HTTPS, session expiry, and Mongo-backed session storage.
3. Add a lightweight custom request-throttling middleware for sensitive routes and transcription/evaluation endpoints if no dedicated rate-limit package is approved. Keep its storage and limitations documented; use deployment-level rate limiting where available.
4. Verify user-generated content is escaped by EJS defaults. Do not render interview text, AI output, or flash messages as raw HTML.
5. Enforce upload limits at middleware and service levels; verify temporary files are removed on errors and server restarts. Add a safe startup cleanup routine limited to the temporary upload directory.
6. Configure request body limits, safe proxy/trust settings only when deployment requires them, centralized error logging with redacted secrets, and production/development error display behavior.
7. Review API requests for timeout/abort handling, retry policy, API-key confidentiality, and meaningful user-safe failure messages. Ensure raw provider responses and credentials are never shown in a view or flash message.
8. Create a deployment readiness checklist covering environment variables, MongoDB access controls, HTTPS, allowed origins/host configuration, backups, logging, and API usage/cost limits.
9. Re-test all primary flows with missing environment variables, expired/invalid sessions, provider outage, oversize audio, unexpected server errors, and production environment settings.

### Files and folders created or modified

- Create: `middleware/rateLimit.js`, `middleware/requestSafety.js`, `services/uploadCleanupService.js`
- Create: `docs/deployment-checklist.md`
- Modify: `app.js`, `config/env.js`, `config/database.js`, `config/upload.js`, `middleware/errorHandler.js`, `middleware/auth.js`, `middleware/ownership.js`, `middleware/uploadAudio.js`, `services/aiClient.js`, `services/transcriptionService.js`, `services/answerEvaluationService.js`, `.env.example`, `.gitignore`, `package.json`

### Completed functionality

The application has deliberate protections for sessions, private records, AI credentials, uploads, malformed input, outages, and operational configuration. It is prepared for a controlled production deployment.

### Dependencies and completion gate

Requires Phases 1–10. Before Phase 12, complete the deployment checklist for the target environment and verify each protection without breaking normal user flows.

---

## Phase 12 — Final quality assurance, README, and release readiness

### Objective

Perform final end-to-end verification, remove inconsistencies, and provide clear beginner-friendly documentation so the project can be installed and run by another person.

### Tasks

1. Audit all dependencies against `package.json`; remove unused packages and make sure every remaining package has a real purpose. Run a production dependency audit and resolve issues that can be fixed without breaking the project.
2. Review all controllers, routes, models, services, middleware, views, browser scripts, and styles for duplicate logic, unused files, unused variables, broken imports, inconsistent names, and accidental comments. Refactor only where it improves clarity without changing behavior.
3. Manually test the complete acceptance journey: registration, login, dashboard, interview setup, question generation, typed answers, audio transcription, transcript editing, review, evaluation, results, resume, filtering, deletion, logout, and unauthorized access attempts.
4. Test expected failure journeys: validation failures, duplicate registration, invalid login, database outage, LLM outage, Whisper outage, malformed AI response, microphone denial, upload rejection, missing route, and expired session.
5. Verify visual quality in current desktop and mobile browser sizes: navigation, forms, error messages, progress, result report, keyboard focus, readable contrast, and no content overflow.
6. Create the complete `README.md` in simple language. Include the project title, description, features, technologies, languages, frameworks, database, dependency list with purpose, folder structure, complete file structure, plain-language explanation of every folder and file, installation steps, environment variables, setup, run instructions, workflow, scripts, assumptions, privacy/API notes, and troubleshooting.
7. Ensure `.env.example` exactly matches the variables documented in the README and contains no real values. Confirm `.gitignore` excludes secrets, dependencies, temporary audio, logs, and generated local artifacts.
8. Create the final release checklist: install from a clean checkout, configure `.env`, start MongoDB, run development and production commands, exercise the health check, and complete one full interview.

### Files and folders created or modified

- Create: `README.md`, `docs/release-checklist.md`
- Modify as required after the audit: `package.json`, `package-lock.json`, `.env.example`, `.gitignore`, `app.js`, every active file under `config/`, `controllers/`, `middleware/`, `models/`, `routes/`, `services/`, `validators/`, `views/`, and `public/`
- Remove only files confirmed unused by the final audit.

### Completed functionality

The application is fully documented, verified from a clean setup, secure within its defined scope, and ready to run or deploy. A beginner can understand the codebase and operate it by following the README.

### Dependencies and final completion gate

Requires all previous phases. The project is complete only when it installs cleanly, has no missing environment-variable documentation, passes the full manual acceptance and failure-path checklist, and delivers the finished typed-and-voice AI interview workflow with persistent feedback reports.

---

## Phase execution order

Implement phases strictly in this order:

1. Project foundation and runnable Express application
2. Shared interface, navigation, and database connection
3. User accounts and access control
4. Core interview data models and dashboard
5. Interview setup and question-generation workflow
6. Typed-answer interview experience and progress persistence
7. Secure audio recording, upload, and Whisper transcription
8. AI evaluation and feedback generation
9. Results, feedback report, and interview completion
10. Interview history management and user experience refinement
11. Security, reliability, and production configuration
12. Final quality assurance, README, and release readiness

Do not begin a later phase until the prior phase’s completion gate has been checked. Do not merge phases unless explicitly requested.
