export default function ResultCard({ result }) {
  const color =
    result.match_score >= 80 ? "var(--good)" : result.match_score >= 60 ? "var(--warn)" : "var(--bad)";

  return (
    <section className="card">
      <div className="score" style={{ borderColor: color, color }}>
        {result.match_score}%
      </div>
      <p>{result.summary}</p>

      <h3>Matched keywords</h3>
      <div className="chips">
        {result.matched_keywords.map((k) => (
          <span key={k} className="chip good">{k}</span>
        ))}
      </div>

      <h3>Missing keywords</h3>
      <div className="chips">
        {result.missing_keywords.length === 0 && <span className="muted">None found</span>}
        {result.missing_keywords.map((k) => (
          <span key={k} className="chip bad">{k}</span>
        ))}
      </div>

      <h3>Suggestions</h3>
      <ul>
        {result.suggestions.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
    </section>
  );
}
