import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import OnboardingClient from "./OnboardingClient";

export const dynamic = "force-dynamic";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: { template?: string };
}) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }
  if (user.tenantId && user.tenant) {
    redirect("/dashboard");
  }

  return (
    <OnboardingClient
      initialTemplate={searchParams.template || "clothing_cream"}
      userEmail={user.email || ""}
    />
  );
}
