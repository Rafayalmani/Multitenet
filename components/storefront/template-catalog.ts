export type TemplateSpec = {
  id: string;
  name: string;
  badge: string;
  businessTypes: string;
  paletteLabel: string;
  swatches: [string, string, string];
  navbarStyle: string;
  heroStyle: string;
  showcaseStyle: string;
  defaultColor: string;
  defaultTagline: string;
  defaultCta: string;
  defaultBadge: string;
  description: string;
};

export const WEBSITE_TEMPLATES: TemplateSpec[] = [
  {
    id: "nail_studio",
    name: "Pink Nail & Beauty Studio",
    badge: "Baby Pink & Cream",
    businessTypes: "Press-On Nails, Nail Art & Prep Kits",
    paletteLabel: "Cream, Baby Pink & Rose",
    swatches: ["#FDFAF2", "#FDE8EE", "#E18299"],
    navbarStyle: "Cream bar + Custom Request pill + Bag",
    heroStyle: "Baby-pink gradient with ribbon badge & photo frame",
    showcaseStyle: "Ink-bordered cards + custom nail sizing modal",
    defaultColor: "#e18299",
    defaultTagline: "Handcrafted Custom Press-On Nails in Pakistan",
    defaultCta: "Browse Nail Sets",
    defaultBadge: "CUSTOMS OPEN ✓",
    description:
      "Warm cream and baby-pink indie studio featuring the signature ribbon banner, custom press-on sizing requests on WhatsApp, and prep kits.",
  },
  {
    id: "stitch_atelier",
    name: "Homemade Stitching Studio",
    badge: "Blush Cream & Mauve",
    businessTypes: "Custom Stitching, Tailoring & Embroidery",
    paletteLabel: "Ivory Cream, Blush & Dusty Rose",
    swatches: ["#FAF6F2", "#F7E8EC", "#B86B7E"],
    navbarStyle: "Stitched dashed bar + Custom Size guide + Bag",
    heroStyle: "Editorial blush hero with dashed studio frame",
    showcaseStyle: "Portrait outfit cards + custom measurement modal",
    defaultColor: "#b86b7e",
    defaultTagline: "Homemade Stitching, Embroidery & Made-to-Measure Outfits",
    defaultCta: "View Designs",
    defaultBadge: "Made to Measure",
    description:
      "Tailored for home-based stitching and embroidery creators with built-in chest/length measurement collection straight to WhatsApp.",
  },
  {
    id: "clothing_cream",
    name: "Cream Clothing & Apparel",
    badge: "Cream, Charcoal & Black",
    businessTypes: "Ready-to-Wear, Pret, Lawn & Mens/Womenswear",
    paletteLabel: "Linen Cream, Warm Stone & Black",
    swatches: ["#FAF8F3", "#EFECE4", "#18181B"],
    navbarStyle: "Editorial centered brand + collection tabs + Search",
    heroStyle: "Split lookbook hero with crisp garment framing",
    showcaseStyle: "Clean 4-column lookbook grid + fabric care guide",
    defaultColor: "#18181b",
    defaultTagline: "Timeless Silhouettes & Everyday Pret Crafted in Pakistan",
    defaultCta: "Shop Collection",
    defaultBadge: "New Arrival",
    description:
      "High-fashion cream, warm stone, and charcoal storefront for apparel labels featuring lookbook grids, search, and Cash on Delivery.",
  },
  {
    id: "restaurant",
    name: "Restaurant & Cafe",
    badge: "Light Yellow & Light Red",
    businessTypes: "Restaurants, Fast Food, Cafes & Bakeries",
    paletteLabel: "Light Butter Yellow, Soft Red & Charcoal",
    swatches: ["#FEF9E7", "#FEE2E2", "#DC2626"],
    navbarStyle: "Sticky order header + Delivery/Pickup toggle",
    heroStyle: "Warm yellow-to-coral hero with hours & quick menu CTA",
    showcaseStyle: "Category jump menu + appetizing split dish cards",
    defaultColor: "#dc2626",
    defaultTagline: "Freshly Prepared Meals Served Hot — Delivery & Pickup",
    defaultCta: "Explore Menu",
    defaultBadge: "Kitchen Open",
    description:
      "Vibrant light yellow and soft red dining storefront with Delivery vs Pickup switch, sticky category tabs, and instant WhatsApp food ordering.",
  },
  {
    id: "home_cooking",
    name: "Homemade Cooking & Kitchen",
    badge: "Warm Cream & Terracotta",
    businessTypes: "Home Chefs, Tiffin Plans, Desi Food & Frozen Items",
    paletteLabel: "Kitchen Cream, Honey & Terracotta",
    swatches: ["#FFF9F0", "#FEF3C7", "#C2410C"],
    navbarStyle: "Warm kitchen bar + Weekly Tiffin inquiry + Basket",
    heroStyle: "Home-kitchen hero with daily fresh batch guarantee",
    showcaseStyle: "Meal cards + custom tiffin / party order WhatsApp drawer",
    defaultColor: "#c2410c",
    defaultTagline: "100% Hygienic Homemade Ghar Ka Khana, Fresh Daily",
    defaultCta: "View Today's Menu",
    defaultBadge: "Fresh Home Kitchen",
    description:
      "Built for home chefs and cloud kitchens selling daily meals, frozen parathas/samosas, cakes, and monthly tiffin plans via WhatsApp.",
  },
];

export function getTemplateSpec(id?: string | null): TemplateSpec {
  const normalized = (id || "clothing_cream").toLowerCase();
  if (normalized === "boutique" || normalized === "generic" || normalized === "modern_minimal") {
    return WEBSITE_TEMPLATES.find((t) => t.id === "clothing_cream")!;
  }
  if (normalized === "restaurant-dine") {
    return WEBSITE_TEMPLATES.find((t) => t.id === "restaurant")!;
  }
  return WEBSITE_TEMPLATES.find((t) => t.id === normalized) || WEBSITE_TEMPLATES[2];
}

