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
  Ruler,
  Scissors,
  Truck,
  Check,
  Search,
  X,
  ArrowRight,
} from "lucide-react";
import WhatsAppFloat from "../WhatsAppFloat";
import StorefrontFooter from "../StorefrontFooter";
import { toWhatsAppDigits } from "@/lib/phone";

const STITCH_SIZES = [
  "Small (Chest 19\" / Length 38\")",
  "Medium (Chest 21\" / Length 40\")",
  "Large (Chest 23\" / Length 42\")",
  "Custom Measurements (Share on WhatsApp)",
];

export default function StitchAtelierStorefront({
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
  const [stitchModalOpen, setStitchModalOpen] = useState(false);
  const [selectedProductForStitch, setSelectedProductForStitch] = useState<Product | null>(null);
  const [stitchSize, setStitchSize] = useState(STITCH_SIZES[0]);
  const [stitchNotes, setStitchNotes] = useState("");

  const themeAccent = tenant.themeColor || "#c56a81";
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

  const openCustomStitchModal = (product?: Product) => {
    setSelectedProductForStitch(product || null);
    setStitchModalOpen(true);
  };

  const handleCustomStitchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleanWhatsapp) return;
    let text = `Salam ${tenant.storeName}! I'd like to book custom stitching / place an order:\n\n`;
    if (selectedProductForStitch) {
      text += `Outfit: ${selectedProductForStitch.name} (Rs ${selectedProductForStitch.price.toLocaleString("en-PK")})\n`;
    }
    text += `Size / Fit: ${stitchSize}\n`;
    if (stitchNotes.trim()) text += `Measurements / Custom Details: ${stitchNotes.trim()}\n`;
    text += `\nPlease confirm fabric availability & stitching timeline.`;
    window.open(`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(text)}`, "_blank");
    setStitchModalOpen(false);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FBF6F3] text-[#2C1F24]">
      {/* Delicate Stitched Announcement Strip */}
      {tenant.announcement && (
        <div
          className="text-white text-xs font-medium py-2 px-4 text-center"
          style={{ backgroundColor: themeAccent }}
        >
          {tenant.announcement}
        </div>
      )}

      {/* Editorial Stitch Boutique Header */}
      <header className="sticky top-0 z-30 bg-[#FBF6F3]/95 backdrop-blur-md border-b border-dashed border-[#D6B9C2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold tracking-wide text-[#6E535C]">
            <a href="#collection" className="hover:text-[#2C1F24] transition-colors">
              Collection
            </a>
            {categories.slice(1, 4).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="hover:text-[#2C1F24] transition-colors"
              >
                {cat}
              </button>
            ))}
          </nav>

          <Link href={`/s/${tenant.subdomain}`} className="flex items-center gap-2.5 min-w-0">
            {tenant.logoUrl ? (
              <img
                src={tenant.logoUrl}
                alt={tenant.storeName}
                className="w-9 h-9 rounded-full object-cover border border-[#D6B9C2] shrink-0"
              />
            ) : (
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white font-serif font-bold text-sm shrink-0"
                style={{ backgroundColor: themeAccent }}
              >
                {tenant.storeName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <span className="font-serif font-bold text-lg text-[#2C1F24] block truncate">
                {tenant.storeName}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            {cleanWhatsapp && (
              <button
                type="button"
                onClick={() => openCustomStitchModal()}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-[#C56A81] bg-[#F7E4EA]/60 hover:bg-[#F7E4EA] text-xs font-semibold text-[#2C1F24]"
              >
                <Ruler className="w-3.5 h-3.5 text-[#C56A81]" />
                <span>Custom Size</span>
              </button>
            )}

            <Link
              href={`/s/${tenant.subdomain}/cart`}
              className="relative inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-semibold shadow-xs"
              style={{ backgroundColor: themeAccent }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/25 text-white text-[10px] font-bold">
                {itemCount}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#2C1F24] text-[#FBF6F3] text-xs font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-[#FADCE6]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Soft Blush Atelier Hero (Front or Background Image Mode) */}
      {tenant.bannerUrl && tenant.heroImageStyle === "background" ? (
        <section className="relative min-h-[380px] sm:min-h-[440px] lg:min-h-[500px] flex items-center border-b border-[#EAD5DC] overflow-hidden bg-[#2C1F24] text-white">
          <img
            src={tenant.bannerUrl}
            alt={tenant.storeName}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2C1F24]/90 via-[#2C1F24]/60 to-[#2C1F24]/45 sm:bg-gradient-to-r sm:from-[#2C1F24]/90 sm:via-[#2C1F24]/65 sm:to-[#2C1F24]/25" />
          <div className="relative max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="max-w-xl space-y-4">
              <span
                className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] px-4 py-1.5 rounded-full border border-dashed bg-white/95"
                style={{ color: themeAccent, borderColor: themeAccent }}
              >
                <Scissors className="w-3 h-3" />
                <span>{tenant.heroBadge || "Made to Measure & Ready-to-Wear"}</span>
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.15]">
                {tenant.tagline || `Homemade Stitching & Designs by ${tenant.storeName}`}
              </h1>
              {tenant.description && (
                <p className="text-sm sm:text-base text-[#F7E4EA] leading-relaxed">
                  {tenant.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#collection"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-95"
                  style={{ backgroundColor: themeAccent }}
                >
                  <span>{tenant.heroCtaText || "View Outfits"}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                {cleanWhatsapp && (
                  <button
                    type="button"
                    onClick={() => openCustomStitchModal()}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#D6B9C2] text-[#2C1F24] text-sm font-semibold hover:bg-[#F7E4EA]"
                  >
                    <Ruler className="w-4 h-4" style={{ color: themeAccent }} />
                    <span>Custom Stitching via WhatsApp</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-gradient-to-br from-[#FBF6F3] via-[#F9ECEF] to-[#F7E4EA] border-b border-[#EAD5DC]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-18">
            <div className={`grid grid-cols-1 ${tenant.bannerUrl ? "lg:grid-cols-12" : ""} gap-7 lg:gap-12 items-center`}>
              {tenant.bannerUrl && (
                <div className="lg:col-span-6 lg:order-2">
                  <div className="p-2 sm:p-2.5 bg-white rounded-3xl border border-dashed border-[#C56A81] shadow-sm">
                    <div className="aspect-[16/10] sm:aspect-[4/3] lg:aspect-[5/4] w-full rounded-2xl overflow-hidden bg-[#F7E4EA]">
                      <img
                        src={tenant.bannerUrl}
                        alt={tenant.storeName}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className={tenant.bannerUrl ? "lg:col-span-6 lg:order-1 space-y-4 sm:space-y-5" : "max-w-2xl mx-auto text-center space-y-5"}>
                <div className={!tenant.bannerUrl ? "flex justify-center" : ""}>
                  <span
                    className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] px-4 py-1.5 rounded-full border border-dashed bg-white/80"
                    style={{ color: themeAccent, borderColor: themeAccent }}
                  >
                    <Scissors className="w-3 h-3" />
                    <span>{tenant.heroBadge || "Made to Measure & Ready-to-Wear"}</span>
                  </span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#2C1F24] leading-[1.15]">
                  {tenant.tagline || `Homemade Stitching & Designs by ${tenant.storeName}`}
                </h1>

                {tenant.description && (
                  <p className="text-sm sm:text-base text-[#6E535C] leading-relaxed max-w-xl mx-auto lg:mx-0">
                    {tenant.description}
                  </p>
                )}

                <div className={`flex flex-wrap items-center gap-3 pt-1 ${!tenant.bannerUrl ? "justify-center" : ""}`}>
                  <a
                    href="#collection"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-95"
                    style={{ backgroundColor: themeAccent }}
                  >
                    <span>{tenant.heroCtaText || "View Outfits"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  {cleanWhatsapp && (
                    <button
                      type="button"
                      onClick={() => openCustomStitchModal()}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#D6B9C2] text-[#2C1F24] text-sm font-semibold hover:bg-[#F7E4EA]/50"
                    >
                      <Ruler className="w-4 h-4" style={{ color: themeAccent }} />
                      <span>Custom Stitching via WhatsApp</span>
                    </button>
                  )}
                </div>

                <div className={`flex flex-wrap items-center gap-5 pt-2 text-xs text-[#6E535C] ${!tenant.bannerUrl ? "justify-center" : ""}`}>
                  <span className="inline-flex items-center gap-1.5">
                    <Scissors className="w-3.5 h-3.5" style={{ color: themeAccent }} /> Custom Sizing Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5" style={{ color: themeAccent }} /> Cash on Delivery Pakistan
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Collection & Filtering */}
      <main id="collection" className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                  activeCategory === cat
                    ? "text-white border-transparent"
                    : "bg-white border-[#EAD5DC] text-[#5A474D] hover:bg-[#F7E4EA]/60"
                }`}
                style={activeCategory === cat ? { backgroundColor: themeAccent } : undefined}
              >
                {cat}
              </button>
            ))}
          </div>

          {availableProducts.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#8E6F79] absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search suits, dresses..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#D6B9C2] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C56A81]"
              />
            </div>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-[#D6B9C2] p-10 sm:p-14 text-center">
            <Scissors className="w-9 h-9 text-[#C56A81] mx-auto mb-3" />
            <h2 className="font-serif text-xl font-bold text-[#2C1F24]">
              {availableProducts.length === 0 ? "Atelier Collection Coming Soon" : "No Outfits Found"}
            </h2>
            <p className="text-xs sm:text-sm text-[#6E535C] mt-1.5 max-w-md mx-auto">
              {availableProducts.length === 0
                ? `${tenant.storeName} is adding handcrafted stitched & unstitched outfits. Send your measurements or design inquiry on WhatsApp.`
                : "Try selecting a different category or clearing your search."}
            </p>
            {cleanWhatsapp && availableProducts.length === 0 && (
              <button
                type="button"
                onClick={() => openCustomStitchModal()}
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-xs font-semibold"
                style={{ backgroundColor: themeAccent }}
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Send Stitching Inquiry</span>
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
                  className="bg-white rounded-2xl border border-[#EAD5DC] overflow-hidden flex flex-col justify-between hover:border-[#C56A81] transition-all group"
                >
                  <div className="aspect-[3/4] bg-[#F7E4EA]/50 relative overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#C56A81]">
                        <Scissors className="w-8 h-8" />
                      </div>
                    )}
                    {product.badge && (
                      <span
                        className="absolute top-2.5 left-2.5 text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full"
                        style={{ backgroundColor: themeAccent }}
                      >
                        {product.badge}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      {product.category && (
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-[#9D4E63] block mb-0.5">
                          {product.category}
                        </span>
                      )}
                      <h3 className="font-serif font-bold text-sm sm:text-base text-[#2C1F24] line-clamp-2 leading-snug">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="text-[11px] text-[#6E535C] mt-1 line-clamp-2">
                          {product.description}
                        </p>
                      )}
                      <p className="text-sm font-bold text-[#2C1F24] mt-1.5">
                        Rs {product.price.toLocaleString("en-PK")}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      {inCart ? (
                        <div className="flex items-center justify-between bg-[#F7E4EA] rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, inCart.qty - 1)}
                            className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-[#2C1F24]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold">{inCart.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, inCart.qty + 1)}
                            disabled={inCart.qty >= product.stock}
                            className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-[#2C1F24] disabled:opacity-40"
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
                          className="w-full py-2 px-3 rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:opacity-95"
                          style={{ backgroundColor: themeAccent }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </button>
                      )}

                      {cleanWhatsapp && (
                        <button
                          type="button"
                          onClick={() => openCustomStitchModal(product)}
                          className="w-full py-1.5 px-2 bg-[#FBF6F3] hover:bg-[#F7E4EA] text-[#2C1F24] border border-[#EAD5DC] rounded-xl text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
                        >
                          <Ruler className="w-3 h-3 text-[#C56A81]" />
                          <span>Custom Size / WhatsApp</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Custom Tailoring & Measurements Card */}
        {cleanWhatsapp && (
          <section className="bg-white rounded-3xl border border-dashed border-[#C56A81] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#C56A81] block">
                Tailored to Your Fit
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2C1F24]">
                Need custom stitching or homemade measurements?
              </h2>
              <p className="text-xs sm:text-sm text-[#6E535C] leading-relaxed">
                Choose standard S/M/L or share your exact chest, length, and sleeve measurements straight to {tenant.storeName}&apos;s WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCustomStitchModal()}
              className="px-6 py-3.5 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 hover:opacity-95"
              style={{ backgroundColor: themeAccent }}
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Book Custom Stitching</span>
            </button>
          </section>
        )}
      </main>

      {/* Custom Stitching WhatsApp Modal */}
      {stitchModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#2C1F24]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-[#FBF6F3] rounded-t-3xl sm:rounded-3xl border border-[#D6B9C2] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C56A81]">
                  Custom Fit Request
                </span>
                <h3 className="font-serif font-bold text-lg text-[#2C1F24]">
                  {selectedProductForStitch ? selectedProductForStitch.name : "Custom Stitching Order"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setStitchModalOpen(false)}
                className="p-1.5 rounded-xl bg-white border border-[#EAD5DC] text-[#2C1F24]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCustomStitchSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#2C1F24] mb-1">
                  Size / Fit Option
                </label>
                <select
                  value={stitchSize}
                  onChange={(e) => setStitchSize(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D6B9C2] rounded-xl text-xs bg-white font-medium"
                >
                  {STITCH_SIZES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2C1F24] mb-1">
                  Measurements or Design Notes
                </label>
                <textarea
                  rows={3}
                  value={stitchNotes}
                  onChange={(e) => setStitchNotes(e.target.value)}
                  placeholder="e.g. Shirt length 42, Chest 20.5, Lace finish on sleeves"
                  className="w-full px-3.5 py-2.5 border border-[#D6B9C2] rounded-xl text-xs bg-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Send Stitching Details on WhatsApp</span>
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
              className="w-full py-3.5 px-5 rounded-2xl text-white shadow-xl flex items-center justify-between font-semibold text-sm"
              style={{ backgroundColor: themeAccent }}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center text-xs font-bold">
                  {itemCount}
                </span>
                <span>Review Bag</span>
              </div>
              <span className="font-bold">Rs {total.toLocaleString("en-PK")}</span>
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}
