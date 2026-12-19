"use client";

import {
  ShoppingBag,
  Scissors,
  Ruler,
  Sparkles,
  Utensils,
  UtensilsCrossed,
  Shirt,
  Flame,
} from "lucide-react";

type PreviewProps = {
  templateId: string;
  storeName?: string;
  tagline?: string;
  description?: string;
  heroCtaText?: string;
  heroBadge?: string;
  heroImageStyle?: "front" | "background";
  announcement?: string;
  accentColor?: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  city?: string;
  compact?: boolean;
};

export default function TemplateLayoutPreview({
  templateId,
  storeName = "Your Brand",
  tagline,
  description,
  heroCtaText,
  heroBadge,
  heroImageStyle = "front",
  announcement,
  accentColor,
  logoUrl,
  bannerUrl,
  city = "Lahore",
  compact = false,
}: PreviewProps) {
  const brand = storeName.trim() || "Your Brand";
  const isBg = Boolean(bannerUrl && heroImageStyle === "background");
  const isFront = Boolean(bannerUrl && heroImageStyle !== "background");
  const textScale = compact ? "text-[11px]" : "text-xs";

  if (templateId === "nail_studio") {
    const color = accentColor || "#e18299";
    return (
      <div className={`w-full bg-[#FDFAF2] text-[#231B1E] rounded-xl overflow-hidden border-2 border-[#231B1E] ${textScale}`}>
        {announcement && (
          <div className="bg-[#C56A81] text-white text-[9px] font-bold py-1 px-2 text-center border-b-2 border-[#231B1E] truncate">
            {announcement}
          </div>
        )}
        <div className="px-3.5 py-2.5 border-b-2 border-[#231B1E] flex items-center justify-between bg-[#FDFAF2]">
          <div className="flex items-center gap-2 min-w-0">
            {logoUrl ? (
              <img src={logoUrl} alt="" className="w-6 h-6 rounded-full object-cover border-2 border-[#231B1E] shrink-0" />
            ) : (
              <div className="w-6 h-6 rounded-full border-2 border-[#231B1E] text-white flex items-center justify-center font-serif font-bold text-[10px] shrink-0" style={{ backgroundColor: color }}>
                {brand.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <span className="font-serif font-bold truncate block leading-tight">{brand}</span>
              <span className="text-[8px] font-bold text-[#C56A81] block">{city}</span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-white border border-[#231B1E] text-[9px] font-bold flex items-center gap-1" style={{ backgroundColor: color }}>
            <ShoppingBag className="w-2.5 h-2.5" /> Bag
          </span>
        </div>

        <div className={`relative border-b-2 border-[#231B1E] p-4 overflow-hidden ${isBg ? "bg-[#231B1E] text-white min-h-[140px] flex items-center" : "bg-gradient-to-b from-[#FDE8EE] to-[#FDFAF2]"}`}>
          {isBg && bannerUrl && (
            <>
              <img src={bannerUrl} alt="" className="absolute inset-0 w-full h-full object-cover object-center" />
              <div className="absolute inset-0 bg-[#231B1E]/65" />
            </>
          )}
          <div className={`relative w-full grid grid-cols-12 gap-3 items-center ${!isFront && !isBg ? "text-center" : ""}`}>
            <div className={`${isFront ? "col-span-7" : "col-span-12"} space-y-1.5`}>
              <div className={!isFront && !isBg ? "flex justify-center" : ""}>
                <svg viewBox="0 0 250 54" className="w-32 h-auto text-[#231B1E]">
                  <polygon points="30,14 5,27 30,40" fill="#C56A81" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
                  <polygon points="220,14 245,27 220,40" fill="#C56A81" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
                  <path d="M 25 10 Q 125 18 225 10 L 220 42 Q 125 50 30 42 Z" fill={color} stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M 28 14 Q 125 22 222 14" fill="none" stroke="#F4D35E" strokeWidth="1.6" strokeDasharray="3.5,3.5" />
                  <text x="125" y="30" fontSize="10.5" fontWeight="900" fill="#FDFAF2" textAnchor="middle" letterSpacing="1px">
                    {(heroBadge || "CUSTOMS OPEN ✓").toUpperCase().slice(0, 18)}
                  </text>
                </svg>
              </div>
              <h4 className="font-serif font-bold text-sm leading-snug">{tagline || "Handcrafted Custom Press-On Nails"}</h4>
              {description && <p className={`text-[9px] line-clamp-1 ${isBg ? "text-[#FDE8EE]" : "text-[#5A474D]"}`}>{description}</p>}
              <span className="inline-block px-3 py-1 rounded-full text-white border border-[#231B1E] text-[9px] font-bold" style={{ backgroundColor: color }}>
                {heroCtaText || "Browse Nail Sets"}
              </span>
            </div>
            {isFront && bannerUrl && (
              <div className="col-span-5 aspect-[4/3] rounded-xl overflow-hidden border-2 border-[#231B1E]">
                <img src={bannerUrl} alt="" className="w-full h-full object-cover object-center" />
              </div>
            )}
          </div>
        </div>

        <div className="p-3 grid grid-cols-3 gap-2">
          {["Blush Cateye", "Cherry Cult", "Prep Kit"].map((item) => (
            <div key={item} className="bg-white border-2 border-[#231B1E] rounded-xl p-2 space-y-1.5">
              <div className="aspect-square rounded-lg bg-[#FDE8EE] border border-[#231B1E] flex items-center justify-center text-[#C56A81]">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <p className="font-serif font-bold text-[10px] truncate">{item}</p>
              <div className="h-3 rounded-full border border-[#231B1E]" style={{ backgroundColor: color }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (templateId === "stitch_atelier") {
    const color = accentColor || "#b86b7e";
    return (
      <div className={`w-full bg-[#FBF6F3] text-[#2C1F24] rounded-xl overflow-hidden border border-[#D6B9C2] ${textScale}`}>
        {announcement && (
          <div className="text-white text-[9px] py-1 px-2 text-center truncate" style={{ backgroundColor: color }}>
            {announcement}
          </div>
        )}
        <div className="px-3.5 py-2.5 border-b border-dashed border-[#D6B9C2] flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            {logoUrl ? (
              <img src={logoUrl} alt="" className="w-6 h-6 rounded-full object-cover border border-[#D6B9C2] shrink-0" />
            ) : (
              <div className="w-6 h-6 rounded-full text-white flex items-center justify-center font-serif font-bold text-[10px] shrink-0" style={{ backgroundColor: color }}>
                {brand.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="font-serif font-bold truncate">{brand}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded border border-dashed border-[#B86B7E] text-[9px] font-semibold inline-flex items-center gap-1">
              <Ruler className="w-2.5 h-2.5" /> Size
            </span>
            <span className="px-2.5 py-1 rounded-lg text-white text-[9px] font-semibold" style={{ backgroundColor: color }}>
              Bag
            </span>
          </div>
        </div>
        <div className={`relative border-b border-[#EAD5DC] p-4 overflow-hidden ${isBg ? "bg-[#2C1F24] text-white min-h-[135px] flex items-center" : "bg-gradient-to-br from-[#FBF6F3] to-[#F7E8EC]"}`}>
          {isBg && bannerUrl && (
            <>
              <img src={bannerUrl} alt="" className="absolute inset-0 w-full h-full object-cover object-center" />
              <div className="absolute inset-0 bg-[#2C1F24]/65" />
            </>
          )}
          <div className={`relative w-full grid grid-cols-12 gap-3 items-center ${!isFront && !isBg ? "text-center" : ""}`}>
            <div className={`${isFront ? "col-span-7" : "col-span-12"} space-y-1.5`}>
              <span className="inline-flex items-center gap-1 text-[8px] uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-dashed bg-white" style={{ color, borderColor: color }}>
                <Scissors className="w-2.5 h-2.5" /> {heroBadge || "Made to Measure"}
              </span>
              <h4 className="font-serif font-bold text-sm leading-snug">{tagline || "Homemade Stitching & Embroidery"}</h4>
              {description && <p className={`text-[9px] line-clamp-1 ${isBg ? "text-[#F7E4EA]" : "text-[#6E535C]"}`}>{description}</p>}
            </div>
            {isFront && bannerUrl && (
              <div className="col-span-5 p-1 bg-white rounded-xl border border-dashed border-[#C56A81]">
                <img src={bannerUrl} alt="" className="w-full aspect-[4/3] rounded-lg object-cover object-center" />
              </div>
            )}
          </div>
        </div>
        <div className="p-3 grid grid-cols-3 gap-2">
          {["Custom Kurti", "Chikankari", "Bridal Stitch"].map((item) => (
            <div key={item} className="bg-white border border-[#EAD5DC] rounded-xl p-2 space-y-1.5">
              <div className="aspect-[3/4] rounded-lg bg-[#F7E8EC] flex items-center justify-center text-[#B86B7E]">
                <Scissors className="w-4 h-4 opacity-60" />
              </div>
              <p className="font-serif font-bold text-[10px] truncate">{item}</p>
              <div className="h-3 rounded-md" style={{ backgroundColor: color }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (templateId === "restaurant") {
    const color = accentColor || "#dc2626";
    return (
      <div className={`w-full bg-[#FFFDF2] text-[#1F2937] rounded-xl overflow-hidden border border-[#FDE68A] ${textScale}`}>
        {announcement && (
          <div className="text-white text-[9px] font-bold py-1 px-2 text-center truncate" style={{ backgroundColor: color }}>
            {announcement}
          </div>
        )}
        <div className="px-3.5 py-2.5 bg-[#FEF9E7] border-b border-[#FDE68A] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {logoUrl ? (
              <img src={logoUrl} alt="" className="w-6 h-6 rounded-full object-cover border border-[#FCA5A5] shrink-0" />
            ) : (
              <div className="w-6 h-6 rounded-full text-white flex items-center justify-center shrink-0" style={{ backgroundColor: color }}>
                <Utensils className="w-3 h-3" />
              </div>
            )}
            <span className="font-serif font-bold truncate">{brand}</span>
          </div>
          <div className="flex gap-1 bg-[#FEF3C7] p-0.5 rounded-lg text-[9px] font-bold">
            <span className="px-2 py-0.5 rounded bg-white text-[#991B1B]">Delivery</span>
            <span className="px-2 py-0.5 text-[#78350F]">Pickup</span>
          </div>
        </div>
        <div className={`relative border-b border-[#FDE68A] p-4 overflow-hidden ${isBg ? "bg-[#1F2937] text-white min-h-[135px] flex items-center" : "bg-gradient-to-br from-[#FEF9E7] via-[#FFFDF2] to-[#FEE2E2]"}`}>
          {isBg && bannerUrl && (
            <>
              <img src={bannerUrl} alt="" className="absolute inset-0 w-full h-full object-cover object-center" />
              <div className="absolute inset-0 bg-black/65" />
            </>
          )}
          <div className={`relative w-full grid grid-cols-12 gap-3 items-center ${!isFront && !isBg ? "text-center" : ""}`}>
            <div className={`${isFront ? "col-span-7" : "col-span-12"} space-y-1.5`}>
              <span className="inline-flex items-center gap-1 text-[8px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5]">
                <Flame className="w-2.5 h-2.5" /> {heroBadge || "Kitchen Open"}
              </span>
              <h4 className="font-serif font-bold text-sm leading-snug">{tagline || "Freshly Prepared Meals Served Hot"}</h4>
              <p className={`text-[9px] ${isBg ? "text-[#FEF3C7]" : "text-[#78350F]"}`}>{city} • Delivery &amp; Pickup</p>
            </div>
            {isFront && bannerUrl && (
              <div className="col-span-5 aspect-[16/10] rounded-xl overflow-hidden border border-[#FCA5A5]">
                <img src={bannerUrl} alt="" className="w-full h-full object-cover object-center" />
              </div>
            )}
          </div>
        </div>
        <div className="p-3 grid grid-cols-2 gap-2">
          {["Smash Burger", "Chicken Biryani"].map((dish) => (
            <div key={dish} className="bg-white border border-[#FDE68A] rounded-xl p-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold text-[10px] truncate">{dish}</p>
                  <p className="text-[9px] font-bold text-[#991B1B]">Rs 850</p>
                </div>
              </div>
              <span className="w-5 h-5 rounded-lg text-white flex items-center justify-center font-bold text-[10px]" style={{ backgroundColor: color }}>+</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (templateId === "home_cooking") {
    const color = accentColor || "#c2410c";
    return (
      <div className={`w-full bg-[#FFF9F0] text-[#1C1917] rounded-xl overflow-hidden border border-[#EADBC8] ${textScale}`}>
        {announcement && (
          <div className="text-white text-[9px] font-bold py-1 px-2 text-center truncate" style={{ backgroundColor: color }}>
            {announcement}
          </div>
        )}
        <div className="px-3.5 py-2.5 border-b border-[#EADBC8] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {logoUrl ? (
              <img src={logoUrl} alt="" className="w-6 h-6 rounded-full object-cover border border-[#D6BFA6] shrink-0" />
            ) : (
              <div className="w-6 h-6 rounded-full text-white flex items-center justify-center shrink-0" style={{ backgroundColor: color }}>
                <UtensilsCrossed className="w-3 h-3" />
              </div>
            )}
            <span className="font-serif font-bold truncate">{brand}</span>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#78350F] text-[9px] font-bold">
            Weekly Tiffin
          </span>
        </div>
        <div className={`relative border-b border-[#EADBC8] p-4 overflow-hidden ${isBg ? "bg-[#1C1917] text-white min-h-[135px] flex items-center" : "bg-gradient-to-br from-[#FFF9F0] to-[#FFEDD5]"}`}>
          {isBg && bannerUrl && (
            <>
              <img src={bannerUrl} alt="" className="absolute inset-0 w-full h-full object-cover object-center" />
              <div className="absolute inset-0 bg-black/65" />
            </>
          )}
          <div className={`relative w-full grid grid-cols-12 gap-3 items-center ${!isFront && !isBg ? "text-center" : ""}`}>
            <div className={`${isFront ? "col-span-7" : "col-span-12"} space-y-1.5`}>
              <span className="text-[8px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white border border-[#EADBC8] text-[#9A3412] inline-block">
                {heroBadge || "Fresh Home Kitchen"}
              </span>
              <h4 className="font-serif font-bold text-sm leading-snug">{tagline || "100% Hygienic Homemade Ghar Ka Khana"}</h4>
            </div>
            {isFront && bannerUrl && (
              <div className="col-span-5 aspect-[16/10] rounded-xl overflow-hidden border border-[#EADBC8]">
                <img src={bannerUrl} alt="" className="w-full h-full object-cover object-center" />
              </div>
            )}
          </div>
        </div>
        <div className="p-3 grid grid-cols-2 gap-2">
          {["Homemade Daal Chawal", "Frozen Shami Kabab"].map((meal) => (
            <div key={meal} className="bg-white border border-[#EADBC8] rounded-xl p-2 space-y-1.5">
              <div className="aspect-[16/10] rounded-lg bg-[#FEF3C7]/60 flex items-center justify-center text-[#C2410C]">
                <UtensilsCrossed className="w-4 h-4 opacity-60" />
              </div>
              <p className="font-serif font-bold text-[10px] truncate">{meal}</p>
              <div className="h-3 rounded-lg" style={{ backgroundColor: color }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // clothing_cream
  const color = accentColor || "#18181b";
  return (
    <div className={`w-full bg-[#FAF8F3] text-[#111111] rounded-xl overflow-hidden border border-[#E5E0D5] ${textScale}`}>
      {announcement && (
        <div className="bg-[#18181B] text-[#FAF8F3] text-[9px] py-1 px-2 text-center truncate">
          {announcement}
        </div>
      )}
      <div className="px-3.5 py-2.5 border-b border-[#E5E0D5] flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          {logoUrl ? (
            <img src={logoUrl} alt="" className="w-6 h-6 rounded-md object-cover border border-[#D8D2C5] shrink-0" />
          ) : (
            <div className="w-6 h-6 rounded-md text-white flex items-center justify-center font-serif font-bold text-[10px] shrink-0" style={{ backgroundColor: color }}>
              {brand.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="font-serif font-bold truncate">{brand}</span>
        </div>
        <span className="px-2.5 py-1 rounded-md text-white text-[9px] font-semibold" style={{ backgroundColor: color }}>
          Bag (0)
        </span>
      </div>
      <div className={`relative border-b border-[#E5E0D5] p-4 overflow-hidden ${isBg ? "bg-[#18181B] text-white min-h-[135px] flex items-center" : "bg-[#F3EFE6]"}`}>
        {isBg && bannerUrl && (
          <>
            <img src={bannerUrl} alt="" className="absolute inset-0 w-full h-full object-cover object-center" />
            <div className="absolute inset-0 bg-black/60" />
          </>
        )}
        <div className={`relative w-full grid grid-cols-12 gap-3 items-center ${!isFront && !isBg ? "text-center" : ""}`}>
          <div className={`${isFront ? "col-span-7" : "col-span-12"} space-y-1.5`}>
            <span className="text-[8px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-white text-[#111111] border border-[#D8D2C5] inline-block">
              {heroBadge || "New Arrival"}
            </span>
            <h4 className="font-serif font-bold text-sm leading-snug">{tagline || "Timeless Silhouettes & Everyday Pret"}</h4>
            {description && <p className={`text-[9px] line-clamp-1 ${isBg ? "text-zinc-200" : "text-zinc-600"}`}>{description}</p>}
          </div>
          {isFront && bannerUrl && (
            <div className="col-span-5 aspect-[4/3] rounded-lg overflow-hidden border border-[#D8D2C5]">
              <img src={bannerUrl} alt="" className="w-full h-full object-cover object-center" />
            </div>
          )}
        </div>
      </div>
      <div className="p-3 grid grid-cols-3 gap-2">
        {["Linen Kurta", "3-Pc Lawn", "Shawl Pret"].map((item) => (
          <div key={item} className="bg-white border border-[#E5E0D5] rounded-lg p-1.5 space-y-1.5">
            <div className="aspect-[3/4] rounded bg-[#EFECE4] flex items-center justify-center text-zinc-400">
              <Shirt className="w-4 h-4" />
            </div>
            <p className="font-serif font-bold text-[10px] truncate">{item}</p>
            <div className="h-3 rounded" style={{ backgroundColor: color }} />
          </div>
        ))}
      </div>
    </div>
  );
}
