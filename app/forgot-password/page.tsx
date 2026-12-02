import PasswordForm from "../password-form";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ForgotPassword({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  // Keep the PKCE verifier and the email callback on the same production host.
  if (process.env.VERCEL_ENV === "production" && (await headers()).get("host") !== "www.gonzabrands.com") {
    redirect(`https://www.gonzabrands.com/forgot-password${error === "expired" ? "?error=expired" : ""}`);
  }
  return <PasswordForm mode="request" expired={error === "expired"} />;
}
