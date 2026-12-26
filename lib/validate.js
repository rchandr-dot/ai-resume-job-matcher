// Checks that the LLM returned the exact JSON shape the app expects.
// Returns { ok: true, data } with cleaned data, or { ok: false, error }.

export function validateAnalysis(raw) {
  let data;
  try {
    data = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    return { ok: false, error: "Response was not valid JSON" };
  }
  if (!data || typeof data !== "object") {
    return { ok: false, error: "Response was not an object" };
  }

  const score = Number(data.match_score);
  if (!Number.isFinite(score) || score < 0 || score > 100) {
    return { ok: false, error: "match_score must be a number from 0 to 100" };
  }

  const isStringList = (v) => Array.isArray(v) && v.every((x) => typeof x === "string");
  for (const key of ["matched_keywords", "missing_keywords", "suggestions"]) {
    if (!isStringList(data[key])) {
      return { ok: false, error: `${key} must be a list of strings` };
    }
  }
  if (typeof data.summary !== "string") {
    return { ok: false, error: "summary must be a string" };
  }

  return {
    ok: true,
    data: {
      match_score: Math.round(score),
      summary: data.summary.trim(),
      matched_keywords: data.matched_keywords.slice(0, 30),
      missing_keywords: data.missing_keywords.slice(0, 30),
      suggestions: data.suggestions.slice(0, 10),
    },
  };
}
