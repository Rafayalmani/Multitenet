import { notFound } from "next/navigation";
import { getTenantBySubdomain } from "@/lib/tenant";
import { CartProvider } from "@/lib/cart";

export default async function StorefrontLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { subdomain: string };
}) {
  const tenant = await getTenantBySubdomain(params.subdomain);

  if (!tenant) {
    notFound();
  }

  return (
    <CartProvider subdomain={params.subdomain}>
      <div className="min-h-screen w-full flex flex-col relative overflow-x-hidden">
        {children}
      </div>
    </CartProvider>
  );
}
