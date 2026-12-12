import Link from "next/link";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Plus, Package, Edit } from "lucide-react";
import ProductActions from "./ProductActions";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const session = await getSession();
  if (!session || !session.tenantId) return null;

  const products = await prisma.product.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-950">Catalog</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            {products.length} original {products.length === 1 ? "item" : "items"} listed
          </p>
        </div>
        <Link
          href="/dashboard/products/new"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#18181B] hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Item</span>
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200 p-10 sm:p-14 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF8F5] border border-zinc-200 text-zinc-400 mx-auto flex items-center justify-center mb-4">
            <Package className="w-7 h-7" />
          </div>
          <h3 className="font-serif font-bold text-[#111111] text-lg">Your catalog is empty</h3>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1 mb-6 max-w-sm mx-auto">
            Add your first original product or menu item with your own photo and PKR price.
          </p>
          <Link
            href="/dashboard/products/new"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#18181B] text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-zinc-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Item</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className={`bg-white rounded-2xl border p-4 shadow-xs flex flex-col justify-between transition-all ${
                product.isActive ? "border-slate-200" : "border-slate-200 opacity-60 bg-slate-50/50"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center border border-slate-200">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="w-7 h-7 text-slate-300" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-950 text-sm truncate">
                      {product.name}
                    </h3>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                        product.isActive
                          ? "bg-indigo-50 text-indigo-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {product.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>

                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="text-sm font-bold text-slate-950">
                      Rs {product.price.toLocaleString("en-PK")}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        product.stock > 0 ? "text-slate-500" : "text-red-600 font-semibold"
                      }`}
                    >
                      {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                    </span>
                  </div>

                  {product.category && (
                    <span className="inline-block mt-1.5 text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                      {product.category}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <Link
                  href={`/dashboard/products/${product.id}/edit`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </Link>

                <ProductActions productId={product.id} isActive={product.isActive} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
