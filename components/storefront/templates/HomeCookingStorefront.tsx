"use client";

import { useState } from "react";
import Link from "next/link";
import { Tenant, Product } from "@prisma/client";
import { useCart } from "@/lib/cart";
import {
  Plus,
  Minus,
  Check,
  UtensilsCrossed,
  Clock,
  MapPin,
  ShoppingBasket,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  X,
  Search,
} from "lucide-react";
import WhatsAppFloat from "../WhatsAppFloat";
import StorefrontFooter from "../StorefrontFooter";
import { toWhatsAppDigits } from "@/lib/phone";

const TIFFIN_PLANS = [
  "Single Daily Meal Box",
  "Weekly Lunch / Dinner Tiffin (5 Days)",
  "Monthly Home Meal Subscription",
  "Family / Party Catering Tray",
  "Frozen Homemade Snacks Pack",
];

export default function HomeCookingStorefront({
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
  const [tiffinModalOpen, setTiffinModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(TIFFIN_PLANS[0]);
  const [peopleCount, setPeopleCount] = useState("1-2 Persons");
  const [mealNotes, setMealNotes] = useState("");

  const themeAccent = tenant.themeColor || "#c2410c";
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

  const handleTiffinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleanWhatsapp) return;
    let text = `Salam ${tenant.storeName}! I'd like to inquire about homemade meals:\n\n`;
    text += `Plan: ${selectedPlan}\n`;
    text += `Servings: ${peopleCount}\n`;
    if (mealNotes.trim()) text += `Preferences / Spice Level: ${mealNotes.trim()}\n`;
    text += `\nPlease share pricing & delivery timings.`;
    window.open(`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(text)}`, "_blank");
    setTiffinModalOpen(false);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FFF9F0] text-[#1C1917]">
      {tenant.announcement && (
        <div
          className="text-white text-xs font-semibold py-2 px-4 text-center"
          style={{ backgroundColor: themeAccent }}
        >
          {tenant.announcement}
        </div>
      )}

      {/* Kitchen Header */}
      <header className="sticky top-0 z-30 bg-[#FFF9F0]/95 backdrop-blur-md border-b border-[#EADBC8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href={`/s/${tenant.subdomain}`} className="flex items-center gap-3 min-w-0">
            {tenant.logoUrl ? (
              <img
                src={tenant.logoUrl}
                alt={tenant.storeName}
                className="w-10 h-10 rounded-full object-cover border border-[#D6BFA6] shrink-0 bg-white"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0"
                style={{ backgroundColor: themeAccent }}
              >
                <UtensilsCrossed className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <span className="font-serif font-bold text-base sm:text-lg text-[#1C1917] block truncate">
                {tenant.storeName}
              </span>
              <span className="text-[11px] font-medium text-[#9A3412] block truncate">
                100% Homemade Kitchen{tenant.city ? ` • ${tenant.city}` : ""}
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#57534E]">
            <a href="#dishes" className="hover:text-[#1C1917]">Daily Menu</a>
            <a href="#standards" className="hover:text-[#1C1917]">Hygiene & Freshness</a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {cleanWhatsapp && (
              <button
                type="button"
                onClick={() => setTiffinModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#F59E0B]/40 text-xs font-bold text-[#78350F]"
              >
                <span>Weekly Tiffin / Bulk</span>
              </button>
            )}

            <Link
              href={`/s/${tenant.subdomain}/cart`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-semibold shadow-xs"
              style={{ backgroundColor: themeAccent }}
            >
              <ShoppingBasket className="w-4 h-4" />
              <span>Basket ({itemCount})</span>
            </Link>
          </div>
        </div>
      </header>

      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#1C1917] text-[#FFF9F0] text-xs font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-[#FDE68A]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Home Kitchen Warm Hero (Front or Background Image Mode) */}
      {tenant.bannerUrl && tenant.heroImageStyle === "background" ? (
        <section className="relative min-h-[380px] sm:min-h-[440px] lg:min-h-[500px] flex items-center border-b border-[#EADBC8] overflow-hidden bg-[#1C1917] text-white">
          <img
            src={tenant.bannerUrl}
            alt={tenant.storeName}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/40 sm:bg-gradient-to-r sm:from-black/85 sm:via-black/55 sm:to-black/20" />
          <div className="relative max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="max-w-xl space-y-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3.5 py-1 rounded-full bg-white text-[#9A3412]">
                <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                <span>{tenant.heroBadge || "Fresh Homemade Meals"}</span>
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12]">
                {tenant.tagline || `Ghar Ka Khana Made Fresh by ${tenant.storeName}`}
              </h1>
              {tenant.description && (
                <p className="text-sm sm:text-base text-[#FEF3C7] leading-relaxed">
                  {tenant.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#dishes"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-xs sm:text-sm font-bold shadow-xs hover:opacity-95"
                  style={{ backgroundColor: themeAccent }}
                >
                  <span>{tenant.heroCtaText || "View Today's Menu"}</span>
                </a>
                {cleanWhatsapp && (
                  <button
                    type="button"
                    onClick={() => setTiffinModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#1C1917] text-xs sm:text-sm font-semibold hover:bg-[#FFF9F0]"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>Tiffin / Catering Inquiry</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#FDE68A] font-medium">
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
        <section className="bg-gradient-to-br from-[#FFF9F0] via-[#FEF3C7]/45 to-[#FFEDD5]/60 border-b border-[#EADBC8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-16">
            <div className={`grid grid-cols-1 ${tenant.bannerUrl ? "lg:grid-cols-12" : ""} gap-7 lg:gap-12 items-center`}>
              {tenant.bannerUrl && (
                <div className="lg:col-span-6 lg:order-2">
                  <div className="aspect-[16/10] sm:aspect-[16/9] lg:aspect-[5/4] w-full rounded-3xl overflow-hidden border-2 border-[#EADBC8] bg-[#FEF3C7] shadow-sm">
                    <img
                      src={tenant.bannerUrl}
                      alt={tenant.storeName}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
              )}

              <div className={tenant.bannerUrl ? "lg:col-span-6 lg:order-1 space-y-4 sm:space-y-5" : "max-w-2xl mx-auto text-center space-y-5"}>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3.5 py-1 rounded-full bg-white border border-[#EADBC8] text-[#9A3412]">
                  <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>{tenant.heroBadge || "Fresh Homemade Meals"}</span>
                </span>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#1C1917] leading-[1.12]">
                  {tenant.tagline || `Ghar Ka Khana Made Fresh by ${tenant.storeName}`}
                </h1>

                {tenant.description && (
                  <p className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-xl mx-auto lg:mx-0">
                    {tenant.description}
                  </p>
                )}

                <div className={`flex flex-wrap items-center gap-3 pt-1 ${!tenant.bannerUrl ? "justify-center" : ""}`}>
                  <a
                    href="#dishes"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-xs sm:text-sm font-bold shadow-xs hover:opacity-95"
                    style={{ backgroundColor: themeAccent }}
                  >
                    <span>{tenant.heroCtaText || "View Today's Menu"}</span>
                  </a>

                  {cleanWhatsapp && (
                    <button
                      type="button"
                      onClick={() => setTiffinModalOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#D6BFA6] text-[#1C1917] text-xs sm:text-sm font-semibold hover:bg-[#FEF3C7]/40"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      <span>Tiffin / Catering Inquiry</span>
                    </button>
                  )}
                </div>

                <div className={`flex flex-wrap items-center gap-4 pt-1 text-xs text-[#78350F] font-medium ${!tenant.bannerUrl ? "justify-center" : ""}`}>
                  {tenant.openingHours && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#C2410C]" /> {tenant.openingHours}
                    </span>
                  )}
                  {(tenant.address || tenant.city) && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#C2410C]" /> {[tenant.address, tenant.city].filter(Boolean).join(", ")}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Menu Filter & Search */}
      <main id="dishes" className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeCategory === cat
                    ? "text-white"
                    : "bg-white border border-[#EADBC8] text-[#57534E] hover:bg-[#FEF3C7]/60"
                }`}
                style={activeCategory === cat ? { backgroundColor: themeAccent } : undefined}
              >
                {cat}
              </button>
            ))}
          </div>

          {availableProducts.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search home dishes, snacks..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#EADBC8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
              />
            </div>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EADBC8] p-10 sm:p-16 text-center">
            <UtensilsCrossed className="w-10 h-10 text-[#D97706] mx-auto mb-3" />
            <h2 className="font-serif text-xl font-bold text-[#1C1917]">
              {availableProducts.length === 0 ? "Today's Home Menu Is Preparing" : "No Dishes Matched"}
            </h2>
            <p className="text-xs sm:text-sm text-[#57534E] mt-1 max-w-md mx-auto">
              {availableProducts.length === 0
                ? `${tenant.storeName} cooks in small fresh batches. Message on WhatsApp for today's menu or weekly homemade tiffins.`
                : "Try another category or clear your search."}
            </p>
            {cleanWhatsapp && availableProducts.length === 0 && (
              <button
                type="button"
                onClick={() => setTiffinModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] text-white text-xs font-bold"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Inquire on WhatsApp</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((product) => {
              const inCart = items.find((i) => i.productId === product.id);
              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl border border-[#EADBC8] overflow-hidden flex flex-col justify-between hover:border-[#C2410C] transition-all shadow-xs"
                >
                  <div className="aspect-[16/10] w-full bg-[#FEF3C7]/40 relative overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover object-center"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#D97706]">
                        <UtensilsCrossed className="w-8 h-8 opacity-60" />
                      </div>
                    )}
                    {product.badge && (
                      <span
                        className="absolute top-2.5 left-2.5 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                        style={{ backgroundColor: themeAccent }}
                      >
                        {product.badge}
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      {product.category && (
                        <span className="text-[10px] uppercase tracking-wider font-bold text-[#9A3412] block mb-0.5">
                          {product.category}
                        </span>
                      )}
                      <h3 className="font-serif font-bold text-base text-[#1C1917] leading-snug">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="text-xs text-[#57534E] mt-1 line-clamp-2">
                          {product.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[#F5EBE0] flex items-center justify-between gap-3">
                      <span className="text-base font-extrabold text-[#1C1917]">
                        Rs {product.price.toLocaleString("en-PK")}
                      </span>

                      {inCart ? (
                        <div className="flex items-center bg-[#FEF3C7] rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, inCart.qty - 1)}
                            className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-[#1C1917]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold">{inCart.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, inCart.qty + 1)}
                            disabled={inCart.qty >= product.stock}
                            className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-[#1C1917] disabled:opacity-40"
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
                          className="py-2 px-4 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-95"
                          style={{ backgroundColor: themeAccent }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Home Kitchen Hygiene & Tiffin Standards */}
        <section id="standards" className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="bg-white rounded-2xl border border-[#EADBC8] p-5 space-y-1.5">
            <ShieldCheck className="w-5 h-5 text-[#C2410C]" />
            <h3 className="font-serif font-bold text-sm text-[#1C1917]">Home-Kitchen Hygiene</h3>
            <p className="text-xs text-[#57534E]">Prepared in a clean family kitchen using quality oil and whole spices.</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#EADBC8] p-5 space-y-1.5">
            <Clock className="w-5 h-5 text-[#C2410C]" />
            <h3 className="font-serif font-bold text-sm text-[#1C1917]">Cooked Fresh to Order</h3>
            <p className="text-xs text-[#57534E]">Zero commercial preservatives — small daily batches made fresh.</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#EADBC8] p-5 space-y-1.5">
            <MessageCircle className="w-5 h-5 text-[#25D366]" />
            <h3 className="font-serif font-bold text-sm text-[#1C1917]">Custom Spice & Tiffins</h3>
            <p className="text-xs text-[#57534E]">Request mild spice, less oil, or monthly lunch tiffins on WhatsApp.</p>
          </div>
        </section>
      </main>

      {tiffinModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-[#FFF9F0] rounded-t-3xl sm:rounded-3xl border border-[#EADBC8] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C2410C]">
                  Homemade Meal Plans
                </span>
                <h3 className="font-serif font-bold text-lg text-[#1C1917]">
                  Tiffin & Catering Request
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTiffinModalOpen(false)}
                className="p-1.5 rounded-xl bg-white border border-[#EADBC8] text-[#1C1917]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleTiffinSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">Meal Plan</label>
                <select
                  value={selectedPlan}
                  onChange={(e) => setSelectedPlan(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D6BFA6] rounded-xl text-xs bg-white font-medium"
                >
                  {TIFFIN_PLANS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">Servings / People</label>
                <input
                  type="text"
                  value={peopleCount}
                  onChange={(e) => setPeopleCount(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D6BFA6] rounded-xl text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Preferences / Spice Level
                </label>
                <textarea
                  rows={2}
                  value={mealNotes}
                  onChange={(e) => setMealNotes(e.target.value)}
                  placeholder="e.g. Mild spice, 2 rotis with lunch box"
                  className="w-full px-3.5 py-2.5 border border-[#D6BFA6] rounded-xl text-xs bg-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Send Inquiry on WhatsApp</span>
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
              className="w-full py-3.5 px-5 rounded-2xl text-white shadow-xl flex items-center justify-between font-bold text-sm"
              style={{ backgroundColor: themeAccent }}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center text-xs font-bold">
                  {itemCount}
                </span>
                <span>Checkout Basket</span>
              </div>
              <span>Rs {total.toLocaleString("en-PK")}</span>
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}
