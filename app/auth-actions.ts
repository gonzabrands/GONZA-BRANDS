"use server";

import { redirect } from "next/navigation";
import { signIn, signInAvailable, signOut } from "@/auth";
import { supabaseAvailable, supabaseServer } from "@/lib/supabase";
import { headers } from "next/headers";

export async function emailAuth(form: FormData) {
  if (!supabaseAvailable()) return { error: "Email sign-in is not configured yet." };
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  const role = form.get("role");
  const mode = form.get("mode");
  if (mode !== "signup" && mode !== "signin") return { error: "Choose sign in or create account." };
  if (mode === "signup" && role !== "designer" && role !== "business") return { error: "Choose your role." };
  if (!email || !password) return { error: "Enter your email and password." };
  if (mode === "signup" && password.length < 8) return { error: "Use a password with at least 8 characters." };
  const client = await supabaseServer();
  if (mode === "signin") {
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    const savedRole = data.user.user_metadata.role;
    return { redirect: savedRole === "designer" || savedRole === "business" ? `/join?role=${savedRole}` : "/join" };
  } else {
    if (name.length < 2) return { error: "Enter your name or business name." };
    const origin = (await headers()).get("origin");
    if (!origin) return { error: "Please reload the page and try again." };
    const { data, error } = await client.auth.signUp({ email, password, options: {
      data: { full_name: name, role },
      emailRedirectTo: `${origin}/auth/callback`,
    } });
    if (error) return { error: error.message };
    if (!data.session) return { message: "Check your email to confirm your account, then sign in here to finish setting up your workspace." };
  }
  return { redirect: `/join?role=${role}` };
}

export async function continueWithGoogle(form: FormData) {
  if (form.get("mode") === "signin") {
    if (!signInAvailable()) redirect("/signin");
    await signIn("google", { redirectTo: "/join" });
    return;
  }
  const role = form.get("role");
  if (role !== "designer" && role !== "business") redirect("/join");
  if (!signInAvailable()) redirect(`/join?role=${role}`);
  await signIn("google", { redirectTo: `/join?role=${role}` });
}

export async function logout() {
  if (supabaseAvailable()) await (await supabaseServer()).auth.signOut();
  if (!signInAvailable()) redirect("/");
  await signOut({ redirectTo: "/" });
}
