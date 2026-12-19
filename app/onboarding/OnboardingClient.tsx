"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Globe,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Upload,
  Camera,
  Plus,
  Trash2,
  MessageCircle,
  ExternalLink,
  Image as ImageIcon,
  Monitor,
  Smartphone,
  Info,
} from "lucide-react";
import { slugifySubdomain, validateSubdomain } from "@/lib/subdomain";
import { WEBSITE_TEMPLATES, getTemplateSpec } from "@/components/storefront/template-catalog";
import TemplateLayoutPreview from "@/components/storefront/TemplateLayoutPreview";
import ZelyoMark from "@/components/ZelyoMark";

const PAKISTANI_CITIES = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Peshawar",
  "Multan",
  "Sialkot",
  "Gujranwala",
  "Quetta",
  "Hyderabad",
];

const ACCENT_PALETTE = [
  { name: "Charcoal Black", hex: "#18181b" },
  { name: "Baby Rose Pink", hex: "#e18299" },
  { name: "Dusty Mauve", hex: "#b86b7e" },
  { name: "Light Red", hex: "#dc2626" },
  { name: "Terracotta", hex: "#c2410c" },
  { name: "Warm Amber", hex: "#d97706" },
  { name: "Slate Grey", hex: "#3f3f46" },
];

type DraftProduct = {
  tempId: string;
  name: string;
  price: string;
  stock: string;
  category: string;
  description: string;
  imageUrl: string | null;
};

export default function OnboardingClient({
  initialTemplate,
  userEmail,
}: {
  initialTemplate: string;
  userEmail: string;
}) {
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "zelyo.site";
  const initialSpec = getTemplateSpec(initialTemplate);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">("desktop");

  // Step 1: Brand Identity + Website Template
  const [storeName, setStoreName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [subdomainEdited, setSubdomainEdited] = useState(false);
  const [city, setCity] = useState("Lahore");
  const [whatsapp, setWhatsapp] = useState("");
  const [publicEmail, setPublicEmail] = useState(userEmail);
  const [address, setAddress] = useState("");
  const [openingHours, setOpeningHours] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState(initialSpec.id);
  const [themeColor, setThemeColor] = useState(initialSpec.defaultColor);

  // Step 2: Hero Image (Front vs Background), Logo & Details
  const [heroImageStyle, setHeroImageStyle] = useState<"front" | "background">("front");
  const [tagline, setTagline] = useState(initialSpec.defaultTagline);
  const [heroBadge, setHeroBadge] = useState(initialSpec.defaultBadge);
  const [heroCtaText, setHeroCtaText] = useState(initialSpec.defaultCta);
  const [announcement, setAnnouncement] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const [socialInstagram, setSocialInstagram] = useState("");
  const [socialFacebook, setSocialFacebook] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Step 3: Original Products
  const [draftProducts, setDraftProducts] = useState<DraftProduct[]>([]);
  const [pName, setPName] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pStock, setPStock] = useState("20");
  const [pCategory, setPCategory] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pImageUrl, setPImageUrl] = useState<string | null>(null);
  const [uploadingProductImg, setUploadingProductImg] = useState(false);
  const productImgInputRef = useRef<HTMLInputElement>(null);

  // Validation & Submission
  const [availability, setAvailability] = useState<"idle" | "checking" | "available" | "unavailable">("idle");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdTenant, setCreatedTenant] = useState<{ subdomain: string; storeName: string } | null>(null);

  const handleStoreNameChange = (val: string) => {
    setStoreName(val);
    if (!subdomainEdited) {
      setSubdomain(slugifySubdomain(val));
    }
  };

  const handleSubdomainChange = (val: string) => {
    setSubdomainEdited(true);
    setSubdomain(val.toLowerCase().replace(/[^a-z0-9-]/g, ""));
  };

  useEffect(() => {
    if (!subdomain) {
      setValidationError(null);
      setAvailability("idle");
      return;
    }

    const validation = validateSubdomain(subdomain);
    if (!validation.valid) {
      setValidationError(validation.error || "Invalid address");
      setAvailability("unavailable");
      return;
    }

    setValidationError(null);
    setAvailability("checking");

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/tenants/check-subdomain?subdomain=${encodeURIComponent(subdomain)}`);
        const data = await res.json();
        if (data.available) {
          setAvailability("available");
          setValidationError(null);
        } else {
          setAvailability("unavailable");
          setValidationError(data.error || "Address already taken");
        }
      } catch {
        setAvailability("idle");
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [subdomain]);

  const uploadImageFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Image upload failed");
    return data.url as string;
  };

  const handleUploadAsset = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "logo" | "banner" | "product"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (target === "logo") setUploadingLogo(true);
    if (target === "banner") setUploadingBanner(true);
    if (target === "product") setUploadingProductImg(true);

    try {
      const url = await uploadImageFile(file);
      if (target === "logo") setLogoUrl(url);
      if (target === "banner") setBannerUrl(url);
      if (target === "product") setPImageUrl(url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      if (target === "logo") setUploadingLogo(false);
      if (target === "banner") setUploadingBanner(false);
      if (target === "product") setUploadingProductImg(false);
    }
  };

  const handleSelectTemplate = (tplId: string) => {
    const spec = getTemplateSpec(tplId);
    setSelectedTemplate(spec.id);
    setThemeColor(spec.defaultColor);
    setTagline(spec.defaultTagline);
    setHeroBadge(spec.defaultBadge);
    setHeroCtaText(spec.defaultCta);
  };

  const handleAddDraftProduct = () => {
    setError(null);
    const cleanName = pName.trim();
    const numericPrice = parseInt(pPrice, 10);
    if (!cleanName) {
      setError("Enter a product or menu item name before adding.");
      return;
    }
    if (isNaN(numericPrice) || numericPrice < 0) {
      setError("Enter a valid PKR price (whole number).");
      return;
    }

    setDraftProducts((prev) => [
      ...prev,
      {
        tempId: `${Date.now()}-${Math.random()}`,
        name: cleanName,
        price: String(numericPrice),
        stock: pStock || "20",
        category: pCategory.trim(),
        description: pDesc.trim(),
        imageUrl: pImageUrl,
      },
    ]);

    setPName("");
    setPPrice("");
    setPStock("20");
    setPCategory("");
    setPDesc("");
    setPImageUrl(null);
  };

  const handleCreateWebsite = async () => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/tenants/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: storeName.trim(),
          subdomain: subdomain.trim(),
          templateId: selectedTemplate,
          themeColor,
          heroImageStyle,
          tagline: tagline.trim() || undefined,
          heroBadge: heroBadge.trim() || undefined,
          heroCtaText: heroCtaText.trim() || undefined,
          description: description.trim() || undefined,
          announcement: announcement.trim() || undefined,
          logoUrl,
          bannerUrl,
          whatsapp: whatsapp.trim() || undefined,
          email: publicEmail.trim() || undefined,
          city,
          address: address.trim() || undefined,
          openingHours: openingHours.trim() || undefined,
          socialInstagram: socialInstagram.trim() || undefined,
          socialFacebook: socialFacebook.trim() || undefined,
          initialProducts: draftProducts.map((p) => ({
            name: p.name,
            price: parseInt(p.price, 10),
            stock: parseInt(p.stock, 10) || 20,
            category: p.category || undefined,
            description: p.description || undefined,
            imageUrl: p.imageUrl,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create website");

      setCreatedTenant({
        subdomain: data.tenant.subdomain,
        storeName: data.tenant.storeName,
      });
      setStep(4);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to launch website");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#111111] flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 px-4 sm:px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 font-serif font-bold text-lg text-[#111111]">
            <div className="w-8 h-8 rounded-lg bg-[#18181B] text-white flex items-center justify-center font-mono text-xs">
               <ZelyoMark />
            </div>
            <span>Zeylo Setup</span>
          </Link>

          {step < 4 && (
            <span className="text-xs font-mono font-semibold text-zinc-500">
              Step {step} of 3
            </span>
          )}
        </div>
      </header>

      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 flex-1">
        {step < 4 && (
          <div className="mb-6">
            <div className="grid grid-cols-3 gap-2 text-[11px] font-semibold text-zinc-400 mb-2">
              <span className={step >= 1 ? "text-[#111111]" : ""}>1. Brand &amp; Template</span>
              <span className={step >= 2 ? "text-[#111111]" : ""}>2. Hero, Images &amp; Story</span>
              <span className={step >= 3 ? "text-[#111111]" : ""}>3. Original Products</span>
            </div>
            <div className="w-full bg-zinc-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-[#18181B] h-full transition-all duration-300"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm rounded-xl flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {step === 4 && createdTenant ? (
          <div className="max-w-lg mx-auto bg-white rounded-3xl border border-zinc-200 p-6 sm:p-10 text-center space-y-5 shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-[#FAF8F5] border border-zinc-200 text-[#18181B] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 font-semibold">
                Website Published
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                {createdTenant.storeName} is Live
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1.5">
                Share your website link to receive orders via WhatsApp and Cash on Delivery.
              </p>
            </div>

            <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-zinc-200">
              <span className="text-[10px] uppercase font-mono text-zinc-400 block mb-1">
                Public Store Link
              </span>
              <a
                href={`/s/${createdTenant.subdomain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono font-bold text-sm text-[#111111] hover:underline inline-flex items-center gap-1.5"
              >
                <span>{createdTenant.subdomain}.{rootDomain}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="space-y-2.5 pt-2">
              <a
                href={`/s/${createdTenant.subdomain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 bg-[#18181B] hover:bg-zinc-800 text-white font-semibold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2"
              >
                <span>Open Live Website</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Check out our website: https://${createdTenant.subdomain}.${rootDomain}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Share Link on WhatsApp</span>
              </a>

              <Link
                href="/dashboard"
                className="w-full py-3 px-4 bg-[#FAF8F5] hover:bg-zinc-200/70 border border-zinc-300 text-[#111111] font-semibold rounded-xl text-xs sm:text-sm block text-center"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Builder Form */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-zinc-200 p-5 sm:p-8 shadow-xs">
              {/* STEP 1: Brand Info + Website Template Together */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#111111]">
                      Brand Details &amp; Website Template
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                      Enter your business details and pick your website design — watch your live preview update instantly.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Business / Brand Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Saffron Grill or Lilypad Nails"
                      value={storeName}
                      onChange={(e) => handleStoreNameChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Website Subdomain *
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        placeholder="yourbrand"
                        value={subdomain}
                        onChange={(e) => handleSubdomainChange(e.target.value)}
                        className="w-full pl-3.5 pr-28 py-2.5 border border-zinc-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                      />
                      <span className="absolute right-3.5 text-xs font-mono text-zinc-400">
                        .{rootDomain}
                      </span>
                    </div>

                    <div className="mt-2 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-zinc-500 truncate">
                        <Globe className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-mono font-semibold text-[#111111] truncate">
                          {subdomain || "yourbrand"}.{rootDomain}
                        </span>
                      </div>

                      {availability === "checking" && (
                        <span className="text-zinc-400 flex items-center gap-1">
                          <Loader2 className="w-3 h-3 animate-spin" /> checking
                        </span>
                      )}
                      {availability === "available" && (
                        <span className="text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Available
                        </span>
                      )}
                      {availability === "unavailable" && validationError && (
                        <span className="text-red-600 text-[11px] font-medium truncate max-w-[200px]">
                          {validationError}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">City</label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                      >
                        {PAKISTANI_CITIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        WhatsApp Number (for Orders) *
                      </label>
                      <input
                        type="tel"
                        placeholder="0300 1234567"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                      />
                    </div>
                  </div>

                  {/* Website Template Selection Asked Together With Brand Info */}
                  <div className="pt-3 border-t border-zinc-200 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700">
                        Choose Website Template *
                      </label>
                      <p className="text-[11px] text-zinc-500">
                        Select the website design built for your business type.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5">
                      {WEBSITE_TEMPLATES.map((tpl) => {
                        const isSelected = selectedTemplate === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => handleSelectTemplate(tpl.id)}
                            className={`text-left p-3.5 rounded-2xl border transition-all ${
                              isSelected
                                ? "border-[#18181B] bg-[#FAF8F5] ring-2 ring-[#18181B]"
                                : "border-zinc-200 bg-white hover:border-zinc-400"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-2">
                                <span className="font-serif font-bold text-sm text-[#111111]">
                                  {tpl.name}
                                </span>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700">
                                  {tpl.badge}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                {tpl.swatches.map((hex) => (
                                  <span
                                    key={hex}
                                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-[11px] text-zinc-600">{tpl.businessTypes}</p>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-2">
                      <label className="block text-xs font-semibold text-zinc-700 mb-2">
                        Accent Color
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        {ACCENT_PALETTE.map((c) => (
                          <button
                            key={c.hex}
                            type="button"
                            title={c.name}
                            onClick={() => setThemeColor(c.hex)}
                            className={`w-6 h-6 rounded-full border border-zinc-300 transition-transform ${
                              themeColor.toLowerCase() === c.hex.toLowerCase()
                                ? "ring-2 ring-offset-2 ring-[#18181B] scale-110"
                                : ""
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                        <input
                          type="color"
                          value={themeColor}
                          onChange={(e) => setThemeColor(e.target.value)}
                          className="w-7 h-7 rounded border border-zinc-300 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!storeName.trim() || availability !== "available" || !whatsapp.trim()}
                    onClick={() => setStep(2)}
                    className="w-full py-3.5 px-4 bg-[#18181B] hover:bg-zinc-800 text-white font-semibold rounded-xl text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <span>Next: Hero Image &amp; Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 2: Hero Image Placement (Front vs Background), High-Res Guidance & Copy */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#111111]">
                      Hero Image, Logo &amp; Brand Details
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                      Upload crisp high-resolution photos and choose whether your hero photo sits in the background or front showcase.
                    </p>
                  </div>

                  {/* High Quality Image Guidance Notice */}
                  <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-zinc-200 flex items-start gap-2.5 text-xs text-zinc-700">
                    <Info className="w-4 h-4 text-[#18181B] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold text-[#111111]">Always use sharp, high-resolution images</p>
                      <p className="text-[11px] text-zinc-600">
                        Hero Banner: <strong>1600 × 900 px</strong> (or 1200 × 800 px) • Logo: <strong>512 × 512 px</strong> square PNG/JPG.
                        Don&apos;t have photos ready right now? You can upload or change them anytime later in{" "}
                        <strong>Dashboard → Design &amp; Settings</strong>.
                      </p>
                    </div>
                  </div>

                  {/* Hero Image Placement Toggle: Front vs Background */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-2">
                      Hero Image Placement (Mobile &amp; Desktop)
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setHeroImageStyle("front")}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          heroImageStyle === "front"
                            ? "border-[#18181B] bg-[#FAF8F5] ring-2 ring-[#18181B]"
                            : "border-zinc-200 bg-white hover:border-zinc-400"
                        }`}
                      >
                        <span className="font-bold text-xs text-[#111111] block">Front Showcase Card</span>
                        <span className="text-[11px] text-zinc-500 block mt-0.5">
                          Image framed cleanly beside headline on desktop &amp; top on phone
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setHeroImageStyle("background")}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          heroImageStyle === "background"
                            ? "border-[#18181B] bg-[#FAF8F5] ring-2 ring-[#18181B]"
                            : "border-zinc-200 bg-white hover:border-zinc-400"
                        }`}
                      >
                        <span className="font-bold text-xs text-[#111111] block">Full Background Cover</span>
                        <span className="text-[11px] text-zinc-500 block mt-0.5">
                          Image fills entire hero section behind headline with readable overlay
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        Hero Banner Image (1600 × 900 px)
                      </label>
                      <input
                        ref={bannerInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => handleUploadAsset(e, "banner")}
                        className="hidden"
                      />
                      <div
                        onClick={() => bannerInputRef.current?.click()}
                        className="aspect-[16/10] w-full rounded-2xl border-2 border-dashed border-zinc-300 hover:border-[#18181B] bg-[#FAF8F5] flex flex-col items-center justify-center cursor-pointer overflow-hidden"
                      >
                        {bannerUrl ? (
                          <img src={bannerUrl} alt="Hero Banner" className="w-full h-full object-cover object-center" />
                        ) : uploadingBanner ? (
                          <Loader2 className="w-6 h-6 text-[#18181B] animate-spin" />
                        ) : (
                          <div className="text-center p-3 text-zinc-500">
                            <ImageIcon className="w-6 h-6 mx-auto mb-1" />
                            <span className="text-xs font-semibold block text-[#111111]">Upload Hero Image</span>
                            <span className="text-[10px] text-zinc-400">1600×900 px high quality JPG/WebP</span>
                          </div>
                        )}
                      </div>
                      {bannerUrl ? (
                        <button type="button" onClick={() => setBannerUrl(null)} className="text-[11px] text-red-600 hover:underline mt-1">
                          Remove hero image
                        </button>
                      ) : (
                        <p className="text-[10px] text-zinc-400 mt-1">
                          Optional now — add/edit anytime in Dashboard → Design &amp; Settings
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        Brand Logo (512 × 512 px)
                      </label>
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => handleUploadAsset(e, "logo")}
                        className="hidden"
                      />
                      <div
                        onClick={() => logoInputRef.current?.click()}
                        className="aspect-[16/10] w-full rounded-2xl border-2 border-dashed border-zinc-300 hover:border-[#18181B] bg-[#FAF8F5] flex flex-col items-center justify-center cursor-pointer overflow-hidden"
                      >
                        {logoUrl ? (
                          <img src={logoUrl} alt="Logo" className="w-full h-full object-contain p-3" />
                        ) : uploadingLogo ? (
                          <Loader2 className="w-6 h-6 text-[#18181B] animate-spin" />
                        ) : (
                          <div className="text-center p-3 text-zinc-500">
                            <Camera className="w-6 h-6 mx-auto mb-1" />
                            <span className="text-xs font-semibold block text-[#111111]">Upload Logo</span>
                            <span className="text-[10px] text-zinc-400">512×512 px PNG or JPG</span>
                          </div>
                        )}
                      </div>
                      {logoUrl ? (
                        <button type="button" onClick={() => setLogoUrl(null)} className="text-[11px] text-red-600 hover:underline mt-1">
                          Remove logo
                        </button>
                      ) : (
                        <p className="text-[10px] text-zinc-400 mt-1">
                          Optional now — change anytime in Dashboard → Design &amp; Settings
                        </p>
                      )}
                    </div>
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
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">Primary Button Label</label>
                      <input
                        type="text"
                        value={heroCtaText}
                        onChange={(e) => setHeroCtaText(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Top Announcement Strip (Optional)</label>
                    <input
                      type="text"
                      value={announcement}
                      onChange={(e) => setAnnouncement(e.target.value)}
                      placeholder="e.g. Free delivery across Pakistan on orders over Rs 3,000"
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">About Your Business</label>
                    <textarea
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe your products, quality, and delivery promise..."
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">Public Email (Optional)</label>
                      <input
                        type="email"
                        value={publicEmail}
                        onChange={(e) => setPublicEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">Opening Hours (Optional)</label>
                      <input
                        type="text"
                        value={openingHours}
                        onChange={(e) => setOpeningHours(e.target.value)}
                        placeholder="Daily 11 AM - 10 PM"
                        className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Address / Area (Optional)</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Gulberg III, Lahore"
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">Instagram Link (Optional)</label>
                      <input
                        type="text"
                        value={socialInstagram}
                        onChange={(e) => setSocialInstagram(e.target.value)}
                        placeholder="https://instagram.com/yourhandle"
                        className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">Facebook Link (Optional)</label>
                      <input
                        type="text"
                        value={socialFacebook}
                        onChange={(e) => setSocialFacebook(e.target.value)}
                        placeholder="https://facebook.com/yourpage"
                        className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="py-3 px-4 border border-zinc-300 hover:bg-[#FAF8F5] text-zinc-800 font-semibold rounded-xl text-xs sm:text-sm flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="flex-1 py-3 px-4 bg-[#18181B] hover:bg-zinc-800 text-white font-semibold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2"
                    >
                      <span>Next: Original Products</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Original Products */}
              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#111111]">
                      Add Original Products or Menu Items
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                      Zero demo items are ever generated. Upload your own high-resolution photos (recommended <strong>1000 × 1000 px</strong>) now or anytime later in <strong>Dashboard → Catalog</strong>.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-zinc-200 space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        ref={productImgInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => handleUploadAsset(e, "product")}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => productImgInputRef.current?.click()}
                        className="w-20 h-20 rounded-xl border-2 border-dashed border-zinc-300 hover:border-[#18181B] bg-white flex flex-col items-center justify-center overflow-hidden shrink-0"
                      >
                        {pImageUrl ? (
                          <img src={pImageUrl} alt="" className="w-full h-full object-cover object-center" />
                        ) : uploadingProductImg ? (
                          <Loader2 className="w-5 h-5 animate-spin text-[#18181B]" />
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-zinc-400" />
                            <span className="text-[9px] text-zinc-400 mt-1">1000×1000</span>
                          </>
                        )}
                      </button>

                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          placeholder="Item / Dish / Set Name *"
                          value={pName}
                          onChange={(e) => setPName(e.target.value)}
                          className="w-full px-3 py-2 border border-zinc-300 rounded-xl text-xs bg-white"
                        />
                        <input
                          type="number"
                          min="0"
                          placeholder="Price (PKR) *"
                          value={pPrice}
                          onChange={(e) => setPPrice(e.target.value)}
                          className="w-full px-3 py-2 border border-zinc-300 rounded-xl text-xs bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        placeholder="Category (optional)"
                        value={pCategory}
                        onChange={(e) => setPCategory(e.target.value)}
                        className="w-full px-3 py-2 border border-zinc-300 rounded-xl text-xs bg-white"
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="Stock (default 20)"
                        value={pStock}
                        onChange={(e) => setPStock(e.target.value)}
                        className="w-full px-3 py-2 border border-zinc-300 rounded-xl text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={handleAddDraftProduct}
                        disabled={uploadingProductImg}
                        className="col-span-2 sm:col-span-1 py-2 px-3 bg-[#18181B] hover:bg-zinc-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Item</span>
                      </button>
                    </div>
                  </div>

                  {draftProducts.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-zinc-700">
                        Original Items Ready ({draftProducts.length})
                      </p>
                      <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden">
                        {draftProducts.map((item) => (
                          <div key={item.tempId} className="p-3 bg-white flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-11 h-11 rounded-lg bg-[#FAF8F5] overflow-hidden shrink-0 border border-zinc-200">
                                {item.imageUrl && (
                                  <img src={item.imageUrl} alt="" className="w-full h-full object-cover object-center" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#111111] truncate">{item.name}</p>
                                <p className="text-[11px] text-zinc-500">
                                  Rs {parseInt(item.price, 10).toLocaleString("en-PK")}
                                  {item.category ? ` • ${item.category}` : ""}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftProducts((prev) => prev.filter((p) => p.tempId !== item.tempId))
                              }
                              className="p-1.5 text-zinc-400 hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="py-3 px-4 border border-zinc-300 hover:bg-[#FAF8F5] text-zinc-800 font-semibold rounded-xl text-xs sm:text-sm flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleCreateWebsite}
                      className="flex-1 py-3.5 px-4 bg-[#18181B] hover:bg-zinc-800 text-white font-semibold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Publishing Website...</span>
                        </>
                      ) : (
                        <span>Launch Website Now</span>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Always-Visible Live Review While Entering Data */}
            <div className="lg:col-span-5 lg:sticky lg:top-8 space-y-3">
              <div className="flex items-center justify-between gap-2 px-1">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-zinc-600 font-semibold block">
                    Live Preview
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500 truncate block max-w-[200px]">
                    {subdomain || "yourbrand"}.{rootDomain}
                  </span>
                </div>

                <div className="inline-flex items-center gap-1 p-1 bg-white border border-zinc-200 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPreviewViewport("desktop")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                      previewViewport === "desktop" ? "bg-[#18181B] text-white" : "text-zinc-600"
                    }`}
                  >
                    <Monitor className="w-3 h-3" />
                    <span>Web</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport("mobile")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                      previewViewport === "mobile" ? "bg-[#18181B] text-white" : "text-zinc-600"
                    }`}
                  >
                    <Smartphone className="w-3 h-3" />
                    <span>Phone</span>
                  </button>
                </div>
              </div>

              <div className="bg-zinc-200/60 p-3 rounded-2xl border border-zinc-300 flex justify-center">
                <div className={`transition-all duration-300 ${previewViewport === "mobile" ? "w-full max-w-[310px]" : "w-full"}`}>
                  <TemplateLayoutPreview
                    templateId={selectedTemplate}
                    storeName={storeName || "Your Brand"}
                    tagline={tagline}
                    description={description}
                    heroCtaText={heroCtaText}
                    heroBadge={heroBadge}
                    heroImageStyle={heroImageStyle}
                    announcement={announcement}
                    accentColor={themeColor}
                    logoUrl={logoUrl}
                    bannerUrl={bannerUrl}
                    city={city}
                    compact
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
