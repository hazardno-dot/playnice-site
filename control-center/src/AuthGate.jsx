import React, { useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";
import { createAdminSessionController } from "./adminSessionController.mjs";
import "./auth.css";

export default function AuthGate({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const controllerRef = useRef(null);
  const [verificationError, setVerificationError] = useState(false);

  useEffect(() => {
    let mounted = true;
    let authEvents = 0;
    const timers = new Set();
    const controller = createAdminSessionController({
      verify: async (userId) => {
        const { data, error } = await supabase.from("admin_users").select("user_id").eq("user_id", userId).maybeSingle();
        if (error) throw new Error("Admin verification unavailable");
        return data?.user_id === userId;
      },
      publish: ({ session, status }) => {
        if (!mounted) return;
        setSession(session);
        setLoading(status === "checking");
        setAuthorized(status === "authorized" ? true : status === "checking" ? null : false);
        setVerificationError(status === "unavailable");
      }
    });
    controllerRef.current = controller;
    // Subscribe first. Invalidate pending verification immediately on identity changes;
    // defer database work until the Supabase auth callback has returned.
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      authEvents += 1;
      const task = controller.accept(nextSession || null);
      if (!task) return;
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        void task();
      }, 0);
      timers.add(timer);
    });
    const bootEvents = authEvents;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted || authEvents !== bootEvents) return;
      if (error) { controller.unavailable(); return; }
      const task = controller.accept(data?.session || null);
      if (task) void task();
    }).catch(() => {
      if (mounted && authEvents === bootEvents) controller.unavailable();
    });
    return () => {
      mounted = false;
      controller.dispose();
      controllerRef.current = null;
      for (const timer of timers) window.clearTimeout(timer);
      subscription.subscription.unsubscribe();
    };
  }, []);

  const retryVerification = () => {
    const task = controllerRef.current?.retry();
    if (task) void task();
  };

  const signIn = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) setError(signInError.message);
    setBusy(false);
  };

  const signOut = async () => {
    setBusy(true);
    await supabase.auth.signOut();
    setBusy(false);
  };

  if (loading || (session && authorized == null)) {
    return <div className="auth-boot" aria-label="Checking secure admin session"><span className="auth-boot-dot" /></div>;
  }

  if (verificationError) {
    return <div className="auth-shell"><div className="auth-card"><span>PLAYNICE / INTERNAL</span><h1>Verification unavailable</h1><p role="alert">Administrator access could not be verified. Access remains locked. Retry the verification or sign out.</p><button type="button" onClick={session ? retryVerification : () => window.location.reload()} disabled={busy}>Retry verification</button>{session && <button type="button" onClick={signOut} disabled={busy}>Sign out</button>}</div></div>;
  }

  if (!session) {
    return <div className="auth-shell"><form className="auth-card" onSubmit={signIn}><span>PLAYNICE / INTERNAL</span><h1>Control Center</h1><p>Authorized access only.</p><label>Email<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>{error ? <div className="auth-error">{error}</div> : null}<button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form></div>;
  }

  if (!authorized) {
    return <div className="auth-shell"><div className="auth-card"><span>PLAYNICE / INTERNAL</span><h1>Access restricted</h1><p>This authenticated account is not registered as a PlayNice Control Center admin.</p><button type="button" onClick={signOut} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</button></div></div>;
  }

  return children;
}
