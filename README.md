# AI Resume Interview Agent

A complete, production-grade full-stack web application that autonomously conducts hyper-personalized technical mock interviews tailored directly to a candidate's uploaded PDF resume using **Google Gemini AI**, **Node.js**, **Express**, **MongoDB**, **Mongoose**, **React**, and **Tailwind CSS**.

---

## 🎯 System Capabilities

1. **User Authentication & Privacy**: Secure JWT authentication with bcrypt password hashing. All candidate resumes, interview sessions, and diagnostic reports are strictly isolated per user account.
2. **PDF Resume Text Extraction**: Automatic parsing of PDF resumes using `pdf-parse` and Multer in-memory storage (with strict 10MB limits and PDF MIME-type verification).
3. **AI Resume Intelligence**: Structured extraction of candidate projects, programming languages, frameworks, databases, and achievements with zero fabrication.
4. **Adaptive Live AI Interviewer**:
   - Welcome greetings and role orientation.
   - Dynamic question generation that examines specific claims on the candidate's resume (e.g. React hooks, Express middleware, MongoDB index optimization, Redis caching, microservice trade-offs).
   - In-depth follow-up questioning calibrated to the candidate's answer depth.
5. **Speech-to-Text & Text-to-Speech Voice Support**: Optional browser speech recognition and synthesis allowing voice answers and spoken questions.
6. **Granular Answer Diagnostic**: Evaluates technical correctness, relevance, conceptual clarity, completeness, communication, and problem-solving (0–10 scale), articulating correct concepts, omissions, mistakes, actionable tips, and Staff-level ideal answers.
7. **Comprehensive Hiring Committee Report**:
   - Aggregate performance score (0–100).
   - Hiring verdict (*Excellent*, *Strong*, *Good*, *Average*, *Needs Improvement*).
   - Competency breakdown (Technical, Communication, Problem Solving, Resume Defense, Project Explanation, Answer Quality).
   - Demonstrable strengths and recurring weaknesses.
   - Question-by-question post-mortem.
8. **Personalized 7-Day Preparation Roadmap**: Dynamically synthesized study and coding plan targeting the exact deficiencies uncovered during the session.
9. **Dashboard & Recharts Analytics**: Real-time score curves, competency radars, verdict distribution, and recent activity calculated directly from MongoDB.

---

## 🏗️ Architecture & Tech Stack

### Frontend (`client/`)
- **React.js 18** & **Vite 6**
- **Tailwind CSS** (Dark navy / charcoal / violet aesthetic inspired by Linear and Vercel)
- **React Router DOM 6**
- **Axios** with JWT interceptors & auto-refresh redirection
- **Recharts** (Area charts, line charts, vertical bar charts, donut pies)
- **Lucide React** modern icons
- **Framer Motion** animations
- **Canvas-Confetti** for high-score celebrations

### Backend (`server/`)
- **Node.js** & **Express.js** REST API
- **MongoDB** & **Mongoose** (Collections: `User`, `Resume`, `Interview`, `InterviewReport`)
- **Google Gemini API** (`@google/generative-ai` SDK)
- **Multer** & **pdf-parse**
- **bcryptjs** & **jsonwebtoken**

---

## 📂 Project Directory Structure

```
ai-resume-interview-agent/
├── package.json
├── README.md
├── server/
│   ├── config/
│   │   ├── db.js                 # Dual-mode MongoDB Atlas & in-memory connection
│   │   ├── gemini.js             # Official Google Generative AI client
│   │   └── memoryDb.js           # Lightweight in-memory document store
│   ├── controllers/
│   │   ├── authController.js      # Register, Login, Logout, /me
│   │   ├── resumeController.js    # Upload, list, get, re-analyze, delete
│   │   ├── interviewController.js # Start, answer, next-question, end, list, delete
│   │   ├── reportController.js    # Generate & fetch detailed interview report
│   │   └── dashboardController.js # Live stats & Recharts analytics aggregations
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification & req.user binding
│   │   ├── uploadMiddleware.js    # Multer PDF-only validation & 10MB limits
│   │   ├── validationMiddleware.js# Input sanitization & validation
│   │   └── errorMiddleware.js     # Centralized error handler
│   ├── models/
│   │   ├── User.js                # User schema & password hashing
│   │   ├── Resume.js              # Parsed resume data & AI analysis
│   │   ├── Interview.js           # Active session state & question evaluations
│   │   └── InterviewReport.js     # Final report, scores, & 7-day roadmap
│   ├── prompts/
│   │   ├── resumeAnalysisPrompt.js
│   │   ├── questionGenerationPrompt.js
│   │   ├── answerEvaluationPrompt.js
│   │   ├── reportGenerationPrompt.js
│   │   └── roadmapPrompt.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── resumeRoutes.js
│   │   ├── interviewRoutes.js
│   │   ├── reportRoutes.js
│   │   └── dashboardRoutes.js
│   ├── services/
│   │   ├── aiService.js           # Gemini API interface with fallback handling
│   │   ├── pdfService.js          # Raw PDF buffer text extractor
│   │   └── resumeParserService.js # Resume parsing coordinator
│   ├── utils/
│   │   └── helpers.js             # JWT helper
│   ├── uploads/
│   │   └── sample-resume.pdf      # Pre-generated sample PDF resume for testing
│   ├── test-suite.js              # 53-test automated end-to-end test suite
│   ├── generate-sample-resume.js  # Generator for test PDF resumes
│   ├── package.json
│   ├── .env
│   ├── .env.example
│   └── index.js                   # Express server entry point
└── client/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── Navbar.jsx
    │   │   │   ├── Sidebar.jsx
    │   │   │   ├── Loader.jsx
    │   │   │   └── ProtectedRoute.jsx
    │   │   └── interview/
    │   │       └── VoiceInterview.jsx # Speech-to-Text & Text-to-Speech
    │   ├── context/
    │   │   ├── AuthContext.jsx    # Authentication session provider
    │   │   └── ThemeContext.jsx   # Dark/light theme provider
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── ResumeUploadPage.jsx
    │   │   ├── ResumesListPage.jsx
    │   │   ├── InterviewConfigPage.jsx
    │   │   ├── InterviewRoomPage.jsx
    │   │   ├── InterviewReportPage.jsx
    │   │   ├── InterviewHistoryPage.jsx
    │   │   ├── AnalyticsPage.jsx
    │   │   └── NotFoundPage.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   ├── authService.js
    │   │   ├── resumeService.js
    │   │   ├── interviewService.js
    │   │   ├── reportService.js
    │   │   └── dashboardService.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env
    └── .env.example
```

---

## ⚙️ Environment Configuration

### Server Configuration (`server/.env`)
```env
PORT=5000
MONGODB_URI=
JWT_SECRET=super_secure_jwt_secret_ai_interview_agent_2026_xyz
GEMINI_API_KEY=
GEMINI_MODEL=gemini-1.5-flash
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

> **Note on MongoDB**: If `MONGODB_URI` is left blank, the server automatically initializes its embedded in-memory document store so all features work immediately out-of-the-box. To connect to MongoDB Atlas for persistence across server restarts, set `MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/ai_interview_agent`.
>
> **Note on Gemini AI**: Obtain your free API key from [Google AI Studio](https://aistudio.google.com/) and paste it into `GEMINI_API_KEY`. If omitted, the system falls back gracefully to structured heuristic evaluation templates.

### Client Configuration (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 How to Run the Application

### 1. Start the Backend Server
```bash
cd server
npm run dev
```
The backend starts on `http://localhost:5000`. You can test health at `http://localhost:5000/api/health`.

### 2. Start the Frontend Client
In a separate terminal:
```bash
cd client
npm run dev
```
The client starts on `http://localhost:5173`. Open your browser to begin!

### 3. Build for Production
```bash
cd client
npm run build
```

---

## 🧪 Automated End-to-End Testing

To run the complete automated test suite covering all 17 verification categories:
```bash
cd server
node test-suite.js
```

### Verified Test Categories:
- **Health Check**: Server online, DB connectivity.
- **Authentication**: Registration, password hashing, JWT issue, duplicate email rejection.
- **Session Security**: Protected `/auth/me` with Bearer tokens; 401 unauthorized rejection.
- **Resume Pipeline**: PDF buffer upload, text extraction, technology extraction, MongoDB storage.
- **File Security**: Non-PDF rejection, 10MB limits.
- **AI Interview Initialization**: Dynamic first question tailored to resume stack.
- **Answer Submission**: 0–10 score evaluation, correct concepts, missing concepts, ideal answer.
- **Adaptive Progression**: Next question generation based on candidate performance.
- **Interview Conclusion**: Session completion, status transition, report generation.
- **Diagnostic Report**: 0–100 score, performance verdict, granular breakdown, 7-day roadmap.
- **Dashboard Metrics**: Real-time aggregation of completed interviews, average score, top competency.
- **Analytics Visualization**: Data formatting for Recharts charts.
- **User Privacy & Isolation**: Cross-user boundary verification (User B cannot access User A's data).
- **Cleanup**: Interview and resume document deletion.

---

## 🛡️ API Endpoints Summary

| Method | Endpoint | Description | Protected |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register new candidate account | No |
| `POST` | `/api/auth/login` | Authenticate and obtain JWT token | No |
| `POST` | `/api/auth/logout` | Clear session | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | **Yes** |
| `POST` | `/api/resumes/upload` | Upload PDF resume and run AI analysis | **Yes** |
| `GET` | `/api/resumes` | List user resumes | **Yes** |
| `GET` | `/api/resumes/:id` | Fetch single resume by ID | **Yes** |
| `POST` | `/api/resumes/:id/analyze` | Re-run AI analysis on existing resume | **Yes** |
| `DELETE` | `/api/resumes/:id` | Delete resume | **Yes** |
| `POST` | `/api/interviews/start` | Launch interview & generate Q1 | **Yes** |
| `POST` | `/api/interviews/:id/answer` | Submit answer & receive evaluation | **Yes** |
| `POST` | `/api/interviews/:id/next-question` | Generate next adaptive question | **Yes** |
| `POST` | `/api/interviews/:id/end` | Finish session & compile report | **Yes** |
| `GET` | `/api/interviews` | Fetch all user interview sessions | **Yes** |
| `GET` | `/api/interviews/:id` | Fetch single interview session | **Yes** |
| `DELETE` | `/api/interviews/:id` | Delete interview session & report | **Yes** |
| `GET` | `/api/reports/:interviewId` | Retrieve complete diagnostic report & roadmap | **Yes** |
| `GET` | `/api/dashboard/stats` | Live KPI cards & recent interviews | **Yes** |
| `GET` | `/api/dashboard/analytics` | Competency, score, and verdict chart data | **Yes** |
| `GET` | `/api/health` | System health, DB state, Gemini status | No |
#   a i - i n t e r v i e w - a g e n t  
 #   a i - i n t e r v i e w - a g e n t  
 