"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Order } from "@prisma/client";
import {
  ArrowLeft,
  Phone,
  MessageCircle,
  Truck,
  CheckCircle,
  XCircle,
  Loader2,
  AlertCircle,
  Clock,
  MapPin,
  FileText,
} from "lucide-react";
import { toWhatsAppDigits } from "@/lib/phone";

type OrderItem = {
  productId: string;
  name: string;
  price: number;
  qty: number;
};

export default function OrderDetailClient({ order: initialOrder }: { order: Order }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order>(initialOrder);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const items = (order.items as OrderItem[]) || [];
  const normalizedPhone = toWhatsAppDigits(order.customerPhone);

  const handleUpdateStatus = async (newStatus: string) => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update status");
      }

      setOrder(data.order);
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Error updating status");
      }
    } finally {
      setLoading(false);
    }
  };

  const getWaUrl = () => {
    const text = `Salam ${order.customerName}! Regarding your order #${order.id.slice(-5).toUpperCase()} from our store...`;
    return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/orders"
            className="p-1.5 -ml-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Order #{order.id.slice(-6).toUpperCase()}
            </h2>
            <p className="text-[11px] text-slate-500">
              {new Date(order.createdAt).toLocaleString("en-PK", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>
        </div>

        {/* Current status tag */}
        <span
          className={`text-xs font-bold px-3 py-1 rounded-full capitalize ${
            order.status === "delivered"
              ? "bg-emerald-100 text-emerald-800"
              : order.status === "shipped"
              ? "bg-purple-100 text-purple-800"
              : order.status === "confirmed"
              ? "bg-blue-100 text-blue-800"
              : order.status === "pending"
              ? "bg-amber-100 text-amber-800"
              : "bg-slate-200 text-slate-600"
          }`}
        >
          {order.status}
        </span>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-5 space-y-4">
      {/* State Machine Action Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Order Actions
        </h3>

        {order.status === "pending" && (
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleUpdateStatus("confirmed")}
              disabled={loading}
              className="py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
              <span>Confirm Order</span>
            </button>
            <button
              onClick={() => handleUpdateStatus("cancelled")}
              disabled={loading}
              className="py-2.5 px-3 bg-white border border-red-300 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Cancel Order</span>
            </button>
          </div>
        )}

        {order.status === "confirmed" && (
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleUpdateStatus("shipped")}
              disabled={loading}
              className="py-2.5 px-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Truck className="w-3.5 h-3.5" />}
              <span>Mark as Shipped</span>
            </button>
            <button
              onClick={() => handleUpdateStatus("cancelled")}
              disabled={loading}
              className="py-2.5 px-3 bg-white border border-red-300 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Cancel Order</span>
            </button>
          </div>
        )}

        {order.status === "shipped" && (
          <button
            onClick={() => handleUpdateStatus("delivered")}
            disabled={loading}
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            <span>Mark as Delivered (COD Collected)</span>
          </button>
        )}

        {order.status === "delivered" && (
          <div className="py-2.5 px-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl text-center flex items-center justify-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>Order Completed & Delivered</span>
          </div>
        )}

        {order.status === "cancelled" && (
          <div className="py-2.5 px-3 bg-slate-100 text-slate-600 text-xs font-semibold rounded-xl text-center">
            This order has been cancelled
          </div>
        )}
      </div>

      {/* Customer Info Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Customer & Delivery
        </h3>

        <div className="space-y-2 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Customer Name</span>
            <span className="font-bold text-slate-900 text-sm">{order.customerName}</span>
          </div>

          <div>
            <span className="text-slate-400 block text-[11px]">Contact Number</span>
            <span className="font-semibold text-slate-900">{order.customerPhone}</span>
          </div>

          {order.customerAddress && (
            <div>
              <span className="text-slate-400 block text-[11px]">Address</span>
              <span className="text-slate-800 font-medium">{order.customerAddress}</span>
            </div>
          )}

          {order.notes && (
            <div>
              <span className="text-slate-400 block text-[11px]">Instructions / Notes</span>
              <span className="text-slate-800 italic">{order.notes}</span>
            </div>
          )}
        </div>

        {/* Contact Customer Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
          <a
            href={`tel:${order.customerPhone}`}
            className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-slate-600" />
            <span>Call Customer</span>
          </a>

          <a
            href={getWaUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 border border-emerald-200 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
      </div>

      {/* Items Ordered Card */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Order Items ({items.length})
        </h3>

        <div className="divide-y divide-slate-100">
          {items.map((item, idx) => (
            <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-slate-900 block">{item.name}</span>
                <span className="text-slate-500">
                  {item.qty} × Rs {item.price.toLocaleString("en-PK")}
                </span>
              </div>
              <span className="font-bold text-slate-900">
                Rs {(item.price * item.qty).toLocaleString("en-PK")}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">Total COD Amount:</span>
          <span className="text-base font-extrabold text-slate-900">
            Rs {order.total.toLocaleString("en-PK")}
          </span>
        </div>
      </div>
      </div>
    </div>
  );
}
