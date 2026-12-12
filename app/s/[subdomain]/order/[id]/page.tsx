import { notFound } from "next/navigation";
import Link from "next/link";
import { getTenantBySubdomain } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
import { toWhatsAppDigits } from "@/lib/phone";
import { CheckCircle2, MessageCircle, ArrowLeft } from "lucide-react";

export default async function OrderConfirmationPage({
  params,
}: {
  params: { subdomain: string; id: string };
}) {
  const tenant = await getTenantBySubdomain(params.subdomain);
  if (!tenant) notFound();

  const order = await prisma.order.findFirst({
    where: {
      id: params.id,
      tenantId: tenant.id,
    },
  });

  if (!order) {
    notFound();
  }

  const items =
    (order.items as Array<{
      productId: string;
      name: string;
      price: number;
      qty: number;
    }>) || [];

  const normalizedWhatsapp = toWhatsAppDigits(tenant.whatsapp);
  const waText = `Salam! I placed Order #${order.id.slice(-6).toUpperCase()} on ${tenant.storeName}.\n\nTotal: Rs ${order.total.toLocaleString("en-PK")}\nName: ${order.customerName}\nPhone: ${order.customerPhone}\n\nPlease confirm my order.`;
  const whatsappUrl = normalizedWhatsapp
    ? `https://wa.me/${normalizedWhatsapp}?text=${encodeURIComponent(waText)}`
    : null;

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFAF2] text-[#231B1E]">
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <Link href={`/s/${tenant.subdomain}`} className="p-1.5 -ml-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold text-sm sm:text-base text-slate-900">Order Confirmation</h1>
        </div>
      </header>

      <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 space-y-5 flex-1">
        <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-[#FAF8F5] border border-zinc-200 text-[#18181B] mx-auto flex items-center justify-center mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#111111]">Order Received</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Thank you, {order.customerName}. Your COD order is awaiting confirmation from {tenant.storeName}.
          </p>

          <div className="mt-4 py-2 px-4 bg-slate-50 rounded-xl inline-flex items-center gap-2 border border-slate-200">
            <span className="text-xs text-slate-500">Order ID:</span>
            <span className="text-xs font-mono font-bold text-slate-900">
              #{order.id.slice(-6).toUpperCase()}
            </span>
          </div>

          {whatsappUrl && (
            <div className="mt-6 max-w-sm mx-auto">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 rounded-xl text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Confirm Order on WhatsApp</span>
              </a>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Items Ordered
            </span>
            <span className="text-sm font-bold text-slate-950">
              Rs {order.total.toLocaleString("en-PK")}
            </span>
          </div>

          <div className="space-y-2.5">
            {items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs sm:text-sm">
                <span className="text-slate-800">
                  {item.qty}x {item.name}
                </span>
                <span className="font-semibold text-slate-900">
                  Rs {(item.price * item.qty).toLocaleString("en-PK")}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 text-xs sm:text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-semibold text-slate-900">Cash on Delivery (COD)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status</span>
              <span className="font-semibold text-amber-600 capitalize">{order.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Contact</span>
              <span className="font-semibold text-slate-900">{order.customerPhone}</span>
            </div>
            {order.customerAddress && (
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 shrink-0">Address</span>
                <span className="font-medium text-slate-900 text-right">{order.customerAddress}</span>
              </div>
            )}
            {order.notes && (
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 shrink-0">Notes</span>
                <span className="font-medium text-slate-900 text-right">{order.notes}</span>
              </div>
            )}
          </div>
        </div>

        <Link
          href={`/s/${tenant.subdomain}`}
          className="w-full py-3 px-4 rounded-xl text-center text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 block transition-colors"
        >
          Back to {tenant.storeName}
        </Link>
      </main>
    </div>
  );
}
