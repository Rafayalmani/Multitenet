import NailStudioStorefront from "./templates/NailStudioStorefront";
import StitchAtelierStorefront from "./templates/StitchAtelierStorefront";
import ClothingCreamStorefront from "./templates/ClothingCreamStorefront";
import RestaurantStorefront from "./RestaurantStorefront";
import HomeCookingStorefront from "./templates/HomeCookingStorefront";
import { Tenant, Product } from "@prisma/client";

export const STOREFRONT_REGISTRY = {
  nail_studio: NailStudioStorefront,
  stitch_atelier: StitchAtelierStorefront,
  clothing_cream: ClothingCreamStorefront,
  restaurant: RestaurantStorefront,
  home_cooking: HomeCookingStorefront,

  // Backward-compatible mappings
  boutique: ClothingCreamStorefront,
  generic: ClothingCreamStorefront,
  modern_minimal: ClothingCreamStorefront,
  "restaurant-dine": RestaurantStorefront,
} as const;

export type StorefrontProps = {
  tenant: Tenant & { theme?: string };
  products: Product[];
};

export function getStorefront(templateSlug: string) {
  const normalized = (templateSlug || "clothing_cream").toLowerCase();
  return (
    STOREFRONT_REGISTRY[normalized as keyof typeof STOREFRONT_REGISTRY] ??
    STOREFRONT_REGISTRY.clothing_cream
  );
}
