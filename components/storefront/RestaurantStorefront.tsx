"use client";

import { useState } from "react";
import Link from "next/link";
import { Tenant, Product } from "@prisma/client";
import { useCart } from "@/lib/cart";
import {
  Plus,
  Minus,
  Check,
  Utensils,
  Clock,
  MapPin,
  ShoppingBag,
  MessageCircle,
  Search,
  Flame,
} from "lucide-react";
import WhatsAppFloat from "./WhatsAppFloat";
import StorefrontFooter from "./StorefrontFooter";
import { toWhatsAppDigits } from "@/lib/phone";

export type StorefrontProps = {
  tenant: Tenant & { theme?: string };
  products: Product[];
};

export default function RestaurantStorefront({ tenant, products }: StorefrontProps) {
  const { items, addItem, updateQty, total, itemCount } = useCart();
  const [fulfillmentType, setFulfillmentType] = useState<"delivery" | "pickup">("delivery");
  const [searchQuery, setSearchQuery] = useState("");
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  const themeAccent = tenant.themeColor || "#dc2626"; // Light Red primary action
  const availableProducts = products.filter((p) => p.isActive && p.stock > 0);
  const cleanWhatsapp = toWhatsAppDigits(tenant.whatsapp);

  const filteredProducts = availableProducts.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.description || "").toLowerCase().includes(q) ||
      (p.category || "").toLowerCase().includes(q)
    );
  });

  const categoriesMap = new Map<string, Product[]>();
  for (const product of filteredProducts) {
    const cat = product.category?.trim() || "Signature Menu";
    if (!categoriesMap.has(cat)) {
      categoriesMap.set(cat, []);
    }
    categoriesMap.get(cat)!.push(product);
  }
  const categoryNames = Array.from(categoriesMap.keys());

  const handleQuickAdd = (product: Product) => {
    addItem(product, 1);
    setAddedNotice(`Added ${product.name}`);
    setTimeout(() => setAddedNotice(null), 2000);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FFFDF2] text-[#1F2937]">
      {/* Light Red Announcement Strip */}
      {tenant.announcement && (
        <div
          className="text-white text-xs font-semibold py-2 px-4 text-center"
          style={{ backgroundColor: themeAccent }}
        >
          {tenant.announcement}
        </div>
      )}

      {/* Professional Light Yellow & Red Navbar */}
      <header className="sticky top-0 z-30 bg-[#FEF9E7]/95 backdrop-blur-md border-b border-[#FDE68A]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="restaurant-header-inner flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {tenant.logoUrl ? (
                <img
                  src={tenant.logoUrl}
                  alt={tenant.storeName}
                  className="w-10 h-10 rounded-full object-cover border-2 border-[#FCA5A5] shrink-0 bg-white"
                />
              ) : (
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0 shadow-xs"
                  style={{ backgroundColor: themeAccent }}
                >
                  <Utensils className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0">
                <h1 className="restaurant-heading font-serif font-bold text-base sm:text-lg text-[#1F2937] truncate">
                  {tenant.storeName}
                </h1>
                <div className="restaurant-meta flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#7F1D1D]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#DC2626]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" /> Kitchen Open
                  </span>
                  {tenant.city && <span>• {tenant.city}</span>}
                </div>
              </div>
            </div>

            <Link
              href={`/s/${tenant.subdomain}/cart`}
              className="sm:hidden relative p-2 rounded-xl bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA]"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center"
                  style={{ backgroundColor: themeAccent }}
                >
                  {itemCount}
                </span>
              )}
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#FEF3C7] border border-[#FDE68A] rounded-xl text-xs font-semibold flex-1 sm:flex-none sm:w-64">
              <button
                type="button"
                onClick={() => setFulfillmentType("delivery")}
                className={`py-1.5 px-3 rounded-lg transition-all ${
                  fulfillmentType === "delivery"
                    ? "bg-white text-[#991B1B] shadow-xs font-bold"
                    : "text-[#78350F] hover:text-[#1F2937]"
                }`}
              >
                Delivery
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType("pickup")}
                className={`py-1.5 px-3 rounded-lg transition-all ${
                  fulfillmentType === "pickup"
                    ? "bg-white text-[#991B1B] shadow-xs font-bold"
                    : "text-[#78350F] hover:text-[#1F2937]"
                }`}
              >
                Pickup
              </button>
            </div>

            <Link
              href={`/s/${tenant.subdomain}/cart`}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-semibold shadow-xs hover:opacity-95"
              style={{ backgroundColor: themeAccent }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Order ({itemCount})</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Light Yellow & Light Red Culinary Hero (Front or Background Image Mode) */}
      {tenant.bannerUrl && tenant.heroImageStyle === "background" ? (
        <section className="relative min-h-[380px] sm:min-h-[440px] lg:min-h-[500px] flex items-center border-b border-[#FDE68A] overflow-hidden bg-[#1F2937] text-white">
          <img
            src={tenant.bannerUrl}
            alt={tenant.storeName}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/40 sm:bg-gradient-to-r sm:from-black/85 sm:via-black/55 sm:to-black/20" />
          <div className="relative max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="max-w-xl space-y-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FEF9E7] text-[#991B1B] border border-[#FCA5A5]">
                <Flame className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>{tenant.heroBadge || "Fresh & Hot • COD Available"}</span>
              </span>
              <h2 className="restaurant-heading font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12]">
                {tenant.tagline || `Welcome to ${tenant.storeName}`}
              </h2>
              {tenant.description && (
                <p className="text-sm sm:text-base text-[#FEF9E7] leading-relaxed">
                  {tenant.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#menu"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-xs sm:text-sm font-bold shadow-xs hover:opacity-95"
                  style={{ backgroundColor: themeAccent }}
                >
                  <span>{tenant.heroCtaText || "Explore Menu"}</span>
                </a>
                {cleanWhatsapp && (
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#991B1B] text-xs sm:text-sm font-bold hover:bg-[#FEF9E7]"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>Order on WhatsApp</span>
                  </a>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-[#FEF3C7]">
                {tenant.openingHours && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> {tenant.openingHours}
                  </span>
                )}
                {(tenant.address || tenant.city) && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> {[tenant.address, tenant.city].filter(Boolean).join(", ")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-gradient-to-br from-[#FEF9E7] via-[#FFFDF2] to-[#FEE2E2]/70 border-b border-[#FDE68A]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-16">
            <div className={`grid grid-cols-1 ${tenant.bannerUrl ? "lg:grid-cols-12" : ""} gap-7 lg:gap-12 items-center`}>
              {tenant.bannerUrl && (
                <div className="lg:col-span-6 lg:order-2">
                  <div className="aspect-[16/10] sm:aspect-[16/9] lg:aspect-[5/4] w-full rounded-3xl overflow-hidden border-2 border-[#FCA5A5] bg-[#FEF3C7] shadow-sm">
                    <img
                      src={tenant.bannerUrl}
                      alt={tenant.storeName}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
              )}

              <div className={tenant.bannerUrl ? "lg:col-span-6 lg:order-1 space-y-4 sm:space-y-5" : "max-w-2xl mx-auto text-center space-y-5"}>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5]">
                  <Flame className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span>{tenant.heroBadge || "Fresh & Hot • COD Available"}</span>
                </span>

                <h2 className="restaurant-heading font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#1F2937] leading-[1.12]">
                  {tenant.tagline || `Welcome to ${tenant.storeName}`}
                </h2>

                {tenant.description && (
                  <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-xl mx-auto lg:mx-0">
                    {tenant.description}
                  </p>
                )}

                <div className={`flex flex-wrap items-center gap-3 pt-1 ${!tenant.bannerUrl ? "justify-center" : ""}`}>
                  <a
                    href="#menu"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-xs sm:text-sm font-bold shadow-xs hover:opacity-95"
                    style={{ backgroundColor: themeAccent }}
                  >
                    <span>{tenant.heroCtaText || "Explore Menu"}</span>
                  </a>

                  {cleanWhatsapp && (
                    <a
                      href={`https://wa.me/${cleanWhatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#FCA5A5] text-[#991B1B] text-xs sm:text-sm font-bold hover:bg-[#FEE2E2]/40"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      <span>Order on WhatsApp</span>
                    </a>
                  )}
                </div>

                <div className={`flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-[#78350F] ${!tenant.bannerUrl ? "justify-center" : ""}`}>
                  {tenant.openingHours && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#DC2626]" /> {tenant.openingHours}
                    </span>
                  )}
                  {(tenant.address || tenant.city) && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#DC2626]" /> {[tenant.address, tenant.city].filter(Boolean).join(", ")}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Sticky Category Jump & Search Strip */}
      <div className="sticky top-[108px] sm:top-[65px] z-20 bg-white/95 backdrop-blur-sm border-b border-[#FDE68A]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {categoryNames.map((cat) => (
              <a
                key={cat}
                href={`#cat-${cat.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="px-3.5 py-1.5 rounded-full bg-[#FEF9E7] border border-[#FDE68A] hover:bg-[#FEE2E2] hover:border-[#FCA5A5] text-[#78350F] hover:text-[#991B1B] text-xs font-bold whitespace-nowrap transition-colors"
              >
                {cat}
              </a>
            ))}
          </div>

          {availableProducts.length > 0 && (
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FFFDF2] border border-[#FDE68A] rounded-full focus:outline-none focus:ring-2 focus:ring-[#FCA5A5]"
              />
            </div>
          )}
        </div>
      </div>

      {addedNotice && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#991B1B] text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-[#FEF3C7]" />
          <span>{addedNotice}</span>
        </div>
      )}

      {/* Menu Sections */}
      <main id="menu" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#FDE68A] p-10 sm:p-16 text-center">
            <Utensils className="w-10 h-10 text-[#F87171] mx-auto mb-3" />
            <h3 className="font-serif text-xl font-bold text-[#1F2937]">
              {availableProducts.length === 0 ? "Menu Coming Soon" : "No Dishes Matched"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
              {availableProducts.length === 0
                ? `${tenant.storeName} is adding fresh dishes. Message on WhatsApp for today's menu and deals.`
                : "Try clearing your search to view all dishes."}
            </p>
            {cleanWhatsapp && availableProducts.length === 0 && (
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] text-white text-xs font-bold"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Order on WhatsApp</span>
              </a>
            )}
          </div>
        ) : (
          Array.from(categoriesMap.entries()).map(([category, itemsList]) => (
            <section
              key={category}
              id={`cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              className="space-y-4 scroll-mt-36"
            >
              <div className="flex items-center gap-3">
                <h3 className="restaurant-heading font-serif text-lg sm:text-xl font-bold text-[#991B1B]">
                  {category}
                </h3>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F]">
                  {itemsList.length}
                </span>
                <div className="flex-1 h-px bg-[#FDE68A]" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {itemsList.map((product) => {
                  const inCartItem = items.find((i) => i.productId === product.id);
                  return (
                    <div
                      key={product.id}
                      className="restaurant-card bg-white rounded-2xl border border-[#FDE68A] hover:border-[#FCA5A5] p-3.5 sm:p-4 flex items-center justify-between gap-4 transition-all shadow-xs"
                    >
                      <div className="flex items-start gap-3.5 flex-1 min-w-0">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-[#FEF9E7] overflow-hidden shrink-0 border border-[#FDE68A] flex items-center justify-center">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover object-center"
                              loading="lazy"
                            />
                          ) : (
                            <Utensils className="w-6 h-6 text-[#FCA5A5]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="font-bold text-sm sm:text-base text-[#1F2937] truncate">
                              {product.name}
                            </h4>
                            {product.badge && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#991B1B]">
                                {product.badge}
                              </span>
                            )}
                          </div>
                          {product.description && (
                            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                              {product.description}
                            </p>
                          )}
                          <p className="text-sm font-extrabold text-[#991B1B] mt-2">
                            Rs {product.price.toLocaleString("en-PK")}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {inCartItem ? (
                          <div className="flex items-center bg-[#FEF9E7] border border-[#FDE68A] rounded-xl p-1">
                            <button
                              type="button"
                              onClick={() => updateQty(product.id, inCartItem.qty - 1)}
                              className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-[#991B1B] shadow-xs"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold text-[#1F2937]">
                              {inCartItem.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(product.id, inCartItem.qty + 1)}
                              disabled={inCartItem.qty >= product.stock}
                              className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-[#991B1B] shadow-xs disabled:opacity-40"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            className="w-9 h-9 rounded-xl text-white flex items-center justify-center shadow-xs hover:opacity-90 active:scale-95 transition-all"
                            style={{ backgroundColor: themeAccent }}
                            aria-label={`Add ${product.name}`}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>

      <StorefrontFooter tenant={tenant} />
      <WhatsAppFloat whatsapp={tenant.whatsapp} storeName={tenant.storeName} hasBottomBar={itemCount > 0} />

      {itemCount > 0 && (
        <aside aria-label="Cart summary" className="fixed bottom-4 left-0 right-0 z-30 px-4 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            <Link
              href={`/s/${tenant.subdomain}/cart`}
              className="w-full py-3.5 px-5 rounded-2xl text-white shadow-xl flex items-center justify-between font-bold text-sm"
              style={{ backgroundColor: themeAccent }}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center text-white text-xs font-bold">
                  {itemCount}
                </div>
                <span>Review {fulfillmentType === "delivery" ? "Delivery" : "Pickup"} Order</span>
              </div>
              <span>Rs {total.toLocaleString("en-PK")}</span>
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}
