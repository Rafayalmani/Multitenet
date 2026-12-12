import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import OrderListClient from "./OrderListClient";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await getSession();
  if (!session || !session.tenantId) return null;

  const orders = await prisma.order.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  return <OrderListClient initialOrders={orders} />;
}
