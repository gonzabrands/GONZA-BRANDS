import { auth, signInAvailable } from "@/auth";
import { getDb } from "@/db";
import { supabaseAvailable, supabaseServer } from "@/lib/supabase";

export async function getSignedInUser() {
  if (supabaseAvailable()) {
    const { data: { user } } = await (await supabaseServer()).auth.getUser();
    if (user?.email) return { userId: user.id, email: user.email, fullName: String(user.user_metadata.full_name ?? "") };
  }
  if (!signInAvailable()) return null;
  const session = await auth();
  const account = session?.user;
  if (!account?.id || !account.email) return null;

  const { rows } = await getDb().query<{ user_id: string }>(
    "SELECT user_id FROM legacy_google_accounts WHERE account_id = $1",
    [account.id],
  );
  const legacyId = rows[0]?.user_id;

  return {
    userId: typeof legacyId === "string" ? legacyId : account.id,
    email: account.email,
    fullName: account.name ?? "",
  };
}
