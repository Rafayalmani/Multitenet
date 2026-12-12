import { notFound } from "next/navigation";
import { getTenantBySubdomain } from "@/lib/tenant";
import CartCheckout from "@/components/storefront/CartCheckout";

export default async function SubdomainCartPage({
  params,
}: {
  params: { subdomain: string };
}) {
  const tenant = await getTenantBySubdomain(params.subdomain);

  if (!tenant) {
    notFound();
  }

  return (
    <CartCheckout
      tenant={tenant}
      isRestaurant={tenant.templateId === "restaurant" || tenant.templateId === "restaurant-dine"}
    />
  );
}
