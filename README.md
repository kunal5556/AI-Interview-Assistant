# AI Interview Assistant

A web app for practicing job interviews out loud. You pick a role, an AI interviewer asks one question at a time, and you answer with your microphone (or by typing). Each answer is transcribed, scored out of 100 and given written feedback. When the interview ends you get a report that also includes a word-level analysis of your answers, produced by a small Python script.

The project is a server-rendered Node.js app (Express + EJS) that follows the MVC pattern and stores everything in MongoDB.

**Live demo:** <https://ai-interview-assistant-vvdl.onrender.com> (free hosting, so the first request after a quiet period can take about a minute)

## Features

- **Interview setup** – name, job role (free text with suggestions), experience level (Entry / Mid / Senior) and number of questions (3, 5 or 7). The form is validated in the browser and again on the server with Joi.
- **AI-generated questions** – every question is generated from the role, the level and the questions and answers so far, so follow-ups build on what you said.
- **Voice answers** – the browser records audio with the MediaRecorder API (with a timer, a discard option and an automatic stop at 5 minutes). The server sends the recording to a Whisper speech-to-text model.
- **Typed answers** – you can switch to typing at any time. Typing is selected automatically when the browser cannot record audio.
- **Instant feedback** – after each answer you see your answer, a 0–100 score and two to four sentences of feedback, plus the running average.
- **Interview report** – overall score, a breakdown of every question with your answer and the feedback, and a Python-generated analysis: total words, words per answer, unique words, filler words ("basically", "you know", …) and your most repeated words. The report can be printed or saved as PDF from the browser.
- **History** – a list of your interviews with status, progress and score. In-progress interviews can be continued, and any interview can be deleted.
- **Persistent storage** – interviews and sessions are stored in MongoDB, so nothing is lost when the server restarts.
- **Rate limiting** – each IP address can start at most 10 interviews and submit at most 40 answers every 15 minutes, so one visitor can't use up the AI quota.

## Tech stack

| Layer | Technology |
| --- | --- |
| Server | Node.js (20.19+), Express 5 |
| Views | EJS templates, Bootstrap 5 (CSS only), Font Awesome, custom CSS |
| Browser scripts | Plain JavaScript (`fetch`, `FormData`, `MediaRecorder`) |
| Database | MongoDB with Mongoose |
| Sessions | `express-session` with `connect-mongo` (sessions stored in MongoDB) |
| Validation | Joi (form input), Mongoose schema rules (stored data) |
| File uploads | Multer (in-memory, audio only, 10 MB limit) |
| Rate limiting | `express-rate-limit` on the two routes that call the AI |
| AI | Any OpenAI-compatible API. Defaults to Groq: `openai/gpt-oss-120b` for questions and feedback, `whisper-large-v3-turbo` for transcription |
| Answer analysis | Python 3 standard library (`json`, `re`, `collections`), run from Node with `child_process.spawn` |
| Tests | Node's built-in test runner (`node --test`) |

## How it works

```
Browser                      Express server                         External
───────                      ──────────────                         ────────
Setup form  ── POST /interviews ──▶ validate (Joi)
                                    generate first question ──────▶ AI chat API
                                    save Interview ───────────────▶ MongoDB
            ◀── redirect to /interviews/:id

Record / type ─ POST /interviews/:id/answers (multipart) ─▶
                                    transcribe audio ─────────────▶ AI Whisper API
                                    evaluate answer (JSON mode) ──▶ AI chat API
                                    generate next question ───────▶ AI chat API
                                    save answer, score, feedback ─▶ MongoDB
            ◀── JSON { answer, score, feedback, nextQuestion, ... }

Report      ── GET /interviews/:id/result ──▶
                                    run python/answer_metrics.py (stdin → stdout JSON)
            ◀── rendered report page
```

All AI calls happen on the server, so the API key never reaches the browser. An answer is saved only after the transcription, the evaluation and the next question have all succeeded. If any AI call fails, nothing is saved and the page shows the error, so you can simply try again.

### Who can see an interview

There are no user accounts. When you start an interview, its ID is added to your session, which lives in MongoDB and is identified by a cookie in your browser for 30 days. The history page only lists the interviews in your session, and every `/interviews/:id` route checks that the ID belongs to your session before loading it (otherwise it returns 404). A different browser or device cannot open your interviews, and clearing your cookies hides them.

## Project structure

```
AI-Interview-Assistant/
├── app.js                         Starts the app: checks settings, connects to MongoDB, sets up middleware and routes
├── config.js                      Reads all settings from .env in one place
├── routes/
│   └── interviewRoutes.js         Every URL of the app and the middleware/controller that handles it
├── controllers/
│   └── interviewController.js     Request handlers: setup page, create, answer, finish, report, history, delete
├── models/
│   └── interviewModel.js          Interview schema plus helper methods (current question, average score)
├── validators/
│   └── interviewValidator.js      Joi rules for the setup form and typed answers
├── middleware/
│   ├── loadInterview.js           Finds the interview from :id and checks it belongs to this session
│   ├── audioUpload.js             Multer setup for audio uploads (type and size checks)
│   ├── rateLimiters.js            Per-IP limits for starting interviews and submitting answers
│   └── errorHandlers.js           404 handler and the central error handler (HTML or JSON)
├── services/
│   ├── aiService.js               Talks to the AI API: generate question, evaluate answer, transcribe audio
│   └── metricsService.js          Runs the Python script and returns its JSON output
├── python/
│   └── answer_metrics.py          Word counts, filler words and repeated words for the report
├── utils/
│   ├── createError.js             Creates an Error with an HTTP status code
│   └── viewHelpers.js             Score colour level, score summary text and date formatting for views
├── views/
│   ├── partials/header.ejs        <head>, navigation bar and opening <main>
│   ├── partials/footer.ejs        Footer and the shared script
│   ├── home.ejs                   Landing page with the setup form
│   ├── interview.ejs              Question screen with the record / type / feedback states
│   ├── result.ejs                 Interview report
│   ├── history.ejs                List of your interviews
│   └── error.ejs                  404 and error page
├── public/
│   ├── css/styles.css             All custom styles
│   ├── js/main.js                 Confirm dialogs, loading buttons and print (used on every page)
│   ├── js/interview.js            Recording, uploading answers and updating the interview screen
│   └── favicon.svg
├── tests/                         Unit tests for the model, validator, AI response parsing and Python script
├── .env.example                   Template for your .env file
└── package.json
```

### Data model

One collection, `interviews`, holds each interview with its questions embedded:

| Field | Type | Notes |
| --- | --- | --- |
| `candidateName` | String | 2–60 characters |
| `jobRole` | String | 2–80 characters |
| `experienceLevel` | String | `Entry level`, `Mid level` or `Senior` |
| `totalQuestions` | Number | 3, 5 or 7 |
| `questions` | Array | `{ question, answer, answerType: "voice" \| "text", score, feedback }` |
| `overallScore` | Number | Rounded average of answered questions, `null` until the first answer |
| `status` | String | `in-progress` or `completed` |
| `createdAt`, `updatedAt` | Date | Added by Mongoose timestamps |

The last question in `questions` without an answer is the current question. `connect-mongo` creates a second collection, `sessions`, for login-free sessions.

### Routes

| Method | Path | What it does | Response |
| --- | --- | --- | --- |
| GET | `/` | Landing page with the setup form | HTML |
| POST | `/interviews` | Validates the form, generates question 1, saves the interview | Redirect to `/interviews/:id` (form with errors on failure) |
| GET | `/interviews` | History of this session's interviews | HTML |
| GET | `/interviews/:id` | Current question (redirects to the report if finished) | HTML |
| POST | `/interviews/:id/answers` | Accepts an `audio` file **or** an `answer` text field (multipart). Evaluates it and prepares the next question | JSON |
| POST | `/interviews/:id/finish` | Ends the interview early and keeps only answered questions | Redirect to report |
| GET | `/interviews/:id/result` | Report with scores, feedback and Python analysis | HTML |
| POST | `/interviews/:id/delete` | Deletes the interview | Redirect to `/interviews` |

Example success response from `POST /interviews/:id/answers`:

```json
{
  "answer": "I would use a token bucket per API key and keep the counters in Redis...",
  "score": 81,
  "scoreLevel": "good",
  "feedback": "You explained the main idea clearly. Add a concrete example...",
  "overallScore": 76,
  "nextQuestion": "How would you test that rate limiter?",
  "questionNumber": 3
}
```

`nextQuestion` is `null` after the last question. Errors come back as `{ "message": "..." }` with a matching status code: 400 (invalid input or upload), 404 (not your interview), 409 (interview already finished), 422 (recording had no clear speech), 429 (rate limit reached, see below) or 502 (the AI service failed).

### Rate limits

| Route | Limit per IP address | Why |
| --- | --- | --- |
| `POST /interviews` | 10 every 15 minutes | Each new interview makes one AI call |
| `POST /interviews/:id/answers` | 40 every 15 minutes | Each answer makes up to three AI calls (transcribe, evaluate, next question) |

When a limit is reached, the app shows a "Too many requests" page (or a JSON message on the interview screen) and sends a `Retry-After` header. The counters are kept in the server's memory, so they reset when the server restarts. To change the limits, edit the numbers in `middleware/rateLimiters.js`.

## Getting started

### Prerequisites

- **Node.js 20.19 or newer** (22 LTS recommended)
- **Python 3.8 or newer**, available as `python` on Windows or `python3` on macOS/Linux
- **MongoDB**, either a local MongoDB Community Server or a free MongoDB Atlas cluster
- **An AI API key**. A free [Groq](https://console.groq.com/keys) key covers both chat and transcription

### 1. Install

```bash
git clone https://github.com/kunal5556/AI-Interview-Assistant.git
cd AI-Interview-Assistant
npm install
```

No Python packages are needed. The script only uses the standard library.

### 2. Configure environment variables

Copy the template and fill it in:

```bash
cp .env.example .env
```

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `SESSION_SECRET` | Yes | – | Signs the session cookie. Use a long random string |
| `AI_API_KEY` | For interviews | – | API key for the AI provider. Without it the app still starts, but new interviews and answers are disabled |
| `MONGODB_URI` | No | `mongodb://127.0.0.1:27017/ai_interview_assistant` | MongoDB connection string |
| `PORT` | No | `3000` | Port the server listens on |
| `AI_BASE_URL` | No | `https://api.groq.com/openai/v1` | Base URL of any OpenAI-compatible API |
| `AI_CHAT_MODEL` | No | `openai/gpt-oss-120b` | Model for questions and feedback |
| `AI_TRANSCRIPTION_MODEL` | No | `whisper-large-v3-turbo` | Speech-to-text model |
| `PYTHON_COMMAND` | No | `python` (Windows) / `python3` (others) | Command used to run the analysis script |
| `NODE_ENV` | No | – | Set to `production` when deployed behind HTTPS (enables secure cookies) |

To generate a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Using OpenAI instead of Groq:** set `AI_BASE_URL=https://api.openai.com/v1`, `AI_CHAT_MODEL` to one of the chat models your OpenAI account can use, and `AI_TRANSCRIPTION_MODEL=whisper-1`. The provider must support both `/chat/completions` with `response_format: json_object` and `/audio/transcriptions`. Google Gemini's OpenAI-compatible API does not provide `/audio/transcriptions`, so it can't be used without changing `services/aiService.js`.

### 3. Start MongoDB

- **Local:** start the MongoDB service, and the default `MONGODB_URI` works as is.
- **Atlas:** create a free cluster, add a database user, allow your IP under *Network Access*, and paste the connection string into `MONGODB_URI`.

The database and collections are created automatically on first use.

### 4. Run

```bash
npm run dev
```

This uses `node --watch` and restarts when a `.js` file changes. For a normal start, use:

```bash
npm start
```

Then open <http://localhost:3000>.

If `SESSION_SECRET` is missing or MongoDB cannot be reached, the server stops with a message that names the problem. If only `AI_API_KEY` is missing, the server starts with a warning: the home page shows a notice and disables **Start interview**, while history and existing reports keep working.

### 5. Run the tests

```bash
npm test
```

The tests cover the interview model methods, the Joi validators, AI response parsing, the missing-key check and the Python analysis script. They do not need MongoDB or an API key, but they do need Python.

## Using the app

1. Fill in the setup form on the home page and press **Start interview**.
2. Press **Start recording**, answer, then **Stop and submit**. Use **Discard** to start over, or **Type your answer instead** to write it.
3. Read the score and feedback, then go to the **Next question**.
4. After the last question, open **View your report**. You can also press **End interview** at any point to get a report of the questions answered so far.
5. Find past interviews under **History**.

## Deployment

The live version runs on free tiers only:

| Part | Service | Settings |
| --- | --- | --- |
| Web app (frontend and backend together) | Render web service, Free instance, Singapore | Build: `npm ci && python3 --version`, Start: `npm start` |
| Database | MongoDB Atlas M0 (free) cluster, AWS Singapore | Database `ai_interview_assistant`, one database user with read/write access |
| AI | Groq (optional until you add a key) | – |

Render also sets up Python 3 for Node services (the build log shows `Python 3.14.10`), so the analysis script works without extra setup. The `python3 --version` in the build command prints that version as a quick check.

Environment variables set on Render:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` (secure cookies behind Render's HTTPS proxy) |
| `SESSION_SECRET` | Random value created with Render's **Generate** button |
| `MONGODB_URI` | Atlas connection string ending in `/ai_interview_assistant?retryWrites=true&w=majority` |
| `TZ` | `Asia/Kolkata`, so dates on reports show Indian time |
| `AI_API_KEY` | Not set yet. Add it to enable interviews |

Atlas allows connections from `0.0.0.0/0` because Render's free instances do not have fixed IP addresses. Access is protected by the database user's password.

### Updating the deployment

- **Turn on interviews:** in the Render dashboard open the service, go to **Environment**, add `AI_API_KEY`, and save. Render restarts the service with the new value.
- **Deploy new code:** the service is connected to the public GitHub URL, so pushes are not deployed automatically. After pushing, click **Manual Deploy → Deploy latest commit** in Render.
- **Free tier behaviour:** the service sleeps after 15 minutes without traffic and takes roughly a minute to wake up. Rate-limit counters are reset when it restarts.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Missing required setting: SESSION_SECRET` on start | Create `.env` from `.env.example` and set `SESSION_SECRET`. |
| "Interviews can't start yet because no AI API key is set" | Add `AI_API_KEY` to `.env` (or to the hosting platform's environment settings) and restart the server. |
| `Could not connect to MongoDB` | Start MongoDB, or check the Atlas connection string, password and IP access list. |
| "The AI service returned an error: Invalid API Key" | Check `AI_API_KEY` and that `AI_BASE_URL` belongs to the same provider. |
| "...model ... does not exist" or a rate-limit message | Change `AI_CHAT_MODEL` / `AI_TRANSCRIPTION_MODEL` to models your account can use, or wait for the limit to reset. |
| Recording button says microphone access was blocked | Allow the microphone for the site in your browser settings. Browsers only allow recording on `https://` pages or `localhost`. Opening the app via a LAN IP over plain HTTP switches it to typed answers. |
| "We couldn't make out an answer in that recording" | The transcript was shorter than three words. Speak closer to the microphone and record again. |
| Report says the answer analysis could not run | Python is not installed or not on the PATH. Install Python 3, or set `PYTHON_COMMAND` to its full path. |
| "Too many requests" | You hit a rate limit. Wait about 15 minutes, or raise the limits in `middleware/rateLimiters.js` for local testing. |
| History is empty after switching browser | Interviews are tied to the browser session. There are no accounts, so they cannot be moved to another device. |

## Limitations

- There are no user accounts. Interview history is tied to one browser's session cookie for 30 days.
- Interviews need an AI provider: question generation, transcription and scoring all depend on it. Without a key, only history and existing reports are available.
- Scores and feedback come from a language model and should be treated as guidance, not a precise grade.
- Rate limits are per IP address. Many users behind one network (for example a college Wi-Fi) share the same limit, and the provider's own free-tier limits still apply on top.
