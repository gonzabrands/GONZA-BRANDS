import { redirect } from "next/navigation";
import { supabaseAvailable, supabaseServer } from "@/lib/supabase";
import PasswordForm from "../password-form";

export const dynamic = "force-dynamic";

export default async function ResetPassword() {
  if (!supabaseAvailable()) redirect("/forgot-password?error=expired");
  const { data: { user } } = await (await supabaseServer()).auth.getUser();
  if (!user) redirect("/forgot-password?error=expired");
  return <PasswordForm mode="reset" />;
}
