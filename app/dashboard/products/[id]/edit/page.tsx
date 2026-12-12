import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import ProductForm from "../../ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getSession();
  if (!session || !session.tenantId) return notFound();

  const [product, tenant] = await Promise.all([
    prisma.product.findFirst({
      where: {
        id: params.id,
        tenantId: session.tenantId,
      },
    }),
    prisma.tenant.findUnique({
      where: { id: session.tenantId },
      select: { templateId: true },
    }),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <ProductForm
      initialData={product}
      isRestaurant={tenant?.templateId === "restaurant" || tenant?.templateId === "restaurant-dine"}
    />
  );
}
