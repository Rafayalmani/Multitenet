"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Tenant } from "@prisma/client";
import {
  Camera,
  Upload,
  Check,
  Loader2,
  AlertCircle,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Info,
} from "lucide-react";
import { WEBSITE_TEMPLATES, getTemplateSpec } from "@/components/storefront/template-catalog";

const PRESET_COLORS = [
  { name: "Charcoal Black", hex: "#18181b" },
  { name: "Baby Rose Pink", hex: "#e18299" },
  { name: "Dusty Mauve", hex: "#b86b7e" },
  { name: "Light Red", hex: "#dc2626" },
  { name: "Terracotta", hex: "#c2410c" },
  { name: "Warm Amber", hex: "#d97706" },
];

export default function SettingsForm({ tenant }: { tenant: Tenant }) {
  const router = useRouter();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const [storeName, setStoreName] = useState(tenant.storeName);
  const [templateId, setTemplateId] = useState(tenant.templateId || "clothing_cream");
  const [heroImageStyle, setHeroImageStyle] = useState<"front" | "background">(
    tenant.heroImageStyle === "background" ? "background" : "front"
  );
  const [themeColor, setThemeColor] = useState(tenant.themeColor || "#18181b");
  const [tagline, setTagline] = useState(tenant.tagline || "");
  const [heroBadge, setHeroBadge] = useState(tenant.heroBadge || "");
  const [heroCtaText, setHeroCtaText] = useState(tenant.heroCtaText || "");
  const [announcement, setAnnouncement] = useState(tenant.announcement || "");
  const [description, setDescription] = useState(tenant.description || "");
  const [whatsapp, setWhatsapp] = useState(tenant.whatsapp || "");
  const [email, setEmail] = useState(tenant.email || "");
  const [phone, setPhone] = useState(tenant.phone || "");
  const [city, setCity] = useState(tenant.city || "");
  const [address, setAddress] = useState(tenant.address || "");
  const [openingHours, setOpeningHours] = useState(tenant.openingHours || "");
  const [socialInstagram, setSocialInstagram] = useState(tenant.socialInstagram || "");
  const [socialFacebook, setSocialFacebook] = useState(tenant.socialFacebook || "");
  const [logoUrl, setLogoUrl] = useState<string | null>(tenant.logoUrl || null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(tenant.bannerUrl || null);

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "zelyo.site";

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "logo" | "banner"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (target === "logo") setUploadingLogo(true);
    else setUploadingBanner(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      if (target === "logo") setLogoUrl(data.url);
      else setBannerUrl(data.url);
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to upload image",
      });
    } finally {
      if (target === "logo") setUploadingLogo(false);
      else setUploadingBanner(false);
    }
  };

  const handlePickTemplate = (tplId: string) => {
    const spec = getTemplateSpec(tplId);
    setTemplateId(spec.id);
    setThemeColor(spec.defaultColor);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/tenants/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: storeName.trim(),
          templateId,
          heroImageStyle,
          themeColor,
          tagline: tagline.trim() || null,
          heroBadge: heroBadge.trim() || null,
          heroCtaText: heroCtaText.trim() || null,
          announcement: announcement.trim() || null,
          description: description.trim() || null,
          whatsapp: whatsapp.trim() || null,
          email: email.trim() || null,
          phone: phone.trim() || null,
          city: city.trim() || null,
          address: address.trim() || null,
          openingHours: openingHours.trim() || null,
          socialInstagram: socialInstagram.trim() || null,
          socialFacebook: socialFacebook.trim() || null,
          logoUrl,
          bannerUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      setMessage({ type: "success", text: "Website design and settings saved." });
      router.refresh();
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save settings",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#111111]">Design &amp; Settings</h2>
          <p className="text-xs sm:text-sm text-zinc-500">
            Switch your storefront design, choose front/background hero placement, and upload high-resolution images
          </p>
        </div>

        <a
          href={`/s/${tenant.subdomain}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-zinc-300 hover:bg-[#FAF8F5] text-xs font-semibold text-[#111111] shrink-0"
        >
          <Globe className="w-3.5 h-3.5 text-zinc-700" />
          <span className="font-mono">{tenant.subdomain}.{rootDomain}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {message && (
        <div
          className={`p-3.5 text-xs sm:text-sm rounded-xl flex items-center gap-2 border ${
            message.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {message.type === "success" ? (
            <Check className="w-4 h-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 space-y-5 shadow-xs">
            <h3 className="font-serif text-base font-bold text-[#111111]">Brand Logo &amp; Hero Image</h3>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-zinc-200 flex items-start gap-2 text-[11px] text-zinc-600">
              <Info className="w-4 h-4 text-[#18181B] shrink-0 mt-0.5" />
              <span>
                Use sharp, high-quality images for best results: Hero Banner{" "}
                <strong>1600 × 900 px</strong> (or 1200 × 800 px), Logo{" "}
                <strong>512 × 512 px</strong> square.
              </span>
            </div>

            {/* Hero Image Placement Toggle */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-2">
                Hero Image Placement (Mobile &amp; Desktop)
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setHeroImageStyle("front")}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    heroImageStyle === "front"
                      ? "border-[#18181B] bg-[#FAF8F5] ring-2 ring-[#18181B]"
                      : "border-zinc-200 hover:border-zinc-400"
                  }`}
                >
                  <span className="font-bold text-xs text-[#111111] block">Front Showcase</span>
                  <span className="text-[11px] text-zinc-500 block mt-0.5">
                    Framed beside headline
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setHeroImageStyle("background")}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    heroImageStyle === "background"
                      ? "border-[#18181B] bg-[#FAF8F5] ring-2 ring-[#18181B]"
                      : "border-zinc-200 hover:border-zinc-400"
                  }`}
                >
                  <span className="font-bold text-xs text-[#111111] block">Background Cover</span>
                  <span className="text-[11px] text-zinc-500 block mt-0.5">
                    Full-bleed behind text
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-2">
                Hero Section Photo (Recommended: 1600 × 900 px)
              </label>
              <input
                ref={bannerInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => handleImageUpload(e, "banner")}
                className="hidden"
              />
              <div
                onClick={() => bannerInputRef.current?.click()}
                className="aspect-[16/10] w-full rounded-2xl border-2 border-dashed border-zinc-300 hover:border-[#18181B] bg-[#FAF8F5] flex items-center justify-center cursor-pointer overflow-hidden"
              >
                {bannerUrl ? (
                  <img
                    src={bannerUrl}
                    alt="Hero Banner"
                    className="w-full h-full object-cover object-center"
                  />
                ) : uploadingBanner ? (
                  <Loader2 className="w-6 h-6 text-[#18181B] animate-spin" />
                ) : (
                  <div className="text-center p-4 text-zinc-500">
                    <ImageIcon className="w-7 h-7 mx-auto mb-1.5" />
                    <span className="text-xs font-semibold block text-[#111111]">Upload Custom Hero Image</span>
                    <span className="text-[11px] text-zinc-400">1600 × 900 px JPG, PNG or WebP (max 5MB)</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => bannerInputRef.current?.click()}
                  disabled={uploadingBanner}
                  className="px-3.5 py-1.5 bg-[#FAF8F5] hover:bg-zinc-200/70 border border-zinc-300 text-[#111111] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{bannerUrl ? "Replace Hero Image" : "Upload Hero Image"}</span>
                </button>
                {bannerUrl && (
                  <button type="button" onClick={() => setBannerUrl(null)} className="text-xs text-red-600 hover:underline">
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-200">
              <label className="block text-xs font-semibold text-zinc-700 mb-2">
                Logo (Recommended: 512 × 512 px square)
              </label>
              <div className="flex items-center gap-4">
                <div
                  onClick={() => logoInputRef.current?.click()}
                  className="w-20 h-20 rounded-xl border-2 border-dashed border-zinc-300 hover:border-[#18181B] bg-[#FAF8F5] flex items-center justify-center cursor-pointer overflow-hidden shrink-0"
                >
                  {logoUrl ? (
                    <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                  ) : uploadingLogo ? (
                    <Loader2 className="w-5 h-5 text-[#18181B] animate-spin" />
                  ) : (
                    <Camera className="w-6 h-6 text-zinc-400" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleImageUpload(e, "logo")}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    disabled={uploadingLogo}
                    className="px-3.5 py-1.5 bg-[#FAF8F5] hover:bg-zinc-200/70 border border-zinc-300 text-[#111111] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{logoUrl ? "Change Logo" : "Upload Logo"}</span>
                  </button>
                  {logoUrl && (
                    <button type="button" onClick={() => setLogoUrl(null)} className="block text-xs text-red-600 hover:underline">
                      Remove logo
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 space-y-5 shadow-xs">
            <h3 className="font-serif text-base font-bold text-[#111111]">Website Design &amp; Accent Theme</h3>

            <div className="grid grid-cols-1 gap-2.5">
              {WEBSITE_TEMPLATES.map((tpl) => {
                const selected = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handlePickTemplate(tpl.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      selected
                        ? "border-[#18181B] bg-[#FAF8F5] ring-2 ring-[#18181B]"
                        : "border-zinc-200 hover:border-zinc-400"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif font-bold text-sm text-[#111111]">{tpl.name}</span>
                      <div className="flex items-center gap-1">
                        {tpl.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-3 h-3 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-zinc-500 block mt-0.5">
                      {tpl.businessTypes}
                    </span>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-2">Storefront Accent Color</label>
              <div className="flex flex-wrap items-center gap-2.5">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.name}
                    onClick={() => setThemeColor(c.hex)}
                    className={`w-7 h-7 rounded-full border border-zinc-300 flex items-center justify-center transition-transform ${
                      themeColor.toLowerCase() === c.hex.toLowerCase()
                        ? "ring-2 ring-offset-2 ring-[#18181B] scale-110"
                        : ""
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {themeColor.toLowerCase() === c.hex.toLowerCase() && (
                      <Check className="w-3.5 h-3.5 text-white" />
                    )}
                  </button>
                ))}
                <input
                  type="color"
                  value={themeColor}
                  onChange={(e) => setThemeColor(e.target.value)}
                  className="w-8 h-8 rounded-lg border border-zinc-300 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <h3 className="font-serif text-base font-bold text-[#111111]">Hero Copy &amp; Business Details</h3>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Business Name</label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Hero Headline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Hero Badge / Ribbon</label>
              <input
                type="text"
                value={heroBadge}
                onChange={(e) => setHeroBadge(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Hero Button Text</label>
              <input
                type="text"
                value={heroCtaText}
                onChange={(e) => setHeroCtaText(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Announcement Strip</label>
            <input
              type="text"
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">About Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-200">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">WhatsApp Orders Number</label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="0300 1234567"
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Business Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Public Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Opening Hours</label>
              <input
                type="text"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Instagram URL</label>
              <input
                type="text"
                value={socialInstagram}
                onChange={(e) => setSocialInstagram(e.target.value)}
                placeholder="https://instagram.com/..."
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Facebook URL</label>
              <input
                type="text"
                value={socialFacebook}
                onChange={(e) => setSocialFacebook(e.target.value)}
                placeholder="https://facebook.com/..."
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
              />
            </div>
          </div>

          <div className="pt-3">
            <button
              type="submit"
              disabled={saving || uploadingLogo || uploadingBanner}
              className="w-full py-3.5 px-4 bg-[#18181B] hover:bg-zinc-800 text-white font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save Website Design &amp; Settings</span>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
