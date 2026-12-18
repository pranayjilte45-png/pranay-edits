# PRANAY EDITS — Full-Stack Video Editor Portfolio

> **TURNING MOMENTS INTO CINEMATIC STORIES.**
> Creative Video Editor | Visual Storyteller

A production-ready full-stack portfolio and CMS built with **React, Vite, Tailwind CSS, Framer Motion, Supabase (PostgreSQL + Auth + Storage + RLS), EmailJS, and Vercel**.

---

## Architecture Overview

- **Frontend (`src/`)**: React 19 + Vite + Tailwind CSS + Framer Motion + Lucide React.
- **Database & Auth (`supabase/schema.sql`)**: PostgreSQL tables (`profiles`, `projects`, `services`, `testimonials`, `inquiries`), a sanitized public view (`public_portfolio_profile`), role-escalation triggers, and strict Row Level Security (RLS).
- **Media Approach**: Thumbnails and profile photos are stored in Supabase Storage (`portfolio-media`, max 5 MB images). Larger video reels are streamed via external YouTube, Vimeo, Google Drive, or CDN `.mp4`/`.webm` links.
- **Contact Pipeline**: Inquiries are validated client-side and database-side, persisted directly to `public.inquiries` first, and then dispatched via **EmailJS** free tier. Even if EmailJS fails or is not yet configured, every inquiry is saved in PostgreSQL.

---

## 1. Local Setup

```bash
git clone <your-github-repo-url>
cd pranay-edits
npm install
cp .env.example .env
```

Fill in `.env` with your Supabase and EmailJS credentials, then run:

```bash
npm run dev
```

---

## 2. Supabase Backend Setup (Free Tier)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and run the entire contents of [`supabase/schema.sql`](./supabase/schema.sql).
   - This creates all 5 tables (`profiles`, `projects`, `services`, `testimonials`, `inquiries`), foreign keys, indexes, `public_portfolio_profile` view, `is_admin()` helper, role-escalation protection, RLS policies, and the `portfolio-media` Storage bucket with image-only RLS policies.
3. *(Optional)* Run [`supabase/seed.sql`](./supabase/seed.sql) in the SQL Editor to populate the 6 starter editing services.
4. **Create Your Admin Account**:
   - Go to **Authentication -> Users -> Add user -> Create new user** in Supabase.
   - Enter your admin email and a strong password (check **Auto Confirm User**).
   - Run the following SQL in the **SQL Editor** to grant admin access to that user:
     ```sql
     update public.profiles
     set role = 'admin',
         full_name = 'Pranay'
     where email = 'your-admin-email@example.com';
     ```
5. Copy your **Project URL** and **anon public key** from **Project Settings -> API** into `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - **NEVER** put your `service_role` key in frontend code or `.env`!

---

## 3. EmailJS Setup (Free Tier)

1. Create a free account at [emailjs.com](https://www.emailjs.com).
2. Connect an **Email Service** (e.g., Gmail) and note your `Service ID`.
3. Create an **Email Template** using these variables:
   - `{{brand_name}}`
   - `{{from_name}}`
   - `{{from_email}}`
   - `{{reply_to}}`
   - `{{project_type}}`
   - `{{budget}}`
   - `{{message}}`
4. Copy `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY` into `.env`.

---

## 4. GitHub & Vercel Deployment

1. Push your repository to GitHub (`.gitignore` ensures `.env` and `node_modules` are never committed):
   ```bash
   git init
   git add .
   git commit -m "Initial PRANAY EDITS full-stack portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/pranay-edits.git
   git push -u origin main
   ```
2. Import the GitHub repository in [vercel.com](https://vercel.com):
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - SPA routing (`/admin`, `/admin/login`, 404 fallback) is preconfigured via [`vercel.json`](./vercel.json).
3. Add all environment variables from `.env.example` in **Vercel -> Project Settings -> Environment Variables**.
4. Deploy and test `/`, `/admin/login`, `/admin`, project CRUD, and inquiry submissions.

---

## Available Scripts

- `npm run dev` — Start local Vite development server
- `npm run build` — Build optimized production bundle to `dist/`
- `npm run preview` — Preview production bundle locally
- `npm test` — Run unit & component tests with Vitest
- `npm run lint` — Run ESLint checks
