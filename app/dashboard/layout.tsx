import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { ExternalLink } from "lucide-react";
import DashboardNav from "@/components/DashboardNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  if (!user.tenantId || !user.tenant) {
    redirect("/onboarding");
  }

  const tenant = user.tenant;
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "zora.site";

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#111111] flex flex-col md:flex-row pb-20 md:pb-0">
      <DashboardNav
        storeName={tenant.storeName}
        subdomain={tenant.subdomain}
        rootDomain={rootDomain}
        logoUrl={tenant.logoUrl}
        userEmail={user.email || undefined}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden sticky top-0 z-30 bg-white border-b border-zinc-200 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {tenant.logoUrl ? (
                <img
                  src={tenant.logoUrl}
                  alt={tenant.storeName}
                  className="w-9 h-9 rounded-lg object-cover border border-zinc-200 shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-lg bg-[#18181B] text-white flex items-center justify-center font-serif font-bold text-sm shrink-0">
                  {tenant.storeName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h1 className="font-serif font-bold text-sm text-[#111111] truncate">{tenant.storeName}</h1>
                <p className="text-[11px] text-zinc-500 font-mono truncate">
                  {tenant.subdomain}.{rootDomain}
                </p>
              </div>
            </div>

            <a
              href={`/s/${tenant.subdomain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#111111] bg-[#FAF8F5] hover:bg-zinc-200/70 rounded-lg border border-zinc-300 shrink-0"
            >
              <span>View Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
