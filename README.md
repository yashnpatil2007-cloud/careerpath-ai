# CareerPath AI – AI-Based Student Career Guidance System

**Tagline:** *Discover Your Potential. Build Your Future.*

CareerPath AI is a modern EdTech SaaS web application built as an academic final-year engineering project (40–50% working milestone). It delivers a complete, responsive frontend paired with Supabase Authentication, PostgreSQL persistence with Row Level Security (RLS), and a modular rule-based recommendation prototype structured for future integration with a Python/Scikit-learn Machine Learning API.

---

## Key Features Implemented

- **Complete Public Experience:**
  - **Home Page:** Hero, features, how-it-works workflow, 9 career categories, value propositions, and responsive navigation.
  - **About Page:** Project introduction, problem statement, objectives, proposed solution, vision/mission, and student benefits.
  - **Explore Careers:** 29 curated career profiles across all 9 industry categories with keyword search and category filtering.
  - **Career Details:** Career overview, qualifications, key skills, possible job roles, progression timeline, learning resources, and related careers.
  - **Contact Page:** Validated inquiry form connected to Supabase `contact_messages` (honestly reports disconnected state in Demo Mode).
- **Student Portal & Backend Integration (Supabase + Demo Fallback):**
  - **Registration & Login:** Email/password auth with validation, password visibility toggle, error handling, and loading states.
  - **Protected Student Dashboard:** Profile summary, assessment progress, academic overview, interests summary, Recharts skills radar chart, and top career matches.
  - **5-Step Multi-Step Assessment:** Personal info, academic subjects & marks, holistic interests & hobbies (Creative, Technology, Sports, Business, Social, Research & Learning + custom entries), 7 skill proficiency ratings, and 6 personality/work preference questions.
  - **Transparent Recommendation Report:** Ranked career matches with Recharts factor breakdown, clear match reasons, strengths, skills to develop, educational requirements, and next steps.
  - **Demo Mode Fallback:** When `.env` Supabase credentials are absent, the application operates in a clearly labeled local Demo Mode using `localStorage` without pretending remote persistence.

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Lucide React, Recharts, Framer Motion
- **Backend / Persistence:** Supabase Authentication & PostgreSQL with Row Level Security (RLS)
- **Deployment Target:** Netlify (`netlify.toml` + SPA redirect rules)

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and add your Supabase project URL and **anon/public** key:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
   > **Security:** Never place your Supabase `service_role` secret key in frontend environment variables.

3. **Set up Supabase Database & RLS:**
   Open your Supabase project's **SQL Editor** and execute `supabase/schema.sql`. This creates `profiles`, `assessments`, and `contact_messages` tables along with Row Level Security policies and the signup profile trigger.

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Build for production:**
   ```bash
   npm run build
   ```

---

## Deployment (Vercel / Netlify Frontend + Render AI Backend)

### Frontend on Vercel or Netlify
- **Vercel:** Pre-configured via `vercel.json` (`framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`, SPA rewrites).
- **Netlify:** Pre-configured via `netlify.toml` and `public/_redirects`.

Set these Frontend Environment Variables:
- `VITE_SUPABASE_URL` *(optional — omit for local Demo Mode)*
- `VITE_SUPABASE_ANON_KEY` *(optional — omit for local Demo Mode)*
- `VITE_CHAT_API_URL` *(your Render backend URL, e.g. `https://careerpath-ai-backend.onrender.com`)*
- *(Optional future ML API)* `VITE_ML_API_URL`

### AI Career Counselor Backend on Render (`backend/`)
The `backend/` Express server powers the **CareerPath AI Counselor** chatbot using Google Gemini (`GEMINI_API_KEY`) and receives the student's assessment context securely without exposing API keys in the browser.

1. On Render, create a **New Web Service** (or Blueprint using `render.yaml`) connected to this GitHub repo:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
2. Add Environment Variables on Render:
   - `GEMINI_API_KEY` — from Google AI Studio (`https://aistudio.google.com/`)
   - `GEMINI_MODEL` — `gemini-3.5-flash-lite` (optional)
   - `ALLOWED_ORIGINS` — your Vercel URL (e.g. `https://careerpath-ai.vercel.app`)
3. Copy your Render service URL and set `VITE_CHAT_API_URL` in Vercel, then redeploy the frontend.

---

## Future Machine Learning Integration

The recommendation engine in `src/services/recommendationEngine.js` is decoupled from all UI components. In the current milestone, `computeRuleBasedRecommendations()` provides transparent, deterministic scoring across academics, hobbies/interests, skills, and personality traits.

When a Python Scikit-learn prediction service (e.g. FastAPI `/predict`) is ready, set `VITE_ML_API_URL` in `.env`—`generateCareerRecommendations()` will call that endpoint and automatically fall back to the rule-based engine if unreachable.
