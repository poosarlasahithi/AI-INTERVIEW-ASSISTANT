# InterviewAce AI ⚡
> Your Personal AI Interview Preparation Platform.

InterviewAce AI is a production-ready, full-stack, AI-powered interview preparation SaaS application. It allows students to audit resumes via ATS parsers, practice DSA, answer Technical & HR prompts, generate customized question worksheets, complete voice-enabled mock interviews with an AI avatar, and check study milestone roadmaps.

---

## 🚀 Tech Stack

- **Frontend**: React, TypeScript, Vite, TailwindCSS, Framer Motion, Recharts, Axios, Web Speech API (SpeechRecognition & SpeechSynthesis).
- **Backend**: Node.js, Express.js, TypeScript.
- **Database**: PostgreSQL (Prisma ORM).
- **AI Engine**: Google Gemini Pro API (`gemini-1.5-flash`).
- **File Storage**: Cloudinary (with automated Local Uploads folder serving fallback).
- **PDF Compiler**: PDFKit.
- **Containerization**: Docker & Docker Compose.

---

## 📂 Project Structure

```
interviewace-ai/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # UI, Sidebar, Navbar
│   │   ├── context/        # Auth & Theme
│   │   ├── hooks/          # useSpeech recognition hooks
│   │   ├── layouts/        # Dashboard layout wraps
│   │   ├── pages/          # Landing, Dashboard, Mocks, Resumes
│   │   └── styles/         # Glassmorphism index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── server/                 # Express Backend
│   ├── prisma/             # Schema definitions & database seeds
│   ├── src/
│   │   ├── config/         # Prisma, Gemini, Cloudinary connectors
│   │   ├── controllers/    # Route controllers (Auth, Mock, Resume)
│   │   ├── middleware/     # Auth guards, upload, error handler
│   │   ├── routes/         # Router mounting
│   │   └── services/       # AI Prompts wrapper & PDF Generators
│   ├── package.json
│   └── tsconfig.json
└── docker-compose.yml      # Multi-container local build coordinator
```

---

## 🛠️ Out-of-the-Box Development Fallbacks
To ensure a seamless development experience without requiring paid APIs or setup, the platform includes the following fallbacks:

1. **PostgreSQL Connection Fallback**:
   - If PostgreSQL is offline, all endpoints catch connection failures and switch database operations to a local in-memory mock store (`server/src/utils/mockDb.ts`). The platform is 100% functional out-of-the-box.
2. **Social Google Login Sandbox**:
   - Google authentication includes a **Google Sandbox Login** button. It validates using mock ID tokens, letting you register and test student pathways instantly.
3. **Email Verification Console Logs**:
   - Verification links and password reset hashes are printed directly to the Node console on trigger. Just click the printed terminal link to verify/reset accounts!
4. **Cloudinary File Fallback**:
   - If Cloudinary tokens are empty, uploaded PDF resumes are saved in `/server/uploads/` and served statically via the Express API.
5. **Speech Recognition Native Web APIs**:
   - Mock interviews use browser-native `webkitSpeechRecognition` for voice-to-text transcribing and `speechSynthesis` for text-to-speech reading. No external voice APIs are required.

---

## ⚙️ Environment Variables Config

### Backend (`/server/.env`)
Create a `.env` file in the `/server` directory:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database (Postgres)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/interviewace?schema=public"

# JSON Web Token Secret
JWT_SECRET="super-secret-jwt-key-change-in-production-12345"

# Google Generative AI (Gemini) API Key
GEMINI_API_KEY="your-gemini-key-here"

# Cloudinary Configs (Optional: falls back to local uploads if blank)
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
```

### Frontend (`/client/.env`)
Create a `.env` file in the `/client` directory:
```env
VITE_API_URL=""
VITE_GOOGLE_CLIENT_ID=""
```

---

## 💻 Local Installation & Booting

### Step 1: Install Dependencies
Open terminals in both folders and run:
```bash
# Server
cd server
npm install

# Client
cd ../client
npm install
```

### Step 2: Seed Database (Optional)
If running a PostgreSQL instance, generate client typings and run seed scripts:
```bash
cd server
npx prisma generate
npx prisma db push
npm run prisma:seed
```
*Note: Seeding creates an Admin user (`admin@interviewace.ai` / `admin123`) and a Student user (`student@interviewace.ai` / `student123`).*

### Step 3: Run Services
Boot both servers in parallel:
```bash
# Backend Server (Terminal 1)
cd server
npm run dev

# Frontend client (Terminal 2)
cd client
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🐳 Docker Deployment
To build and run the entire multi-container architecture (PostgreSQL, Node API server, Nginx static app):
```bash
docker-compose up --build
```
The client serves at [http://localhost:80](http://localhost:80), and the backend server runs at [http://localhost:5000](http://localhost:5000).

---

## 🧪 Verification Commands

Verify build configurations compile correctly:
- **Backend Check**:
  ```bash
  cd server
  npm run build
  ```
- **Frontend Check**:
  ```bash
  cd client
  npm run build
  ```
