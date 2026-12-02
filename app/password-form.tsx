"use client";

import { useState } from "react";
import Link from "next/link";
import BrandLogo from "@/components/brand-logo";
import { requestPasswordReset, resetPassword } from "./password-actions";
import styles from "./join/join-form.module.css";

export default function PasswordForm({ mode, expired = false }: { mode: "request" | "reset"; expired?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(expired ? "This reset link is invalid or expired. Request a new link below." : "");
  const [visible, setVisible] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await (mode === "request" ? requestPasswordReset : resetPassword)(new FormData(event.currentTarget));
      if (result.error) setError(result.error);
      if (result.message) setMessage(result.message);
    } catch { setError("Could not connect. Please try again."); }
    finally { setBusy(false); }
  }

  return <main className="onboard join-page">
    <Link href="/" className="onboard-head"><BrandLogo /></Link>
    <div className="onboard-card">
      <span className="eyebrow">GONZA BRANDS</span>
      <h1>{mode === "request" ? "Forgot your password?" : "Choose a new password"}</h1>
      <p>{mode === "request" ? "Enter your account email and we’ll send you a reset link." : "Use at least 8 characters for your new password."}</p>
      {error && <p className="form-notice" role="alert">{error}</p>}
      {message && <p className="form-notice" role="status">{message}</p>}
      {!message && <form method="post" onSubmit={submit}>
        {mode === "request" ? <label className="field"><span>Email address</span><input name="email" type="email" autoComplete="email" required /></label> : <>
          <div className="field">
            <label className={styles.passwordLabel} htmlFor="new-password">New password</label>
            <div className={styles.passwordControl}>
              <input id="new-password" name="password" type={visible ? "text" : "password"} autoComplete="new-password" minLength={8} required />
              <button type="button" className={styles.passwordToggle} aria-label={visible ? "Hide passwords" : "Show passwords"} aria-pressed={visible} aria-controls="new-password confirm-password" onClick={() => setVisible(value => !value)}>{visible ? "Hide" : "Show"}</button>
            </div>
          </div>
          <label className="field"><span>Confirm new password</span><input id="confirm-password" name="confirmPassword" type={visible ? "text" : "password"} autoComplete="new-password" minLength={8} required /></label>
        </>}
        <button className="button primary wide" disabled={busy}>{busy ? "Please wait…" : mode === "request" ? "Send reset link" : "Save new password"}</button>
      </form>}
      <Link href="/signin" className="button wide">Back to sign in</Link>
    </div>
    <p className="onboard-foot">A better way to make great work together.</p>
  </main>;
}
