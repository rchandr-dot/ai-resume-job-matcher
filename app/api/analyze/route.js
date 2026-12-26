import { NextResponse } from "next/server";
import { validateAnalysis } from "../../../lib/validate.js";

// Runs on the server only, so OPENAI_API_KEY never reaches the browser.
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const MAX_CHARS = 15000;
const MAX_ATTEMPTS = 2;

const SYSTEM_PROMPT = `You are an expert technical recruiter and ATS (applicant tracking system) reviewer.
Compare the RESUME with the JOB DESCRIPTION and reply with ONLY a JSON object in exactly this shape:
{
  "match_score": number from 0 to 100,
  "summary": "2-3 sentence overview of the fit",
  "matched_keywords": ["skills and keywords found in both"],
  "missing_keywords": ["important skills or keywords in the job description that the resume lacks"],
  "suggestions": ["specific, actionable edits to the resume"]
}
Base the score on required skills, experience level and keyword overlap. Never invent experience the resume does not show.`;

async function callOpenAI(resume, jobDescription) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.2, // low temperature = more consistent scores
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `RESUME:\n${resume}\n\nJOB DESCRIPTION:\n${jobDescription}`,
        },
      ],
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI request failed with status ${res.status}`);
  }
  const body = await res.json();
  return body.choices?.[0]?.message?.content ?? "";
}

export async function POST(request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "Server is missing OPENAI_API_KEY" }, { status: 500 });
  }

  let input;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON" }, { status: 400 });
  }

  const resume = String(input.resume || "").trim();
  const jobDescription = String(input.jobDescription || "").trim();
  if (resume.length < 50 || jobDescription.length < 50) {
    return NextResponse.json(
      { error: "Please paste a full resume and job description (at least 50 characters each)." },
      { status: 400 }
    );
  }
  if (resume.length > MAX_CHARS || jobDescription.length > MAX_CHARS) {
    return NextResponse.json({ error: `Each text must be under ${MAX_CHARS} characters.` }, { status: 400 });
  }

  // Retry once if the model returns something that fails validation.
  let lastError = "Unknown error";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const raw = await callOpenAI(resume, jobDescription);
      const result = validateAnalysis(raw);
      if (result.ok) return NextResponse.json(result.data);
      lastError = result.error;
    } catch (err) {
      lastError = err.message;
    }
  }
  return NextResponse.json({ error: `Analysis failed: ${lastError}` }, { status: 502 });
}
