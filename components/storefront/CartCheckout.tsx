"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Tenant } from "@prisma/client";
import { useCart } from "@/lib/cart";
import {
  ArrowLeft,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  MessageCircle,
  Truck,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toWhatsAppDigits } from "@/lib/phone";

export default function CartCheckout({
  tenant,
  isRestaurant = false,
}: {
  tenant: Tenant;
  isRestaurant?: boolean;
}) {
  const router = useRouter();
  const { items, updateQty, removeItem, clearCart, total, itemCount } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [orderType, setOrderType] = useState<"delivery" | "pickup">("delivery");
  const [pickupTime, setPickupTime] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const themeAccent = tenant.themeColor || "#18181b";
  const cleanWhatsapp = toWhatsAppDigits(tenant.whatsapp);

  const generateWhatsAppMessage = () => {
    let msg = `Salam! I'd like to place an order from ${tenant.storeName}:\n\nOrder Items:\n`;
    items.forEach((item) => {
      msg += `- ${item.qty}x ${item.name} — Rs ${(item.price * item.qty).toLocaleString("en-PK")}\n`;
    });
    msg += `\nTotal: Rs ${total.toLocaleString("en-PK")} (Cash on Delivery)\n\n`;

    if (isRestaurant) {
      msg += `Order Type: ${orderType === "delivery" ? "Delivery" : `Pickup at ${pickupTime || "soon"}`}\n`;
    }
    if (customerName.trim()) msg += `Name: ${customerName.trim()}\n`;
    if (customerPhone.trim()) msg += `Phone: ${customerPhone.trim()}\n`;
    if (customerAddress.trim() && orderType === "delivery") msg += `Address: ${customerAddress.trim()}\n`;
    if (notes.trim()) msg += `Notes: ${notes.trim()}\n`;

    return msg;
  };

  const handleOrderOnWhatsApp = () => {
    if (!cleanWhatsapp) {
      setError("This seller has not added a WhatsApp number yet. Please submit the COD form instead.");
      return;
    }
    const text = generateWhatsAppMessage();
    window.open(`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(text)}`, "_blank");
  };

  const handlePlaceCodOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("Your cart is empty");
      return;
    }
    if (!customerName.trim()) {
      setError("Please enter your full name");
      return;
    }
    if (!customerPhone.trim() || customerPhone.replace(/[^\d]/g, "").length < 10) {
      setError("Please enter a valid mobile number (e.g. 03001234567)");
      return;
    }
    if (orderType === "delivery" && !customerAddress.trim()) {
      setError("Please enter your delivery address");
      return;
    }
    if (orderType === "pickup" && !pickupTime.trim()) {
      setError("Please enter your expected pickup time");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId: tenant.id,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerAddress: orderType === "delivery" ? customerAddress.trim() : null,
          notes:
            orderType === "pickup"
              ? `Pickup time: ${pickupTime}. ${notes}`.trim()
              : notes.trim() || null,
          items: items.map((i) => ({
            productId: i.productId,
            name: i.name,
            price: i.price,
            qty: i.qty,
          })),
          orderType: isRestaurant ? orderType : "product",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to place order");
      }

      clearCart();
      router.push(`/s/${tenant.subdomain}/order/${data.orderId}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to place order.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5">
          <div className="max-w-5xl mx-auto flex items-center gap-3">
            <Link href={`/s/${tenant.subdomain}`} className="p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="font-bold text-sm sm:text-base text-slate-900">Your Bag</h1>
          </div>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Your bag is empty</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-6 max-w-xs">
            Add products from {tenant.storeName} to place a Cash on Delivery or WhatsApp order.
          </p>
          <Link
            href={`/s/${tenant.subdomain}`}
            className="py-2.5 px-6 rounded-xl text-xs sm:text-sm font-semibold text-white shadow-xs hover:opacity-95"
            style={{ backgroundColor: themeAccent }}
          >
            Browse Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFAF2] text-[#231B1E]">
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href={`/s/${tenant.subdomain}`} className="p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-bold text-sm sm:text-base text-slate-900">Checkout — {tenant.storeName}</h1>
              <p className="text-xs text-slate-500">{itemCount} {itemCount === 1 ? "item" : "items"}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-red-600 hover:underline"
          >
            Clear Bag
          </button>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 flex-1">
        {error && (
          <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm rounded-xl flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Order Summary */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 divide-y divide-slate-100 shadow-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-3">
              Order Summary
            </h2>
            {items.map((item) => (
              <div key={item.productId} className="py-3 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-xs sm:text-sm text-slate-900 truncate">
                    {item.name}
                  </h3>
                  <p className="text-xs font-bold text-slate-700 mt-0.5">
                    Rs {(item.price * item.qty).toLocaleString("en-PK")}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-slate-100 rounded-lg p-0.5">
                    <button
                      type="button"
                      onClick={() => updateQty(item.productId, item.qty - 1)}
                      className="w-6 h-6 rounded-md bg-white shadow-xs flex items-center justify-center text-slate-700"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-slate-900">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.productId, item.qty + 1)}
                      disabled={item.qty >= item.stock}
                      className="w-6 h-6 rounded-md bg-white shadow-xs flex items-center justify-center text-slate-700 disabled:opacity-40"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

            <div className="pt-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 block">Total Payable (COD)</span>
                <span className="text-lg font-bold text-slate-950">
                  Rs {total.toLocaleString("en-PK")}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-full flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5" /> Cash on Delivery
              </span>
            </div>
          </div>

          {/* Checkout Form */}
          <form onSubmit={handlePlaceCodOrder} className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Delivery Information
            </h2>

            {isRestaurant && (
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setOrderType("delivery")}
                  className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                    orderType === "delivery" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                  }`}
                >
                  Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType("pickup")}
                  className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                    orderType === "pickup" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                  }`}
                >
                  Pickup
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="customerName" className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  id="customerName"
                  type="text"
                  placeholder="Ali Ahmed"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label htmlFor="customerPhone" className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number *
                </label>
                <input
                  id="customerPhone"
                  type="tel"
                  placeholder="0300 1234567"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            {orderType === "delivery" ? (
              <div>
                <label htmlFor="customerAddress" className="block text-xs font-semibold text-slate-700 mb-1">
                  Complete Delivery Address *
                </label>
                <textarea
                  id="customerAddress"
                  rows={2}
                  placeholder="House, Street, Area, City"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            ) : (
              <div>
                <label htmlFor="pickupTime" className="block text-xs font-semibold text-slate-700 mb-1">
                  Expected Pickup Time *
                </label>
                <input
                  id="pickupTime"
                  type="text"
                  placeholder="e.g. Today at 7:30 PM"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            )}

            <div>
              <label htmlFor="notes" className="block text-xs font-semibold text-slate-700 mb-1">
                Order Notes (Optional)
              </label>
              <input
                id="notes"
                type="text"
                placeholder="Any delivery landmark or special instructions"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div className="pt-2 space-y-2.5">
              {cleanWhatsapp && (
                <button
                  type="button"
                  onClick={handleOrderOnWhatsApp}
                  className="w-full py-3.5 px-4 rounded-xl text-white bg-[#25D366] hover:bg-[#1ebe5d] font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Send Order on WhatsApp</span>
                </button>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl text-white font-semibold text-sm transition-opacity shadow-xs flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-50"
                style={{ backgroundColor: themeAccent }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Placing order...</span>
                  </>
                ) : (
                  <span>Confirm Cash on Delivery Order</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
