import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import ProductForm from "../ProductForm";

export default async function NewProductPage() {
  const session = await getSession();
  let isRestaurant = false;

  if (session?.tenantId) {
    const tenant = await prisma.tenant.findUnique({
      where: { id: session.tenantId },
      select: { templateId: true },
    });
    if (tenant?.templateId === "restaurant" || tenant?.templateId === "restaurant-dine") {
      isRestaurant = true;
    }
  }

  return <ProductForm isRestaurant={isRestaurant} />;
}
