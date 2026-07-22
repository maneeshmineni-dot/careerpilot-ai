# CareerPilot AI - Real-Time AI Interview Preparation Coach

CareerPilot AI helps undergraduate students and entry-level developers prepare for technical interviews.

## What Was Built
A full-stack application built with:
- **Frontend**: React.js, Vite, Tailwind CSS, React Router.
- **Backend**: Node.js, Express.js, `@google/genai` for Gemini API, Zod for validation.
- **Database & Auth**: Supabase PostgreSQL, Row Level Security (RLS), Supabase Auth.
- **Realtime**: Supabase Realtime for live status updates during the interview.

## Important Files Created
- `supabase/migrations/01_initial_schema.sql` - Complete database schema with RLS policies.
- `server/src/services/geminiService.ts` - All Gemini API integration logic with specific AI prompts.
- `server/src/controllers/interviewController.ts` - Orchestrates the interview logic, answer evaluation, and async task processing.
- `client/src/pages/LiveInterviewPage.tsx` - Realtime integration and dynamic UI for taking the interview.
- `client/src/pages/FinalReportPage.tsx` - Renders the detailed AI-generated feedback report.
- `client/src/pages/StudyPlanPage.tsx` - Displays the AI-generated 7-day study plan.

## Setup & Running Locally

### 1. Database Setup (Supabase)
1. Create a new project on [Supabase](https://supabase.com).
2. Go to the SQL Editor in Supabase and run the migration script located at `supabase/migrations/01_initial_schema.sql`.
3. Obtain your Project URL, `anon` public API key, and `service_role` secret key from the Project Settings -> API page.

### 2. Environment Variables
You need `.env` files in both `client/` and `server/` directories. Example templates are provided as `.env.example`.

**`client/.env.local`**:
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_BASE_URL=http://localhost:5000
```

**`server/.env`**:
```
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
```

### 3. Running the Backend
```bash
cd server
npm install
npx tsx src/server.ts
```

### 4. Running the Frontend
```bash
cd client
npm install
npm run dev
```

## Testing Steps
1. Navigate to `http://localhost:5173`.
2. Register a new student account.
3. Complete the onboarding profile setup.
4. Click "Start New Interview" from the Dashboard.
5. Answer the AI-generated questions in real-time.
6. Once finished, view the final comprehensive report.
7. Generate a 7-day study plan from the "Study Plans" page.

## Deployment Steps
- **Database**: Supabase handles hosting the PostgreSQL database automatically.
- **Backend (Node.js)**: Can be deployed to platforms like Render, Heroku, or Railway. Set all backend environment variables.
- **Frontend (React)**: Can be deployed to Vercel, Netlify, or Cloudflare Pages. Set all `VITE_` prefix environment variables.

## Remaining Limitations
- Async processing for AI generation uses simple fire-and-forget in Node.js instead of a robust job queue like BullMQ.
- Email verification in Supabase is assumed to be disabled for ease of testing.
- UI components (Button/Input) are basic styled components.
