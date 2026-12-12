"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Settings,
  LogOut,
  ExternalLink,
} from "lucide-react";

export default function DashboardNav({
  storeName,
  subdomain,
  rootDomain,
  logoUrl,
  userEmail,
}: {
  storeName: string;
  subdomain: string;
  rootDomain: string;
  logoUrl?: string | null;
  userEmail?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const navItems = [
    {
      name: "Overview",
      href: "/dashboard",
      active: pathname === "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Orders",
      href: "/dashboard/orders",
      active: pathname.startsWith("/dashboard/orders"),
      icon: ShoppingBag,
    },
    {
      name: "Catalog",
      href: "/dashboard/products",
      active: pathname.startsWith("/dashboard/products"),
      icon: Package,
    },
    {
      name: "Design & Settings",
      href: "/dashboard/settings",
      active: pathname.startsWith("/dashboard/settings"),
      icon: Settings,
    },
  ];

  return (
    <>
      {/* Desktop Monochrome Charcoal Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 bg-[#18181B] text-[#FAF8F5] min-h-screen sticky top-0 h-screen justify-between border-r border-zinc-800">
        <div className="p-5 space-y-6">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={storeName}
                className="w-10 h-10 rounded-lg object-cover border border-zinc-700 shrink-0 bg-white"
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-white text-[#18181B] flex items-center justify-center font-serif font-bold text-base shrink-0">
                {storeName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-serif font-bold text-sm text-white truncate">{storeName}</h2>
              <p className="text-[11px] font-mono text-zinc-400 truncate">
                {subdomain}.{rootDomain}
              </p>
            </div>
          </div>

          <a
            href={`/s/${subdomain}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-colors"
          >
            <span>Open Live Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    item.active
                      ? "bg-[#FAF8F5] text-[#111111]"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800/70"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-zinc-800 space-y-2">
          {userEmail && (
            <p className="text-[11px] text-zinc-400 px-2 truncate">{userEmail}</p>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-red-400 hover:bg-zinc-800/70 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-zinc-200 px-2 py-1.5">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center py-1 px-2 text-[11px] font-semibold transition-colors ${
                  item.active ? "text-[#111111]" : "text-zinc-500 hover:text-[#111111]"
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{item.name.split(" ")[0]}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="flex flex-col items-center py-1 px-2 text-[11px] font-semibold text-zinc-500 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4 mb-0.5" />
            <span>Logout</span>
          </button>
        </div>
      </nav>
    </>
  );
}
