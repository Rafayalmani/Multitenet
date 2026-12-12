import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import OrderDetailClient from "./OrderDetailClient";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getSession();
  if (!session || !session.tenantId) return notFound();

  const order = await prisma.order.findFirst({
    where: {
      id: params.id,
      tenantId: session.tenantId,
    },
  });

  if (!order) {
    notFound();
  }

  return <OrderDetailClient order={order} />;
}
