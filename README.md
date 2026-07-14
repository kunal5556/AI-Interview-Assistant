# AI Interview Assistant

An intelligent, full-stack web application designed to help job candidates practice professional technical and behavioral interviews. The assistant asks dynamic questions, captures spoken voice answers using microphone recording, transcribes speech to text with high accuracy, evaluates answers using AI models, and generates detailed analytical reports.

---

## Features

- **Interactive Voice Recording**: Record answers directly from your browser with high-clarity microphone processing (Echo Cancellation, Noise Suppression, and Automatic Gain Control).
- **Speech-to-Text Transcription**: Automatically converts uploaded audio recordings into precise text transcripts using Whisper API models (`temperature: 0` deterministic decoding).
- **Dynamic AI Question Generation**: Generates customized, follow-up interview questions tailored to the candidate's professional background and ongoing conversation history.
- **AI Answer Evaluation**: Analyzes candidate answers for technical accuracy, clarity, and depth, providing constructive feedback and a score (0–100) after each question.
- **Python Speech & Text Analytics Engine**: Integrates a dedicated Python module (`child_process`) that computes vocabulary metrics (total words, unique words, and average word length).
- **Comprehensive Evaluation Report**: Summarizes the entire session with an overall score badge, Python metrics, and detailed question-by-question breakdowns.
- **Resilient Storage Architecture**: Supports persistent MongoDB storage while featuring an automatic in-memory fallback so the application runs smoothly even if a local database is offline.
- **Multi-LLM & Multi-Provider Support**: Compatible with OpenAI (`gpt-4o-mini`), xAI Grok (`grok-2-latest`), and Groq (`llama-3.3-70b-versatile`) endpoints out of the box.

---

## Technologies Used

- **Frontend**: HTML5, EJS (Embedded JavaScript Templates), Bootstrap 5, Font Awesome Icons, Vanilla CSS (`styles.css`), Web Audio `MediaRecorder` API.
- **Backend Core**: Node.js, Express.js, Express Session (`express-session`), Multer (Multipart audio uploads).
- **Database & Validation**: MongoDB, Mongoose ODM, Joi Schema Validation.
- **Python Processing**: Python 3 standard library (`json`, `re`, `collections.Counter`) integrated via Node.js `child_process.spawn`.
- **AI / ML APIs**: OpenAI Whisper (`v1/audio/transcriptions`), OpenAI Chat Completions (`v1/chat/completions`).

---

## Project Folder & File Directory

```text
AI-Interview-Assistant/
├── app.js                         # Main Express server entry point & middleware configuration
├── package.json                   # Project dependencies, metadata, and npm scripts
├── .env.example                   # Template documenting required environment variables
├── README.md                      # Project documentation
├── controllers/
│   ├── homeController.js          # Controller logic for rendering the welcome homepage
│   └── interviewController.js     # Core controller orchestrating sessions, audio uploads, AI evaluation, and report rendering
├── models/
│   ├── interviewModel.js          # Mongoose database schemas (Interview, Question, Evaluation)
│   └── validationSchemas.js       # Joi validation schemas for verifying interview data integrity
├── python_modules/
│   └── metrics.py                 # Custom Python module calculating speech and vocabulary analytics
├── public/
│   ├── css/
│   │   └── styles.css             # Custom styling rules for the UI
│   └── js/
│       └── interview.js           # Client-side script managing microphone recording and AJAX uploads
├── routes/
│   ├── indexRoutes.js             # Express router definitions for the homepage (/)
│   └── interviewRoutes.js         # Express router definitions for interview workflows (/interview)
├── utils/
│   ├── llmHelper.js               # Helper interacting with LLM Chat Completion APIs for dynamic questions & evaluations
│   ├── pythonRunner.js            # Node.js helper executing python_modules/metrics.py via child_process
│   └── whisperHelper.js           # Helper interacting with Whisper API endpoints for audio transcription
└── views/
    ├── index.ejs                  # Homepage EJS view template
    ├── interview.ejs              # Interactive practice interview EJS view template
    ├── result.ejs                 # Comprehensive evaluation report EJS view template
    └── partials/
        ├── header.ejs             # Reusable EJS header partial with Bootstrap and navbar
        └── footer.ejs             # Reusable EJS footer partial
```

### File-by-File Explanation

1. **`app.js`**: Initializes the Node.js/Express server, sets up EJS templates, configures session tracking (`express-session`), registers application routes, and connects to MongoDB (with automatic memory storage fallback).
2. **`package.json`**: Tracks required npm packages (`express`, `mongoose`, `multer`, `dotenv`, etc.) and command scripts (`npm start`, `npm run dev`).
3. **`.env.example`**: Provides beginner-friendly reference keys for configuring port numbers, database URLs, and API keys.
4. **`models/interviewModel.js`**: Defines the structure of candidate interviews stored in MongoDB, including candidate names, questions asked, answers, AI feedback, and final scores.
5. **`models/validationSchemas.js`**: Uses Joi to validate incoming candidate and question data to ensure correct types and structure.
6. **`controllers/homeController.js`**: Renders the landing page when a user visits the root path (`/`).
7. **`controllers/interviewController.js`**: Handles session initialization, audio upload processing, speech transcription, LLM feedback scoring, question progression, and final report compilation.
8. **`routes/indexRoutes.js`**: Connects URL requests at `/` to `homeController`.
9. **`routes/interviewRoutes.js`**: Connects URL requests at `/interview`, `/interview/audio`, `/interview/result`, and `/interview/reset` to `interviewController`.
10. **`utils/llmHelper.js`**: Formulates prompts and communicates with OpenAI-compatible LLM endpoints to generate professional questions and JSON evaluations.
11. **`utils/whisperHelper.js`**: Prepares uploaded audio buffers (`FormData`/`Blob`) and sends them to Whisper API endpoints for speech-to-text conversion.
12. **`utils/pythonRunner.js`**: Spawns the custom Python script (`metrics.py`), passes candidate text via stdin, and parses the returned JSON metrics.
13. **`python_modules/metrics.py`**: A clean Python program that computes word frequencies, unique word counts, and average word lengths from candidate responses.
14. **`public/js/interview.js`**: Controls browser microphone streams, captures audio blobs, submits multipart form requests to the server, and updates the UI dynamically.
15. **`public/css/styles.css`**: Provides custom visual tokens and styling adjustments.
16. **`views/*.ejs`**: Presentation templates that render responsive HTML layouts for the homepage, interview screen, and evaluation report.

---

## Step-by-Step Installation Instructions

### 1. Prerequisites
Ensure you have the following installed on your computer:
- **Node.js** (v18 or higher): [Download Node.js](https://nodejs.org/)
- **Python** (v3.8 or higher): [Download Python](https://www.python.org/)
- *(Optional)* **MongoDB**: [Download MongoDB Community Server](https://www.mongodb.com/try/download/community) (If MongoDB is not installed or running, the application will automatically use its built-in in-memory fallback storage).

### 2. Clone the Repository
Open a terminal and clone the project:
```bash
git clone https://github.com/kunal5556/AI-Interview-Assistant.git
cd AI-Interview-Assistant
```

### 3. Install Node.js Dependencies
Install all required packages using npm:
```bash
npm install
```

### 4. Configure Environment Variables
Create a file named `.env` in the root folder (or copy `.env.example`):
```bash
cp .env.example .env
```

Open `.env` in a text editor and set your values:
```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/ai_interview_assistant
SESSION_SECRET=ai_interview_assistant_secret

# AI Provider API Key (Supports OpenAI, xAI Grok, or Groq)
OPENAI_API_KEY=your_openai_api_key_here
LLM_MODEL=gpt-4o-mini
```

*(Tip: You can also configure `GROK_API_KEY` for xAI Grok or `GROQ_API_KEY` for Groq).*

---

## How to Run the Application

### Development Mode (with automatic reload on file changes)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

Once the server starts, open your web browser and visit:
- **Homepage**: [http://localhost:3000](http://localhost:3000)
- **Practice Interview Screen**: [http://localhost:3000/interview](http://localhost:3000/interview)
- **Evaluation Report**: [http://localhost:3000/interview/result](http://localhost:3000/interview/result)

---

## Usage Walkthrough

1. **Start**: Click **Start Interview** on the homepage to open the Practice Interview screen.
2. **Record**: Read the AI-generated interview question and click **Record Answer**. Speak your answer clearly into your microphone, then click **Stop Recording**.
3. **Review & Evaluate**: The app automatically uploads and transcribes your audio, evaluates your answer, displays constructive AI feedback with a score, and prepares the next question.
4. **Finish & Report**: Click **Finish & View Results** at any time to inspect your complete report, including question breakdowns, scores, and Python speech analytics.