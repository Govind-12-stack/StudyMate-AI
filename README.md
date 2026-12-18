
# StudyMate AI

A JavaScript full-stack study planner starter built with React, Vite, Express, MongoDB, Firebase Auth, Gemini, LangChain.js and ChromaDB.

## Important
This is a runnable foundation/MVP, not a verified production deployment. Firebase, MongoDB, Gemini and Chroma credentials must be configured by you. RAG document ingestion requires a trusted syllabus PDF/text file and a running Chroma server. Never put secrets in the frontend.

## Requirements
- Node.js 20.19+ or 22.12+
- npm
- MongoDB Atlas or local MongoDB
- Firebase project (Email/Password + Google providers enabled)
- Gemini API key (for AI features)
- Optional: ChromaDB server for RAG

## Run locally
1. Copy `backend/.env.example` to `backend/.env` and fill values.
2. Copy `frontend/.env.example` to `frontend/.env` and fill Firebase values.
3. Install dependencies:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```
4. Start backend:
   ```bash
   cd backend && npm run dev
   ```
5. In another terminal start frontend:
   ```bash
   cd frontend && npm run dev
   ```
6. Open the Vite URL, usually http://localhost:5173.

## Firebase setup
Create a Firebase project. In Authentication enable Email/Password and Google. Register a Web app and copy its config into `frontend/.env`. Create a service account in Firebase Console and set `FIREBASE_SERVICE_ACCOUNT_JSON` in backend `.env` to the one-line JSON content. Do not commit it.

## MongoDB
Create a database user and network access rule in MongoDB Atlas, then set `MONGODB_URI`.

## Gemini
Create a Gemini API key in Google AI Studio and set `GEMINI_API_KEY` in backend `.env`.

## RAG
Start Chroma locally (see Chroma documentation), set `CHROMA_URL`. The RAG service is deliberately modular; install a trusted source document and use the ingestion endpoint. Verify source accuracy and page metadata before relying on answers.

## Available routes
- `GET /api/health`
- `GET /api/profile`, `PUT /api/profile`
- `GET/POST/PATCH/DELETE /api/goals`
- `POST /api/sessions/start`, `POST /api/sessions/:id/stop`, `GET /api/sessions`
- `GET/POST /api/mock-tests`
- `POST /api/ai/plan`, `POST /api/ai/chat`, `POST /api/ai/analyze`
- `POST /api/rag/ingest` (authenticated; multipart `file`, `exam`, `subject`, `chapter`)

## Roadmap checklist
- [x] React/Vite responsive app shell and routing
- [x] Firebase client authentication and backend token verification
- [x] MongoDB models and authenticated REST API foundation
- [x] Profile onboarding basics
- [x] Daily goals and study session timer
- [x] Mock test recording
- [x] Gemini plan/chat/analysis service
- [x] LangChain/Chroma RAG ingestion and retrieval foundation
- [ ] Production-grade PDF page extraction/citation verification for every PDF format
- [ ] Automated tests, monitoring, billing controls and deployment hardening
- [ ] Expand onboarding and analytics to every requested edge case

## Security notes
The backend derives identity from verified Firebase tokens. Do not add user IDs to client requests. Configure CORS to your deployed frontend origin, use HTTPS in production, rotate credentials if exposed, and review file upload limits before deployment.
