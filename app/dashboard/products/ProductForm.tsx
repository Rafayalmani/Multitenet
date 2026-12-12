"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Camera, Upload, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";

type ProductData = {
  id?: string;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  imageUrl?: string | null;
  category?: string | null;
  badge?: string | null;
  isActive?: boolean;
};

export default function ProductForm({
  initialData,
  isRestaurant = false,
}: {
  initialData?: ProductData;
  isRestaurant?: boolean;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [price, setPrice] = useState(initialData?.price !== undefined ? String(initialData.price) : "");
  const [stock, setStock] = useState(initialData?.stock !== undefined ? String(initialData.stock) : "25");
  const [category, setCategory] = useState(initialData?.category || "");
  const [badge, setBadge] = useState(initialData?.badge || "");
  const [imageUrl, setImageUrl] = useState<string | null>(initialData?.imageUrl || null);
  const [isActive, setIsActive] = useState(initialData?.isActive !== undefined ? initialData.isActive : true);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload image");
      }

      setImageUrl(data.url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    if (!cleanName) {
      setError("Please enter a product or service name");
      return;
    }

    const parsedPrice = parseInt(price, 10);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setError("Price must be a valid whole number (PKR)");
      return;
    }

    const parsedStock = parseInt(stock, 10);
    if (isNaN(parsedStock) || parsedStock < 0) {
      setError("Stock must be 0 or higher");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = initialData?.id ? `/api/products/${initialData.id}` : "/api/products";
      const method = initialData?.id ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          description: description.trim() || null,
          price: parsedPrice,
          stock: parsedStock,
          imageUrl,
          category: category.trim() || null,
          badge: badge.trim() || null,
          isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save item");
      }

      router.push("/dashboard/products");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/products"
          className="p-2 -ml-2 text-slate-500 hover:text-slate-900 rounded-xl hover:bg-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
          {initialData?.id ? "Edit Catalog Item" : "Add Catalog Item"}
        </h2>
      </div>

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm rounded-xl flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 space-y-5 shadow-xs">
        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-2">
            Product Photo (Auto-fits storefront cards)
          </label>
          <div className="flex items-center gap-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-24 h-24 rounded-xl border-2 border-dashed border-zinc-300 hover:border-[#18181B] bg-[#FAF8F5] flex flex-col items-center justify-center cursor-pointer overflow-hidden relative group transition-colors shrink-0"
            >
              {imageUrl ? (
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover object-center" />
              ) : uploadingImage ? (
                <Loader2 className="w-6 h-6 text-[#18181B] animate-spin" />
              ) : (
                <div className="text-center p-2 text-zinc-400 group-hover:text-[#18181B]">
                  <Camera className="w-6 h-6 mx-auto mb-1" />
                  <span className="text-[10px] font-medium block">Add photo</span>
                </div>
              )}
            </div>

            <div className="flex-1 space-y-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{imageUrl ? "Change photo" : "Upload photo"}</span>
              </button>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl(null)}
                  className="block text-xs text-red-600 hover:underline"
                >
                  Remove photo
                </button>
              )}
              <p className="text-[11px] text-slate-400">JPG, PNG or WebP up to 5MB</p>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="name" className="block text-xs font-semibold text-slate-700 mb-1">
            Item / Service Name *
          </label>
          <input
            id="name"
            type="text"
            placeholder="e.g. Handmade Leather Wallet"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-xs font-semibold text-slate-700 mb-1">
            Description (Optional)
          </label>
          <textarea
            id="description"
            rows={2}
            placeholder="Short details, dimensions, or ingredients"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="price" className="block text-xs font-semibold text-slate-700 mb-1">
              Price (PKR) *
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-xs font-bold text-slate-500 pointer-events-none">
                Rs
              </span>
              <input
                id="price"
                type="number"
                min="0"
                step="1"
                placeholder="1500"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl text-slate-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="stock" className="block text-xs font-semibold text-slate-700 mb-1">
              Stock Quantity *
            </label>
            <input
              id="stock"
              type="number"
              min="0"
              step="1"
              placeholder="25"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="category" className="block text-xs font-semibold text-slate-700 mb-1">
              Category {isRestaurant ? "(e.g. Mains, BBQ, Drinks)" : "(Optional)"}
            </label>
            <input
              id="category"
              type="text"
              placeholder={isRestaurant ? "Mains" : "e.g. Accessories"}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label htmlFor="badge" className="block text-xs font-semibold text-slate-700 mb-1">
              Highlight Tag (Optional)
            </label>
            <input
              id="badge"
              type="text"
              placeholder="e.g. Bestseller, 1-Yr Warranty"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>
        </div>

        <div className="pt-1 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-900 block">Visibility Status</span>
            <span className="text-[11px] text-slate-500 block">
              {isActive ? "Visible on your live storefront" : "Hidden from your storefront"}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            onClick={() => setIsActive(!isActive)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
              isActive ? "bg-[#18181B] justify-end" : "bg-zinc-300 justify-start"
            }`}
          >
            <div className="bg-white w-4 h-4 rounded-full shadow-md" />
          </button>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting || uploadingImage}
            className="w-full py-3.5 px-4 bg-[#18181B] hover:bg-zinc-800 text-white font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <span>{initialData?.id ? "Update Item" : "Publish to Storefront"}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
