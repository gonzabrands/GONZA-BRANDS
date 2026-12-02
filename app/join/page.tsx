import { redirect } from "next/navigation";
import { signInAvailable } from "@/auth";
import { getDb } from "@/db";
import { getSignedInUser } from "@/lib/current-user";
import JoinForm from "./join-form";
import { supabaseAvailable } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Join({ searchParams }: { searchParams: Promise<{ role?: string; error?: string; mode?: string }> }) {
  const params = await searchParams;
  if (params.mode === "signin") redirect("/signin");
  const initialRole = params.role === "designer" || params.role === "business" ? params.role : null;
  const user = await getSignedInUser();
  if (user && process.env.DATABASE_URL) {
    const account = await getDb().query("SELECT id FROM users WHERE id = $1", [user.userId]);
    if (account.rows.length) redirect("/");
  }
  return <JoinForm initialRole={initialRole} signedIn={!!user} suggestedName={user?.fullName ?? ""}
    canSignIn={signInAvailable()} canEmailSignIn={supabaseAvailable()}
    databaseReady={Boolean(process.env.DATABASE_URL)} confirmationError={params.error === "confirmation"} />;
}
