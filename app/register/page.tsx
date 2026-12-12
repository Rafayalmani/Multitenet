import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import RegisterClient from "./RegisterClient";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const user = await getAuthenticatedUser();
  if (user) {
    redirect(user.tenantId ? "/dashboard" : "/onboarding");
  }

  const googleConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return <RegisterClient googleConfigured={googleConfigured} />;
}
