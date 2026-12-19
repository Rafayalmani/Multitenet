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
  Truck,
  ShieldCheck,
  Search,
  ArrowRight,
  Check,
  Menu,
  X,
  Shirt,
} from "lucide-react";
import WhatsAppFloat from "../WhatsAppFloat";
import StorefrontFooter from "../StorefrontFooter";
import { toWhatsAppDigits } from "@/lib/phone";

export default function ClothingCreamStorefront({
  tenant,
  products,
}: {
  tenant: Tenant;
  products: Product[];
}) {
  const { items, addItem, updateQty, total, itemCount } = useCart();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const themeAccent = tenant.themeColor || "#18181b";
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

  const handleDirectOrderWhatsApp = (product: Product) => {
    if (!cleanWhatsapp) return;
    const text = `Salam! I'd like to order from ${tenant.storeName}:\n\nPiece: ${product.name}\nPrice: Rs ${product.price.toLocaleString("en-PK")}\n\nPlease confirm available sizes and delivery.`;
    window.open(`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(text)}`, "_blank");
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF8F3] text-[#18181B]">
      {/* Announcement Strip */}
      {tenant.announcement && (
        <div className="bg-[#18181B] text-[#FAF8F3] text-[11px] sm:text-xs font-medium py-2 px-4 text-center tracking-wide">
          {tenant.announcement}
        </div>
      )}

      {/* Professional Editorial Cream Navbar */}
      <header className="sticky top-0 z-30 bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#E5E0D5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Mobile Menu Trigger + Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 -ml-2 rounded-lg text-zinc-700 hover:bg-[#EFECE4]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link href={`/s/${tenant.subdomain}`} className="flex items-center gap-2.5 min-w-0">
              {tenant.logoUrl ? (
                <img
                  src={tenant.logoUrl}
                  alt={tenant.storeName}
                  className="w-9 h-9 rounded-lg object-cover border border-[#D8D2C5] shrink-0"
                />
              ) : (
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-serif font-bold text-sm shrink-0"
                  style={{ backgroundColor: themeAccent }}
                >
                  {tenant.storeName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <span className="font-serif font-bold text-lg tracking-tight text-[#111111] block truncate">
                  {tenant.storeName}
                </span>
                {tenant.city && (
                  <span className="text-[10px] uppercase tracking-widest text-zinc-500 block">
                    {tenant.city}
                  </span>
                )}
              </div>
            </Link>
          </div>

          {/* Desktop Center Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-600">
            <a href="#lookbook" className="hover:text-[#111111] transition-colors">
              Lookbook
            </a>
            {categories.slice(1, 5).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  document.getElementById("lookbook")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="hover:text-[#111111] transition-colors uppercase"
              >
                {cat}
              </button>
            ))}
            <a href="#craft" className="hover:text-[#111111] transition-colors">
              Quality
            </a>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            {cleanWhatsapp && (
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-700 hover:bg-[#EFECE4] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
            )}
            <Link
              href={`/s/${tenant.subdomain}/cart`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-xs font-semibold tracking-wide transition-opacity hover:opacity-90"
              style={{ backgroundColor: themeAccent }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag ({itemCount})</span>
            </Link>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E5E0D5] bg-[#FAF8F3] px-4 py-3 space-y-2">
            <a
              href="#lookbook"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-800"
            >
              All Collection
            </a>
            {categories.slice(1).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setMobileMenuOpen(false);
                  document.getElementById("lookbook")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="block w-full text-left py-1.5 text-xs font-medium text-zinc-600"
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </header>

      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#18181B] text-[#FAF8F3] text-xs font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Editorial Lookbook Hero (Front or Background Image Mode) */}
      {tenant.bannerUrl && tenant.heroImageStyle === "background" ? (
        <section className="relative min-h-[380px] sm:min-h-[450px] lg:min-h-[520px] flex items-center border-b border-[#E5E0D5] overflow-hidden bg-[#18181B] text-white">
          <img
            src={tenant.bannerUrl}
            alt={tenant.storeName}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/40 sm:bg-gradient-to-r sm:from-black/85 sm:via-black/55 sm:to-black/20" />
          <div className="relative max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="max-w-xl space-y-5">
              {tenant.heroBadge && (
                <span className="inline-block text-[11px] font-mono uppercase tracking-[0.2em] px-3 py-1 rounded-md bg-white/95 text-[#111111]">
                  {tenant.heroBadge}
                </span>
              )}
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-white leading-[1.08]">
                {tenant.tagline || `Crafted Silhouettes by ${tenant.storeName}`}
              </h1>
              {tenant.description && (
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  {tenant.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#lookbook"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-white text-xs sm:text-sm font-semibold tracking-wide hover:opacity-95"
                  style={{ backgroundColor: themeAccent }}
                >
                  <span>{tenant.heroCtaText || "Shop Collection"}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                {cleanWhatsapp && (
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-white text-[#111111] text-xs sm:text-sm font-semibold hover:bg-zinc-100"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>Size Help on WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-[#F3EFE6] border-b border-[#E5E0D5]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-18">
            <div className={`grid grid-cols-1 ${tenant.bannerUrl ? "lg:grid-cols-12" : ""} gap-7 lg:gap-12 items-center`}>
              {tenant.bannerUrl && (
                <div className="lg:col-span-6 lg:order-2">
                  <div className="aspect-[16/10] sm:aspect-[4/3] lg:aspect-[5/4] w-full rounded-2xl overflow-hidden border border-[#D8D2C5] bg-[#E8E3D8] shadow-sm">
                    <img
                      src={tenant.bannerUrl}
                      alt={tenant.storeName}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
              )}

              <div className={tenant.bannerUrl ? "lg:col-span-6 lg:order-1 space-y-4 sm:space-y-5" : "max-w-2xl mx-auto text-center space-y-5"}>
                {tenant.heroBadge && (
                  <span className="inline-block text-[11px] font-mono uppercase tracking-[0.2em] px-3 py-1 rounded-md bg-white border border-[#D8D2C5] text-zinc-800">
                    {tenant.heroBadge}
                  </span>
                )}

                <h1 className="font-serif text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-[#111111] leading-[1.08]">
                  {tenant.tagline || `Crafted Silhouettes by ${tenant.storeName}`}
                </h1>

                {tenant.description && (
                  <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                    {tenant.description}
                  </p>
                )}

                <div className={`flex flex-wrap items-center gap-3 pt-1 ${!tenant.bannerUrl ? "justify-center" : ""}`}>
                  <a
                    href="#lookbook"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-white text-xs sm:text-sm font-semibold tracking-wide hover:opacity-95"
                    style={{ backgroundColor: themeAccent }}
                  >
                    <span>{tenant.heroCtaText || "Shop Collection"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  {cleanWhatsapp && (
                    <a
                      href={`https://wa.me/${cleanWhatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-white border border-[#D8D2C5] text-[#111111] text-xs sm:text-sm font-semibold hover:bg-[#FAF8F3]"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      <span>Size Help on WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Apparel Collection & Filters */}
      <main id="lookbook" className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeCategory === cat
                    ? "bg-[#18181B] text-white"
                    : "bg-white border border-[#E5E0D5] text-zinc-700 hover:bg-[#EFECE4]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {availableProducts.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search outfits, fabrics..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#D8D2C5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#18181B]"
              />
            </div>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E5E0D5] p-10 sm:p-16 text-center">
            <Shirt className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
            <h2 className="font-serif text-xl font-bold text-[#111111]">
              {availableProducts.length === 0 ? "Lookbook Launching Soon" : "No Garments Found"}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1 max-w-md mx-auto">
              {availableProducts.length === 0
                ? `${tenant.storeName} is uploading original clothing pieces. Contact us on WhatsApp for inquiries or custom requests.`
                : "Try selecting a different category or clearing your search."}
            </p>
            {cleanWhatsapp && availableProducts.length === 0 && (
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#25D366] text-white text-xs font-semibold"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Message on WhatsApp</span>
              </a>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product) => {
              const inCart = items.find((i) => i.productId === product.id);
              return (
                <div
                  key={product.id}
                  className="bg-white rounded-xl border border-[#E5E0D5] overflow-hidden flex flex-col justify-between group hover:border-zinc-400 transition-all"
                >
                  <div className="aspect-[3/4] w-full bg-[#EFECE4] relative overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-300">
                        <Shirt className="w-8 h-8" />
                      </div>
                    )}
                    {product.badge && (
                      <span
                        className="absolute top-2.5 left-2.5 text-white text-[10px] font-semibold px-2 py-0.5 rounded"
                        style={{ backgroundColor: themeAccent }}
                      >
                        {product.badge}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      {product.category && (
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 block mb-0.5">
                          {product.category}
                        </span>
                      )}
                      <h3 className="font-serif font-bold text-sm sm:text-base text-[#111111] line-clamp-2 leading-snug">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="text-[11px] text-zinc-500 mt-1 line-clamp-2">
                          {product.description}
                        </p>
                      )}
                      <p className="text-sm font-bold text-[#111111] mt-1.5">
                        Rs {product.price.toLocaleString("en-PK")}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      {inCart ? (
                        <div className="flex items-center justify-between bg-[#F3EFE6] rounded-lg p-1">
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, inCart.qty - 1)}
                            className="w-7 h-7 rounded bg-white flex items-center justify-center text-zinc-800 shadow-xs"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold">{inCart.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, inCart.qty + 1)}
                            disabled={inCart.qty >= product.stock}
                            className="w-7 h-7 rounded bg-white flex items-center justify-center text-zinc-800 shadow-xs disabled:opacity-40"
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
                          className="w-full py-2 px-3 rounded-lg text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:opacity-90"
                          style={{ backgroundColor: themeAccent }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </button>
                      )}

                      {cleanWhatsapp && (
                        <button
                          type="button"
                          onClick={() => handleDirectOrderWhatsApp(product)}
                          className="w-full py-1.5 px-2 bg-[#FAF8F3] hover:bg-[#EFECE4] text-zinc-800 border border-[#E5E0D5] rounded-lg text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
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

        {/* Craft & Service Assurance */}
        <section id="craft" className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <div className="bg-white rounded-xl border border-[#E5E0D5] p-5 space-y-1.5">
            <Truck className="w-5 h-5 text-zinc-800" />
            <h3 className="font-serif font-bold text-sm text-[#111111]">Cash on Delivery Nationwide</h3>
            <p className="text-xs text-zinc-500">Pay comfortably at your doorstep anywhere in Pakistan.</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E5E0D5] p-5 space-y-1.5">
            <ShieldCheck className="w-5 h-5 text-zinc-800" />
            <h3 className="font-serif font-bold text-sm text-[#111111]">Authentic Craftsmanship</h3>
            <p className="text-xs text-zinc-500">Carefully inspected fabrics, seams, and finishing before dispatch.</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E5E0D5] p-5 space-y-1.5">
            <MessageCircle className="w-5 h-5 text-[#25D366]" />
            <h3 className="font-serif font-bold text-sm text-[#111111]">Direct Size Guidance</h3>
            <p className="text-xs text-zinc-500">Ask about measurements or fabric care straight on WhatsApp.</p>
          </div>
        </section>
      </main>

      <StorefrontFooter tenant={tenant} />
      <WhatsAppFloat whatsapp={tenant.whatsapp} storeName={tenant.storeName} hasBottomBar={itemCount > 0} />

      {itemCount > 0 && (
        <aside aria-label="Cart summary" className="fixed bottom-4 left-0 right-0 z-30 px-4 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            <Link
              href={`/s/${tenant.subdomain}/cart`}
              className="w-full py-3.5 px-5 rounded-xl text-white shadow-xl flex items-center justify-between font-semibold text-sm"
              style={{ backgroundColor: themeAccent }}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded bg-white/20 flex items-center justify-center text-xs font-bold">
                  {itemCount}
                </span>
                <span>Proceed to Checkout</span>
              </div>
              <span className="font-bold">Rs {total.toLocaleString("en-PK")}</span>
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}
