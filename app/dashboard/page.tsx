import Link from "next/link";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import {
  ShoppingBag,
  Clock,
  TrendingUp,
  Package,
  Plus,
  ArrowRight,
  ExternalLink,
  Palette,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const session = await getSession();
  if (!session || !session.tenantId) return null;

  const [tenant, recentOrders, pendingCount, totalOrdersCount, revenueAgg, productsCount] =
    await Promise.all([
      prisma.tenant.findUnique({ where: { id: session.tenantId } }),
      prisma.order.findMany({
        where: { tenantId: session.tenantId },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.order.count({
        where: { tenantId: session.tenantId, status: "pending" },
      }),
      prisma.order.count({
        where: { tenantId: session.tenantId },
      }),
      prisma.order.aggregate({
        where: { tenantId: session.tenantId, status: { not: "cancelled" } },
        _sum: { total: true },
      }),
      prisma.product.count({
        where: { tenantId: session.tenantId },
      }),
    ]);

  if (!tenant) return null;

  const totalRevenue = revenueAgg._sum.total ?? 0;
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "zora.site";

  return (
    <div className="space-y-6">
      {/* Workspace Banner */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wider">
            Workspace Overview
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#111111] mt-0.5">
            {tenant.storeName}
          </h2>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            https://{tenant.subdomain}.{rootDomain}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/settings"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-300 bg-[#FAF8F5] hover:bg-zinc-200/70 text-xs font-semibold text-[#111111]"
          >
            <Palette className="w-3.5 h-3.5 text-zinc-700" />
            <span>Customize Design</span>
          </Link>
          <Link
            href="/dashboard/products/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18181B] hover:bg-zinc-800 text-xs font-semibold text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Item</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-zinc-200 p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-zinc-500 mb-1.5">
            <Clock className="w-4 h-4 text-amber-600" />
            <span className="text-[11px] font-semibold uppercase tracking-wider">Pending</span>
          </div>
          <p className="text-2xl font-bold text-[#111111]">{pendingCount}</p>
          <span className="text-[11px] text-zinc-400">Awaiting confirmation</span>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-zinc-500 mb-1.5">
            <ShoppingBag className="w-4 h-4 text-zinc-800" />
            <span className="text-[11px] font-semibold uppercase tracking-wider">Orders</span>
          </div>
          <p className="text-2xl font-bold text-[#111111]">{totalOrdersCount}</p>
          <span className="text-[11px] text-zinc-400">All-time COD orders</span>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-zinc-500 mb-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-700" />
            <span className="text-[11px] font-semibold uppercase tracking-wider">Sales</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-[#111111] truncate">
            Rs {totalRevenue.toLocaleString("en-PK")}
          </p>
          <span className="text-[11px] text-zinc-400">Excluding cancelled</span>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-zinc-500 mb-1.5">
            <Package className="w-4 h-4 text-zinc-800" />
            <span className="text-[11px] font-semibold uppercase tracking-wider">Catalog</span>
          </div>
          <p className="text-2xl font-bold text-[#111111]">{productsCount}</p>
          <span className="text-[11px] text-zinc-400">Original items listed</span>
        </div>
      </div>

      {/* Recent Orders + Website Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-serif font-bold text-base sm:text-lg text-[#111111]">Recent Orders</h3>
            <Link
              href="/dashboard/orders"
              className="text-xs font-semibold text-zinc-700 hover:text-[#111111] hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-zinc-200 p-8 text-center">
              <ShoppingBag className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
              <p className="font-serif text-base font-bold text-[#111111]">No orders yet</p>
              <p className="text-xs text-zinc-500 mt-1">
                Share your live website link to start receiving Cash on Delivery and WhatsApp orders.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/dashboard/orders/${order.id}`}
                  className="block bg-white rounded-2xl border border-zinc-200 p-4 hover:border-zinc-400 transition-colors shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#111111] truncate">
                      {order.customerName}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
                        order.status === "delivered"
                          ? "bg-emerald-100 text-emerald-800"
                          : order.status === "shipped"
                          ? "bg-zinc-900 text-white"
                          : order.status === "confirmed"
                          ? "bg-blue-100 text-blue-800"
                          : order.status === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-500 mt-2">
                    <span className="font-semibold text-[#111111]">
                      Rs {order.total.toLocaleString("en-PK")}
                    </span>
                    <span>
                      {new Date(order.createdAt).toLocaleDateString("en-PK", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-zinc-200 p-5 space-y-4 shadow-xs">
          <h3 className="font-serif font-bold text-base text-[#111111]">Website Status</h3>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Template Design</span>
              <span className="font-semibold text-[#111111] capitalize">
                {tenant.templateId.replace(/_/g, " ")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Hero Image</span>
              <span className={`font-semibold ${tenant.bannerUrl ? "text-emerald-700" : "text-amber-700"}`}>
                {tenant.bannerUrl ? "Uploaded" : "Not set"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">WhatsApp Orders</span>
              <span className={`font-semibold ${tenant.whatsapp ? "text-emerald-700" : "text-red-600"}`}>
                {tenant.whatsapp ? "Connected" : "Missing"}
              </span>
            </div>
          </div>

          <a
            href={`/s/${tenant.subdomain}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-xl bg-[#18181B] hover:bg-zinc-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <span>Open Live Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
