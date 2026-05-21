# LearnForge

LearnForge is a full-stack AI-powered personal learning assistant built as a MERN TypeScript monorepo. It includes a premium React workspace, cookie-based JWT authentication, MongoDB persistence, Gemini tutor streaming, note uploads, AI learning paths, content generation, assessments, bookmarks, search, and mastery analytics.

## Folder structure

```text
LearnForge/
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |   |-- features/
|   |   |   |-- layout/
|   |   |   `-- ui/
|   |   |-- lib/
|   |   |-- pages/
|   |   |-- store/
|   |   `-- types/
|   |-- .env.example
|   |-- components.json
|   |-- package.json
|   `-- tailwind.config.ts
|-- server/
|   |-- src/
|   |   |-- config/
|   |   |-- controllers/
|   |   |-- lib/
|   |   |-- middleware/
|   |   |-- models/
|   |   |-- routes/
|   |   |-- services/
|   |   `-- types/
|   |-- uploads/
|   |-- .env.example
|   |-- package.json
|   `-- tsconfig.json
|-- package.json
`-- README.md
```

## Product surfaces

- Dashboard with greeting, streak, mastery cards, AI recommendations, charts, and learning insight.
- Socratic tutor chat with server-sent streaming, uploaded PDFs/images/text notes, and saved conversations.
- Catalog and custom AI-generated learning paths with modules, lessons, resources, and video embeds.
- Content Studio for explanations, summaries, mind maps, flashcards, practice problems, and YouTube briefs.
- Adaptive quizzes with multiple choice, open-ended, and coding questions, instant grading, explanations, and weak-topic tracking.
- Analytics with topic mastery, study minutes, manual progress logging, AI insight, bookmarks, and global search.

## Stack

Frontend:

- Vite, React 18, TypeScript, React Router 6.4+
- Tailwind CSS, shadcn-compatible UI primitives, Radix UI, Lucide icons
- TanStack Query, Axios, Zustand, Framer Motion, Recharts

Backend:

- Node.js, Express, TypeScript, MongoDB, Mongoose
- JWT in HTTP-only cookies, bcrypt password hashes, optional Google ID token login
- Helmet, CORS with credentials, API rate limiting, upload limits, Zod validation

AI:

- Official `@google/genai` SDK
- Default model from `GEMINI_MODEL=gemini-2.5-flash`
- Files API uploads for PDFs and note images passed into tutor prompts
- Server-side prompt configuration in `server/src/services/gemini.ts`

## Local setup

Prerequisites:

- Node.js 20+
- MongoDB running locally or a MongoDB Atlas connection string
- A Gemini API key

Install dependencies from the repo root:

```bash
npm install
```

Create environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Set `server/.env`:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/learnforge
JWT_SECRET=replace-with-a-long-random-secret-at-least-32-characters
GEMINI_API_KEY=your-key
GEMINI_MODEL=gemini-2.5-flash
CLIENT_URL=http://localhost:5173
```

Start both apps:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

API health: `http://localhost:4000/api/health`

## Gemini key setup

1. Create a Gemini API key in Google AI Studio.
2. Put the key only in `server/.env` as `GEMINI_API_KEY`.
3. Keep Gemini calls server-side. The Vite client never receives the API key.
4. Change `GEMINI_MODEL` when Google publishes a compatible model you want to target.

The tutor route streams chunks over `POST /api/ai/chat/stream`. Uploaded PDFs, images, and text notes are staged in `server/uploads`, sent to Gemini through the official Files API, and then removed locally after the request.

## Tailwind and shadcn commands

This repo already includes Tailwind config, Radix-backed primitives, and `client/components.json`. To initialize from scratch in another Vite client:

```bash
cd client
npx tailwindcss init -p
npx shadcn@latest init
npx shadcn@latest add button card input textarea badge progress tabs switch tooltip avatar scroll-area
```

## API map

```text
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/google
POST   /api/auth/logout
GET    /api/auth/me
GET    /api/learning-paths
POST   /api/learning-paths
POST   /api/learning-paths/generate
GET    /api/ai/conversations
POST   /api/ai/chat/stream
POST   /api/ai/studio
POST   /api/ai/youtube
POST   /api/ai/quizzes
POST   /api/ai/quizzes/:id/grade
GET    /api/progress/overview
POST   /api/progress/topics
GET    /api/progress/search?q=react
GET    /api/progress/bookmarks
POST   /api/progress/bookmarks
```

## Security and production notes

- Use HTTPS in production so secure cross-site cookies work correctly.
- Set `CLIENT_URL` to the deployed frontend origin and set `COOKIE_DOMAIN` only when your domain topology requires it.
- Use a long random `JWT_SECRET`, store secrets in the hosting provider, and rotate exposed keys.
- Place uploads on ephemeral storage only. The server deletes local upload files after the Gemini request.
- For a larger deployment, add refresh-token rotation, email verification, password reset, audit logs, virus scanning for uploads, centralized logs, tests, and background jobs for long AI tasks.

## Deployment

Vercel frontend:

1. Import the repo and set the root directory to `client`.
2. Build command: `npm run build`.
3. Output directory: `dist`.
4. Set `VITE_API_URL` to the public API base, such as `https://your-api.example/api`.

Render or Railway API:

1. Deploy the repo with the root directory set to `server`.
2. Build command: `npm install && npm run build`.
3. Start command: `npm start`.
4. Add `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `CLIENT_URL`, and optional Google OAuth variables.

MongoDB:

- Use MongoDB Atlas or a managed MongoDB instance.
- Allow the API host to reach the database.
- Back up production data and add indexes/retention policies as usage grows.
