"use client";

import { MessageCircle } from "lucide-react";
import { toWhatsAppDigits } from "@/lib/phone";

export default function WhatsAppFloat({
  whatsapp,
  storeName,
  hasBottomBar = false,
}: {
  whatsapp?: string | null;
  storeName: string;
  hasBottomBar?: boolean;
}) {
  const clean = toWhatsAppDigits(whatsapp);
  if (!clean) return null;

  const text = `Salam! I am browsing ${storeName} and would like to inquire.`;
  const url = `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className={`fixed right-4 sm:right-6 z-40 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-3.5 py-3 rounded-full shadow-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95 ${
        hasBottomBar ? "bottom-24 sm:bottom-20" : "bottom-5 sm:bottom-6"
      }`}
    >
      <MessageCircle className="w-5 h-5 fill-white text-white shrink-0" />
      <span className="hidden sm:inline text-xs font-semibold pr-0.5">WhatsApp</span>
    </a>
  );
}
