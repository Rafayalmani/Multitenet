-- CreateTable
CREATE TABLE "Template" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "componentKey" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Template_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Template_slug_key" ON "Template"("slug");

-- Seed initial templates
INSERT INTO "Template" ("id", "slug", "name", "category", "componentKey", "isActive")
VALUES
  ('tpl_generic', 'generic', 'Generic Storefront', 'generic', 'GenericStorefront', true),
  ('tpl_restaurant', 'restaurant-dine', 'Restaurant (Dine / Delivery)', 'food', 'RestaurantStorefront', true)
ON CONFLICT ("slug") DO NOTHING;
