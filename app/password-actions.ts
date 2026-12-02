"use server";

import { headers } from "next/headers";
import { supabaseAvailable, supabaseServer } from "@/lib/supabase";

export async function requestPasswordReset(form: FormData) {
  if (!supabaseAvailable()) return { error: "Password reset is temporarily unavailable." };
  const email = String(form.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  const origin = (await headers()).get("origin");
  if (!origin) return { error: "Please reload the page and try again." };
  const { error } = await (await supabaseServer()).auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/recovery`,
  });
  if (error) return { error: error.status === 429 ? "Too many requests. Please wait a few minutes before trying again." : "We could not send a reset link. Please try again later." };
  return { message: "If an account exists for that email, you’ll receive a password reset link. Open it in this browser. Check your spam folder too." };
}

export async function resetPassword(form: FormData) {
  if (!supabaseAvailable()) return { error: "Password reset is temporarily unavailable." };
  const password = String(form.get("password") ?? "");
  if (password.length < 8) return { error: "Use a password with at least 8 characters." };
  if (password !== String(form.get("confirmPassword") ?? "")) return { error: "The passwords do not match." };
  const client = await supabaseServer();
  const { data: { user }, error: sessionError } = await client.auth.getUser();
  if (sessionError || !user) return { error: "Your reset link has expired. Please request a new link." };
  const { error } = await client.auth.updateUser({ password });
  if (error) return { error: error.code === "same_password" ? "Choose a password different from your current password." : "Could not update your password. Please request a new link and try again." };
  await client.auth.signOut();
  return { message: "Your password has been updated. You can now sign in with your new password." };
}
