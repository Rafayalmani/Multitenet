import { notFound } from "next/navigation";
import { getTenantBySubdomain } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
import { getStorefront } from "@/components/storefront/registry";

export const revalidate = 0;

export default async function SubdomainStorefrontPage({
  params,
}: {
  params: { subdomain: string };
}) {
  const tenant = await getTenantBySubdomain(params.subdomain);

  if (!tenant) {
    notFound();
  }

  const products = await prisma.product.findMany({
    where: {
      tenantId: tenant.id,
      isActive: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const Storefront = getStorefront(tenant.templateId);

  if (tenant.templateId === "restaurant" || tenant.templateId === "restaurant-dine") {
    return (
      <div className={`template-restaurant theme-${tenant.theme || "default"}`}>
        <Storefront tenant={tenant} products={products} />
      </div>
    );
  }

  return <Storefront tenant={tenant} products={products} />;
}
