# AI Resume & Job Match Analyzer

A full-stack web app that uses a large language model to compare a resume with a job description. It returns a **match score**, **matched and missing keywords**, and **specific suggestions** to improve the resume. Signed-in users can save their results and view them later.

**Tech stack:** Next.js 14 (App Router), React, OpenAI API, Supabase (PostgreSQL, Auth, row-level security), Vercel

## Features

- Paste a resume and a job description and get a 0–100 match score
- Lists matched keywords and missing keywords, the way an ATS would see them
- Gives actionable suggestions to improve the resume
- Email sign-in with Supabase Auth (magic link)
- Saves each analysis to a history page; row-level security keeps each user's data private

## How it works

1. The browser sends the resume and job description to the API route `app/api/analyze/route.js`.
2. The API route checks the input, then calls the OpenAI API on the server, so the API key is never exposed to the browser.
3. The prompt asks for **strict JSON** in a fixed shape, with `response_format: json_object` and a low temperature for consistent scores.
4. `lib/validate.js` checks the response shape and score range. If the response is invalid, the route retries once.
5. If the user is signed in, the result is saved to the `analyses` table in Supabase.

```
Browser (React)  ──►  /api/analyze (Next.js server)  ──►  OpenAI API
      │                         │
      │                  validate + retry
      ▼
Supabase (Auth + PostgreSQL with RLS)
```

## Project structure

```
app/
  page.js              Analyze page (form + results)
  history/page.js      Saved analyses for the signed-in user
  api/analyze/route.js Server route that calls the LLM
  AuthBox.js           Supabase magic-link sign-in
  ResultCard.js        Score, keywords and suggestions display
lib/
  validate.js          Validates the LLM's JSON response
  validate.test.js     Unit tests (node --test)
  supabase.js          Supabase browser client
supabase/schema.sql    Table and row-level security policies
```

## Run it locally

1. Install Node.js 18 or newer.
2. Install packages: `npm install`
3. Copy `.env.example` to `.env.local` and fill in your keys.
4. In Supabase, open the **SQL Editor** and run `supabase/schema.sql`.
5. Start the app: `npm run dev` and open http://localhost:3000
6. Run the tests: `npm test`

## Deploy on Vercel

1. Import this repository in Vercel.
2. Add the environment variables from `.env.example` under **Settings → Environment Variables**.
3. In Supabase, go to **Authentication → URL Configuration** and add your Vercel URL as the Site URL and a redirect URL.
4. Deploy.

## Possible improvements

- Use embeddings to compare skills by meaning, not only exact words
- Upload a resume as PDF instead of pasting text
- Cache results to reduce API cost
