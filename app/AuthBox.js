"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";

// Email magic-link sign-in with Supabase Auth.
// Calls onUser(user) whenever the signed-in user changes.
export default function AuthBox({ onUser }) {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      onUser?.(data.user);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      onUser?.(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, [onUser]);

  if (!supabase) {
    return <p className="muted">Sign-in is off: Supabase keys are not set.</p>;
  }

  async function signIn(e) {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    setMessage(error ? error.message : "Check your email for a sign-in link.");
  }

  if (user) {
    return (
      <div className="auth">
        <span className="muted">Signed in as {user.email}</span>
        <button className="link" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div>
    );
  }

  return (
    <form className="auth" onSubmit={signIn}>
      <input
        type="email"
        required
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button type="submit">Sign in to save history</button>
      {message && <span className="muted">{message}</span>}
    </form>
  );
}
