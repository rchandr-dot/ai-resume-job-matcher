import { test } from "node:test";
import assert from "node:assert/strict";
import { validateAnalysis } from "./validate.js";

const good = {
  match_score: 82.4,
  summary: "Strong match. ",
  matched_keywords: ["Python", "React"],
  missing_keywords: ["Docker"],
  suggestions: ["Add a Docker project."],
};

test("accepts a valid response and rounds the score", () => {
  const r = validateAnalysis(JSON.stringify(good));
  assert.equal(r.ok, true);
  assert.equal(r.data.match_score, 82);
  assert.equal(r.data.summary, "Strong match.");
});

test("rejects text that is not JSON", () => {
  assert.equal(validateAnalysis("Sure! Here is your analysis").ok, false);
});

test("rejects a score above 100", () => {
  assert.equal(validateAnalysis({ ...good, match_score: 140 }).ok, false);
});

test("rejects a missing list", () => {
  const { missing_keywords, ...rest } = good;
  assert.equal(validateAnalysis(rest).ok, false);
});
