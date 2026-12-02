"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import BrandLogo from "@/components/brand-logo";
import styles from "./join-form.module.css";
import { continueWithGoogle, emailAuth } from "../auth-actions";

type Role = "designer" | "business";

export default function JoinForm({ initialMode = "signup", initialRole, signedIn, suggestedName, canSignIn, canEmailSignIn, databaseReady, confirmationError }: {
  initialMode?: "signup" | "signin";
  initialRole: Role | null;
  signedIn: boolean;
  suggestedName: string;
  canSignIn: boolean;
  canEmailSignIn: boolean;
  databaseReady: boolean;
  confirmationError: boolean;
}) {
  const role = initialRole;
  const [name, setName] = useState(suggestedName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(confirmationError ? "This confirmation link could not be completed. Try signing in, or open the email link in the browser where you signed up." : "");
  const mode = initialMode;
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function authenticate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "signup" && !role) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await emailAuth(new FormData(event.currentTarget));
      if (result.error) setError(result.error);
      if (result.message) setMessage(result.message);
      if (result.redirect) window.location.assign(result.redirect);
    } catch { setError("Could not connect. Please try again."); }
    finally { setBusy(false); }
  }

  async function register(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!role) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register", role, name }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not create your workspace.");
      window.location.assign("/");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create your workspace.");
      setBusy(false);
    }
  }

  return <main className="onboard join-page">
    <Link href="/" className="onboard-head"><BrandLogo /></Link>
    <div className="onboard-card">
      <span className="eyebrow">WELCOME TO GONZA BRANDS</span>
      <h1>{mode === "signin" ? "Welcome back" : !role ? "How will you use Gonza Brands?" : signedIn ? "Finish setting up your workspace" : "Create your account"}</h1>
      <p>{mode === "signin" ? "Sign in to your existing workspace." : !role ? "Choose your role first. We’ll tailor your workspace to the way you work." : signedIn ? "Your role is selected. Add your name to get started." : "Your role is selected. Enter your details to create your account."}</p>
      {mode === "signup" && !role && <div className="role-grid">
        <a className="role-card" href="/join?role=designer" style={{ textDecoration: "none", color: "inherit" }}>
          <div className="role-icon">✳</div><strong>I’m a graphic designer</strong><span>Discover briefs, send proposals and manage clients.</span><i/>
        </a>
        <a className="role-card" href="/join?role=business" style={{ textDecoration: "none", color: "inherit" }}>
          <div className="role-icon">◈</div><strong>I need a designer</strong><span>Find talent, post a brief and build your brand.</span><i/>
        </a>
      </div>}
      {role && <div className="chosen-role"><span>{role === "designer" ? "✳" : "◈"}</span><div><strong>{role === "designer" ? "Graphic designer" : "Business / Customer"}</strong><small>Your selected role</small></div><a href="/join" style={{ color: "#35765a", fontSize: 11, fontWeight: 800 }}>Change</a></div>}
      {(role || mode === "signin") && (signedIn ? <form method="post" onSubmit={register}>
        <label className="field"><span>{role === "designer" ? "Your full name" : "Business or customer name"}</span><input value={name} onChange={event => setName(event.target.value)} placeholder={role === "designer" ? "e.g. Sarah Namara" : "e.g. Kira Coffee Co."} required minLength={2}/></label>
        {error && <p className="form-notice" role="alert">{error}</p>}
        {!databaseReady && <p className="form-notice" role="status">Your account is signed in. Workspace setup will be available once the database connection is configured.</p>}
        <button className="button primary wide" disabled={!role || busy || !databaseReady}>{busy ? "Creating workspace…" : "Create my workspace"} <ArrowRight size={17}/></button>
      </form> : <>
      {canEmailSignIn && <form method="post" onSubmit={authenticate}>
        {mode === "signup" && <input type="hidden" name="role" value={role ?? ""}/>}
        <input type="hidden" name="mode" value={mode}/>
        {mode === "signup" && <label className="field"><span>Your name or business name</span><input name="name" required minLength={2} maxLength={100} autoComplete="name"/></label>}
        <label className="field"><span>Email address</span><input name="email" type="email" required autoComplete="email"/></label>
        <div className="field">
          <label className={styles.passwordLabel} htmlFor="account-password">Password</label>
          <div className={styles.passwordControl}>
            <input id="account-password" name="password" type={showPassword ? "text" : "password"} required minLength={mode === "signup" ? 8 : undefined} autoComplete={mode === "signup" ? "new-password" : "current-password"}/>
            <button type="button" className={styles.passwordToggle} aria-controls="account-password" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? "Hide" : "Show"}</button>
          </div>
        </div>
        {error && <p className="form-notice" role="alert">{error}</p>}
        {message && <p className="form-notice" role="status">{message}</p>}
        {mode === "signin" && <Link href="/forgot-password" className="button ghost wide">Forgot password?</Link>}
        <button className="button primary wide" disabled={(mode === "signup" && !role) || busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"} <ArrowRight size={17}/></button>
      </form>}
      {canSignIn && <form action={continueWithGoogle}>
        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="role" value={role ?? ""} />
        <button className="button primary wide" disabled={(mode === "signup" && !role) || !canSignIn}>Continue with Google <ArrowRight size={17}/></button>
      </form>}</>)}
      {!signedIn && mode === "signup" && !role && <p className="join-hint">{canSignIn || canEmailSignIn ? "Select a role above to continue." : "Sign-in is temporarily unavailable."}</p>}
      {!signedIn && <Link className="button wide" href={mode === "signup" ? "/signin" : "/join"}>{mode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}</Link>}
    </div>
    <p className="onboard-foot">A better way to make great work together.</p>
  </main>;
}
