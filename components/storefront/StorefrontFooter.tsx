"use client";

import { Tenant } from "@prisma/client";
import { MapPin, Clock, Phone, Mail, MessageCircle, Instagram, Facebook } from "lucide-react";
import { toWhatsAppDigits } from "@/lib/phone";

export default function StorefrontFooter({
  tenant,
  dark = false,
}: {
  tenant: Tenant;
  dark?: boolean;
}) {
  const cleanWa = toWhatsAppDigits(tenant.whatsapp);
  const hasContactDetails =
    tenant.address ||
    tenant.city ||
    tenant.openingHours ||
    tenant.phone ||
    tenant.email ||
    tenant.socialInstagram ||
    tenant.socialFacebook ||
    cleanWa;

  return (
    <footer
      className={`border-t transition-colors ${
        dark
          ? "bg-zinc-950 border-zinc-800 text-zinc-400"
          : "bg-[#FDFAF2] border-[#EAD5DC] text-[#5A474D]"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {hasContactDetails && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-current/10">
            <div className="space-y-2">
              <h3 className={`text-sm font-bold ${dark ? "text-white" : "text-slate-900"}`}>
                {tenant.storeName}
              </h3>
              {tenant.description && (
                <p className="text-xs leading-relaxed max-w-sm opacity-80">
                  {tenant.description}
                </p>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <h4 className={`font-semibold uppercase tracking-wider text-[11px] ${dark ? "text-zinc-300" : "text-slate-800"}`}>
                Store Information
              </h4>
              {(tenant.address || tenant.city) && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-70" />
                  <span>
                    {[tenant.address, tenant.city].filter(Boolean).join(", ")}
                  </span>
                </div>
              )}
              {tenant.openingHours && (
                <div className="flex items-start gap-2">
                  <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-70" />
                  <span>{tenant.openingHours}</span>
                </div>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <h4 className={`font-semibold uppercase tracking-wider text-[11px] ${dark ? "text-zinc-300" : "text-slate-800"}`}>
                Direct Contact
              </h4>
              {cleanWa && (
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                  <span>WhatsApp Support</span>
                </a>
              )}
              {tenant.phone && (
                <a href={`tel:${tenant.phone}`} className="flex items-center gap-2 hover:underline">
                  <Phone className="w-3.5 h-3.5 shrink-0 opacity-70" />
                  <span>{tenant.phone}</span>
                </a>
              )}
              {tenant.email && (
                <a href={`mailto:${tenant.email}`} className="flex items-center gap-2 hover:underline">
                  <Mail className="w-3.5 h-3.5 shrink-0 opacity-70" />
                  <span>{tenant.email}</span>
                </a>
              )}
              {(tenant.socialInstagram || tenant.socialFacebook) && (
                <div className="flex items-center gap-3 pt-1">
                  {tenant.socialInstagram && (
                    <a
                      href={tenant.socialInstagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      <Instagram className="w-3.5 h-3.5" />
                      <span>Instagram</span>
                    </a>
                  )}
                  {tenant.socialFacebook && (
                    <a
                      href={tenant.socialFacebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      <Facebook className="w-3.5 h-3.5" />
                      <span>Facebook</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs opacity-75">
          <p>© {new Date().getFullYear()} {tenant.storeName}. Cash on Delivery across Pakistan.</p>
          <p className="text-[11px]">Powered by Zeylo</p>
        </div>
      </div>
    </footer>
  );
}
