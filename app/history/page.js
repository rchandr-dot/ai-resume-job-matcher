"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase.js";
import AuthBox from "../AuthBox.js";
import ResultCard from "../ResultCard.js";

export default function History() {
  const [user, setUser] = useState(null);
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(null);
  const onUser = useCallback((u) => setUser(u), []);

  useEffect(() => {
    if (!supabase || !user) {
      setRows([]);
      return;
    }
    // RLS means this only ever returns the signed-in user's own rows.
    supabase
      .from("analyses")
      .select("id, job_title, match_score, result, created_at")
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data }) => setRows(data || []));
  }, [user]);

  return (
    <>
      <h1>Your past analyses</h1>
      <AuthBox onUser={onUser} />
      {user && rows.length === 0 && <p className="muted">No saved analyses yet.</p>}
      <ul className="history">
        {rows.map((r) => (
          <li key={r.id}>
            <button className="row" onClick={() => setOpen(open === r.id ? null : r.id)}>
              <span>{r.job_title}</span>
              <span className="muted">{new Date(r.created_at).toLocaleDateString()}</span>
              <strong>{r.match_score}%</strong>
            </button>
            {open === r.id && <ResultCard result={r.result} />}
          </li>
        ))}
      </ul>
    </>
  );
}
