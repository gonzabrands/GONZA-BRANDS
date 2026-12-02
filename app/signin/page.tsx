import { redirect } from "next/navigation";
import { signInAvailable } from "@/auth";
import { getSignedInUser } from "@/lib/current-user";
import { supabaseAvailable } from "@/lib/supabase";
import JoinForm from "../join/join-form";

export const dynamic = "force-dynamic";

export default async function SignIn() {
  if (await getSignedInUser()) redirect("/join");
  return <JoinForm initialMode="signin" initialRole={null} signedIn={false} suggestedName=""
    canSignIn={signInAvailable()} canEmailSignIn={supabaseAvailable()}
    databaseReady={Boolean(process.env.DATABASE_URL)} confirmationError={false} />;
}
