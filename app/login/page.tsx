import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import LoginClient from "./LoginClient";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getAuthenticatedUser();
  if (user) {
    redirect(user.tenantId ? "/dashboard" : "/onboarding");
  }

  const googleConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return <LoginClient googleConfigured={googleConfigured} />;
}
