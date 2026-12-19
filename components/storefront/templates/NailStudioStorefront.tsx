"use client";

import { useState } from "react";
import Link from "next/link";
import { Tenant, Product } from "@prisma/client";
import { useCart } from "@/lib/cart";
import {
  ShoppingBag,
  Plus,
  Minus,
  MessageCircle,
  Sparkles,
  Check,
  Search,
  X,
  ArrowRight,
  Truck,
} from "lucide-react";
import WhatsAppFloat from "../WhatsAppFloat";
import StorefrontFooter from "../StorefrontFooter";
import { toWhatsAppDigits } from "@/lib/phone";

function CustomsRibbonSvg({ label, accentColor }: { label: string; accentColor: string }) {
  const cleanLabel = label.toUpperCase().slice(0, 22);
  return (
    <svg
      viewBox="0 0 260 60"
      className="w-56 sm:w-64 h-auto text-[#231B1E] select-none"
      aria-label={cleanLabel}
    >
      <defs>
        <radialGradient id="goldPinGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#F4D35E" />
          <stop offset="85%" stopColor="#C79A46" />
          <stop offset="100%" stopColor="#7A5A20" />
        </radialGradient>
      </defs>
      <polygon
        points="30,14 5,27 30,40"
        fill="#C56A81"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <polygon
        points="230,14 255,27 230,40"
        fill="#C56A81"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M 25 10 Q 130 18 235 10 L 230 42 Q 130 50 30 42 Z"
        fill={accentColor}
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M 28 14 Q 130 22 232 14"
        fill="none"
        stroke="#F4D35E"
        strokeWidth="1.6"
        strokeDasharray="3.5,3.5"
      />
      <text
        x="130"
        y="31"
        fontSize="11.5"
        fontWeight="800"
        fill="#FDFAF2"
        textAnchor="middle"
        letterSpacing="1.2px"
      >
        {cleanLabel}
      </text>
      <circle cx="30" cy="26" r="6" fill="url(#goldPinGrad)" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="230" cy="26" r="6" fill="url(#goldPinGrad)" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

const NAIL_SHAPES = [
  "Short Almond",
  "Medium Almond",
  "Short Square",
  "Coffin / Ballerina",
  "Stiletto",
  "Round / Natural",
];

export default function NailStudioStorefront({
  tenant,
  products,
}: {
  tenant: Tenant;
  products: Product[];
}) {
  const { items, addItem, updateQty, total, itemCount } = useCart();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customShape, setCustomShape] = useState(NAIL_SHAPES[0]);
  const [customSizeNote, setCustomSizeNote] = useState("");
  const [customIdea, setCustomIdea] = useState("");

  const themeAccent = tenant.themeColor || "#e18299";
  const availableProducts = products.filter((p) => p.isActive && p.stock > 0);
  const categories = [
    "All",
    ...Array.from(new Set(availableProducts.map((p) => p.category).filter(Boolean) as string[])),
  ];

  const filteredProducts = availableProducts.filter((p) => {
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    const matchSearch =
      !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      (p.description || "").toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchCat && matchSearch;
  });

  const cleanWhatsapp = toWhatsAppDigits(tenant.whatsapp);

  const handleOrderProductWhatsApp = (product: Product) => {
    if (!cleanWhatsapp) return;
    const text = `Salam! I'd love to order "${product.name}" (Rs ${product.price.toLocaleString("en-PK")}) from ${tenant.storeName}.\n\nPlease share sizing details and confirm my order!`;
    window.open(`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(text)}`, "_blank");
  };

  const handleCustomSetWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleanWhatsapp) return;
    let text = `Salam ${tenant.storeName}! I'd like to request a custom press-on nail set:\n\n`;
    text += `Nail Shape: ${customShape}\n`;
    if (customSizeNote.trim()) text += `Sizing: ${customSizeNote.trim()}\n`;
    if (customIdea.trim()) text += `Design / Color Idea: ${customIdea.trim()}\n`;
    text += `\nI can share my inspiration photo here too!`;
    window.open(`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(text)}`, "_blank");
    setCustomModalOpen(false);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFAF2] text-[#231B1E]">
      {/* Announcement Bar */}
      {tenant.announcement && (
        <div
          className="text-white text-xs font-semibold py-2 px-4 text-center border-b-2 border-[#231B1E]"
          style={{ backgroundColor: "#C56A81" }}
        >
          {tenant.announcement}
        </div>
      )}

      {/* Pink Indie Header */}
      <header className="sticky top-0 z-30 bg-[#FDFAF2]/95 backdrop-blur-md border-b-2 border-[#231B1E]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href={`/s/${tenant.subdomain}`} className="flex items-center gap-3 min-w-0">
            {tenant.logoUrl ? (
              <img
                src={tenant.logoUrl}
                alt={tenant.storeName}
                className="w-10 h-10 rounded-full object-cover border-2 border-[#231B1E] shrink-0 bg-[#FDE8EE]"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full border-2 border-[#231B1E] flex items-center justify-center text-white font-serif font-bold text-base shrink-0 shadow-[2px_2px_0_#231B1E]"
                style={{ backgroundColor: themeAccent }}
              >
                {tenant.storeName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <span className="font-serif font-bold text-base sm:text-lg text-[#231B1E] block truncate leading-tight">
                {tenant.storeName}
              </span>
              {tenant.city && (
                <span className="text-[11px] font-semibold text-[#C56A81] block truncate">
                  Handcrafted in {tenant.city}
                </span>
              )}
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-[#5A474D]">
            <a href="#sets" className="hover:text-[#231B1E] transition-colors">
              Sets & Catalog
            </a>
            {cleanWhatsapp && (
              <button
                type="button"
                onClick={() => setCustomModalOpen(true)}
                className="hover:text-[#C56A81] transition-colors uppercase"
              >
                Custom Orders
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            {cleanWhatsapp && (
              <button
                type="button"
                onClick={() => setCustomModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FDE8EE] hover:bg-[#FADCE6] border-2 border-[#231B1E] text-xs font-bold text-[#231B1E] transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C56A81]" />
                <span>Custom Request</span>
              </button>
            )}

            <Link
              href={`/s/${tenant.subdomain}/cart`}
              className="relative inline-flex items-center gap-2 px-4 py-2 rounded-full text-white text-xs font-bold border-2 border-[#231B1E] shadow-[2px_2px_0_#231B1E] hover:translate-y-[-1px] transition-transform"
              style={{ backgroundColor: themeAccent }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="px-1.5 py-0.2 rounded-full bg-[#FDFAF2] text-[#231B1E] text-[10px] font-extrabold">
                {itemCount}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#231B1E] text-[#FDFAF2] text-xs font-bold px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-[#FDE8EE]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Baby Pink Boutique Hero (Front or Background Image Mode) */}
      {tenant.bannerUrl && tenant.heroImageStyle === "background" ? (
        <section className="relative min-h-[380px] sm:min-h-[440px] lg:min-h-[500px] flex items-center border-b-2 border-[#231B1E] overflow-hidden bg-[#231B1E] text-white">
          <img
            src={tenant.bannerUrl}
            alt={tenant.storeName}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#231B1E]/90 via-[#231B1E]/60 to-[#231B1E]/45 sm:bg-gradient-to-r sm:from-[#231B1E]/90 sm:via-[#231B1E]/65 sm:to-[#231B1E]/25" />
          <div className="relative max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="max-w-xl space-y-4">
              <CustomsRibbonSvg
                label={tenant.heroBadge || "CUSTOMS OPEN ✓"}
                accentColor={themeAccent}
              />
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12]">
                {tenant.tagline || `Handcrafted Press-On Nails by ${tenant.storeName}`}
              </h1>
              {tenant.description && (
                <p className="text-sm sm:text-base text-[#FDE8EE] leading-relaxed">
                  {tenant.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#sets"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white text-sm font-bold border-2 border-[#231B1E] shadow-[3px_3px_0_#231B1E] hover:translate-y-[-1px] transition-transform"
                  style={{ backgroundColor: themeAccent }}
                >
                  <span>{tenant.heroCtaText || "Browse Nail Sets"}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                {cleanWhatsapp && (
                  <button
                    type="button"
                    onClick={() => setCustomModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FDFAF2] border-2 border-[#231B1E] text-[#231B1E] text-sm font-bold shadow-[3px_3px_0_#231B1E] hover:bg-[#FADCE6] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>Custom Set on WhatsApp</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative bg-gradient-to-b from-[#FDE8EE] via-[#FFF4F7] to-[#FDFAF2] border-b-2 border-[#231B1E]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-16">
            <div className={`grid grid-cols-1 ${tenant.bannerUrl ? "lg:grid-cols-12" : ""} gap-7 lg:gap-12 items-center`}>
              {tenant.bannerUrl && (
                <div className="lg:col-span-6 lg:order-2">
                  <div className="aspect-[16/10] sm:aspect-[4/3] lg:aspect-[5/4] w-full rounded-3xl overflow-hidden border-2 border-[#231B1E] bg-[#FADCE6] shadow-[4px_4px_0_#231B1E] sm:shadow-[6px_6px_0_#231B1E]">
                    <img
                      src={tenant.bannerUrl}
                      alt={tenant.storeName}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
              )}

              <div className={tenant.bannerUrl ? "lg:col-span-6 lg:order-1 space-y-4 sm:space-y-5" : "max-w-2xl mx-auto text-center space-y-5"}>
                <div className={!tenant.bannerUrl ? "flex justify-center" : ""}>
                  <CustomsRibbonSvg
                    label={tenant.heroBadge || "CUSTOMS OPEN ✓"}
                    accentColor={themeAccent}
                  />
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#231B1E] leading-[1.12]">
                  {tenant.tagline || `Handcrafted Press-On Nails by ${tenant.storeName}`}
                </h1>

                {tenant.description && (
                  <p className="text-sm sm:text-base text-[#5A474D] leading-relaxed max-w-xl mx-auto lg:mx-0">
                    {tenant.description}
                  </p>
                )}

                <div className={`flex flex-wrap items-center gap-3 pt-1 ${!tenant.bannerUrl ? "justify-center" : ""}`}>
                  <a
                    href="#sets"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white text-sm font-bold border-2 border-[#231B1E] shadow-[3px_3px_0_#231B1E] hover:translate-y-[-1px] transition-transform"
                    style={{ backgroundColor: themeAccent }}
                  >
                    <span>{tenant.heroCtaText || "Browse Nail Sets"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  {cleanWhatsapp && (
                    <button
                      type="button"
                      onClick={() => setCustomModalOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FDFAF2] border-2 border-[#231B1E] text-[#231B1E] text-sm font-bold shadow-[3px_3px_0_#231B1E] hover:bg-[#FADCE6] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      <span>Custom Set on WhatsApp</span>
                    </button>
                  )}
                </div>

                <div className={`flex flex-wrap items-center gap-4 pt-2 text-xs font-semibold text-[#5A474D] ${!tenant.bannerUrl ? "justify-center" : ""}`}>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#C56A81]" /> Custom-Sized &amp; Reusable
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#C56A81]" /> Cash on Delivery Nationwide
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Catalog Section */}
      <main id="sets" className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 space-y-8">
        {/* Category Filter + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border-2 border-[#231B1E] transition-all ${
                  activeCategory === cat
                    ? "text-white shadow-[2px_2px_0_#231B1E]"
                    : "bg-white text-[#231B1E] hover:bg-[#FDE8EE]"
                }`}
                style={activeCategory === cat ? { backgroundColor: themeAccent } : undefined}
              >
                {cat}
              </button>
            ))}
          </div>

          {availableProducts.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#7D666D] absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search nail sets..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border-2 border-[#231B1E] rounded-full focus:outline-none focus:ring-2 focus:ring-[#E18299]"
              />
            </div>
          )}
        </div>

        {/* Products Grid or Clean Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-[#231B1E] p-10 sm:p-14 text-center shadow-[4px_4px_0_#231B1E]">
            <div className="w-12 h-12 rounded-2xl bg-[#FDE8EE] border-2 border-[#231B1E] text-[#C56A81] mx-auto flex items-center justify-center mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-xl font-bold text-[#231B1E]">
              {availableProducts.length === 0 ? "Sets Are Being Added" : "No Matching Nail Sets"}
            </h2>
            <p className="text-xs sm:text-sm text-[#5A474D] mt-1.5 max-w-md mx-auto">
              {availableProducts.length === 0
                ? `${tenant.storeName} is uploading custom nail designs and prep kits. Want a Pinterest inspo set? Send it directly on WhatsApp!`
                : "Try another category or clear your search filter."}
            </p>
            {cleanWhatsapp && availableProducts.length === 0 && (
              <button
                type="button"
                onClick={() => setCustomModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-xs font-bold border-2 border-[#231B1E] shadow-[2px_2px_0_#231B1E]"
                style={{ backgroundColor: themeAccent }}
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Send Custom Set Idea on WhatsApp</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product) => {
              const inCart = items.find((i) => i.productId === product.id);
              return (
                <div
                  key={product.id}
                  className="bg-white rounded-3xl border-2 border-[#231B1E] overflow-hidden flex flex-col justify-between shadow-[3px_3px_0_#231B1E] hover:translate-y-[-2px] transition-transform"
                >
                  <div className="aspect-square bg-[#FDE8EE] relative overflow-hidden border-b-2 border-[#231B1E]">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#C56A81]">
                        <Sparkles className="w-8 h-8" />
                      </div>
                    )}
                    {product.badge && (
                      <span
                        className="absolute top-2.5 left-2.5 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-[#231B1E]"
                        style={{ backgroundColor: themeAccent }}
                      >
                        {product.badge}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      {product.category && (
                        <span className="text-[10px] uppercase tracking-wider font-bold text-[#C56A81] block mb-0.5">
                          {product.category}
                        </span>
                      )}
                      <h3 className="font-serif font-bold text-sm sm:text-base text-[#231B1E] line-clamp-2 leading-snug">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="text-[11px] text-[#5A474D] mt-1 line-clamp-2">
                          {product.description}
                        </p>
                      )}
                      <p className="text-sm font-extrabold text-[#231B1E] mt-1.5">
                        Rs {product.price.toLocaleString("en-PK")}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      {inCart ? (
                        <div className="flex items-center justify-between bg-[#FDE8EE] border-2 border-[#231B1E] rounded-full p-1">
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, inCart.qty - 1)}
                            className="w-7 h-7 rounded-full bg-white border border-[#231B1E] flex items-center justify-center text-[#231B1E]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-extrabold">{inCart.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, inCart.qty + 1)}
                            disabled={inCart.qty >= product.stock}
                            className="w-7 h-7 rounded-full bg-white border border-[#231B1E] flex items-center justify-center text-[#231B1E] disabled:opacity-40"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            addItem(product, 1);
                            showToast(`Added ${product.name}`);
                          }}
                          className="w-full py-2 px-3 rounded-full text-white text-xs font-bold border-2 border-[#231B1E] flex items-center justify-center gap-1.5 hover:opacity-95"
                          style={{ backgroundColor: themeAccent }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </button>
                      )}

                      {cleanWhatsapp && (
                        <button
                          type="button"
                          onClick={() => handleOrderProductWhatsApp(product)}
                          className="w-full py-1.5 px-2 bg-[#FDFAF2] hover:bg-[#FDE8EE] text-[#231B1E] border border-[#231B1E] rounded-full text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                        >
                          <MessageCircle className="w-3 h-3 text-[#25D366]" />
                          <span>Order on WhatsApp</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Custom Press-On Guide Band */}
        {cleanWhatsapp && (
          <section className="bg-[#FDE8EE] rounded-3xl border-2 border-[#231B1E] p-6 sm:p-8 shadow-[4px_4px_0_#231B1E] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#C56A81] block">
                ✦ Custom Orders Open ✦
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#231B1E]">
                Have a Pinterest inspiration or custom colorway in mind?
              </h2>
              <p className="text-xs sm:text-sm text-[#5A474D] leading-relaxed">
                Send your reference photo, pick your preferred nail shape and length, and confirm sizing directly with {tenant.storeName} on WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCustomModalOpen(true)}
              className="px-6 py-3.5 rounded-full text-white text-xs sm:text-sm font-bold border-2 border-[#231B1E] shadow-[3px_3px_0_#231B1E] inline-flex items-center justify-center gap-2 shrink-0 hover:translate-y-[-1px] transition-transform"
              style={{ backgroundColor: themeAccent }}
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Request Custom Set</span>
            </button>
          </section>
        )}
      </main>

      {/* Custom Nail Set WhatsApp Modal */}
      {customModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#231B1E]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-[#FDFAF2] rounded-t-3xl sm:rounded-3xl border-2 border-[#231B1E] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C56A81]">
                  Custom Press-On Request
                </span>
                <h3 className="font-serif font-bold text-lg text-[#231B1E]">
                  Customize Your Set
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="p-1.5 rounded-full border border-[#231B1E] bg-white text-[#231B1E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCustomSetWhatsApp} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#231B1E] mb-1">
                  Preferred Nail Shape
                </label>
                <select
                  value={customShape}
                  onChange={(e) => setCustomShape(e.target.value)}
                  className="w-full px-3.5 py-2.5 border-2 border-[#231B1E] rounded-xl text-xs bg-white font-semibold"
                >
                  {NAIL_SHAPES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#231B1E] mb-1">
                  Nail Size (if known)
                </label>
                <input
                  type="text"
                  value={customSizeNote}
                  onChange={(e) => setCustomSizeNote(e.target.value)}
                  placeholder="e.g. XS / S / M or Need sizing guide"
                  className="w-full px-3.5 py-2.5 border-2 border-[#231B1E] rounded-xl text-xs bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#231B1E] mb-1">
                  Design / Color Description
                </label>
                <textarea
                  rows={2}
                  value={customIdea}
                  onChange={(e) => setCustomIdea(e.target.value)}
                  placeholder="e.g. Baby pink cateye with pearl bows"
                  className="w-full px-3.5 py-2.5 border-2 border-[#231B1E] rounded-xl text-xs bg-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold border-2 border-[#231B1E] shadow-[2px_2px_0_#231B1E] flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Send Idea on WhatsApp</span>
              </button>
            </form>
          </div>
        </div>
      )}

      <StorefrontFooter tenant={tenant} />
      <WhatsAppFloat whatsapp={tenant.whatsapp} storeName={tenant.storeName} hasBottomBar={itemCount > 0} />

      {itemCount > 0 && (
        <aside aria-label="Cart summary" className="fixed bottom-4 left-0 right-0 z-30 px-4 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            <Link
              href={`/s/${tenant.subdomain}/cart`}
              className="w-full py-3.5 px-5 rounded-full text-white border-2 border-[#231B1E] shadow-[4px_4px_0_#231B1E] flex items-center justify-between font-bold text-sm"
              style={{ backgroundColor: themeAccent }}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#FDFAF2] text-[#231B1E] flex items-center justify-center text-xs font-extrabold">
                  {itemCount}
                </span>
                <span>Checkout Bag</span>
              </div>
              <span>Rs {total.toLocaleString("en-PK")}</span>
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}
