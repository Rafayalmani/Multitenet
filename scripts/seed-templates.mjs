import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const TEMPLATES = [
  {
    slug: "nail_studio",
    name: "Pink Nail & Beauty Studio",
    category: "nails",
    componentKey: "NailStudioStorefront",
    description:
      "Cream & baby-pink indie studio with ribbon banner, custom press-on sets, prep supplies & WhatsApp sizing checkout.",
    isActive: true,
  },
  {
    slug: "stitch_atelier",
    name: "Homemade Stitching Studio",
    category: "stitch",
    componentKey: "StitchAtelierStorefront",
    description:
      "Blush ivory & mauve stitching boutique with measurement requests via WhatsApp.",
    isActive: true,
  },
  {
    slug: "clothing_cream",
    name: "Cream Clothing & Apparel",
    category: "clothing",
    componentKey: "ClothingCreamStorefront",
    description:
      "Linen cream, dark grey, and black editorial clothing boutique with lookbook product grid.",
    isActive: true,
  },
  {
    slug: "restaurant",
    name: "Restaurant & Cafe",
    category: "food",
    componentKey: "RestaurantStorefront",
    description:
      "Light yellow & light red dining storefront with Delivery/Pickup toggle and categorized food menu.",
    isActive: true,
  },
  {
    slug: "home_cooking",
    name: "Homemade Cooking & Kitchen",
    category: "home_cooking",
    componentKey: "HomeCookingStorefront",
    description:
      "Warm kitchen cream & terracotta home-chef storefront with tiffin and catering WhatsApp requests.",
    isActive: true,
  },
];

async function main() {
  console.log("Seeding 5 active templates...");
  // Deactivate any older slugs if present
  await prisma.template.updateMany({
    where: {
      slug: {
        notIn: TEMPLATES.map((t) => t.slug),
      },
    },
    data: { isActive: false },
  });

  for (const t of TEMPLATES) {
    const result = await prisma.template.upsert({
      where: { slug: t.slug },
      update: t,
      create: t,
    });
    console.log(`  - ${result.slug}: ${result.name}`);
  }
  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

