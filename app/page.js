"use client";

import { useCallback, useState } from "react";
import { supabase } from "../lib/supabase.js";
import AuthBox from "./AuthBox.js";
import ResultCard from "./ResultCard.js";

export default function Home() {
  const [resume, setResume] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const onUser = useCallback((u) => setUser(u), []);

  async function analyze(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDescription }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setResult(data);

      // Save to history when signed in. Row-level security ties the row to this user.
      if (supabase && user) {
        await supabase.from("analyses").insert({
          user_id: user.id,
          job_title: jobTitle || "Untitled role",
          match_score: data.match_score,
          result: data,
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>AI Resume & Job Match Analyzer</h1>
      <p className="muted">
        Paste your resume and a job description to get a match score, missing keywords and suggestions.
      </p>
      <AuthBox onUser={onUser} />

      <form onSubmit={analyze} className="form">
        <input
          placeholder="Job title (optional, used in your history)"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
        />
        <div className="grid">
          <label>
            Resume
            <textarea value={resume} onChange={(e) => setResume(e.target.value)} rows={14} required />
          </label>
          <label>
            Job description
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={14}
              required
            />
          </label>
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Analyzing..." : "Analyze match"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}
      {result && <ResultCard result={result} />}
    </>
  );
}
