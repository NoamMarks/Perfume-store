"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

import api, { ApiClientError } from "@/lib/apiClient";
import { useAuthStore } from "@/lib/store";
import type { ProductCreate, ProductRead, ProductUpdate } from "@/types/api";

// ============================================================
// Cloudinary unsigned upload helper
// ============================================================

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "";

async function uploadToCloudinary(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: form },
  );

  if (!res.ok) {
    throw new Error(`Cloudinary upload failed (${res.status})`);
  }

  const data = (await res.json()) as { secure_url: string };
  return data.secure_url;
}

// ============================================================
// Types
// ============================================================

type FormData = {
  name: string;
  brand: string;
  concentration: string;
  description: string;
  top_notes: string;
  heart_notes: string;
  base_notes: string;
  price: string;
  stock_quantity: string;
  image_url: string;
};

const EMPTY_FORM: FormData = {
  name: "",
  brand: "",
  concentration: "Eau de Parfum",
  description: "",
  top_notes: "",
  heart_notes: "",
  base_notes: "",
  price: "",
  stock_quantity: "0",
  image_url: "",
};

const CONCENTRATIONS = [
  "Eau de Cologne",
  "Eau de Toilette",
  "Eau de Parfum",
  "Parfum",
  "Extrait de Parfum",
];

// ============================================================
// Modal (Create / Edit)
// ============================================================

function ProductModal({
  product,
  onClose,
  onSaved,
  token,
}: {
  product: ProductRead | null;
  onClose: () => void;
  onSaved: () => void;
  token: string;
}) {
  const isEdit = product !== null;

  const [form, setForm] = useState<FormData>(
    isEdit
      ? {
          name: product.name,
          brand: product.brand,
          concentration: product.concentration,
          description: product.description,
          top_notes: product.top_notes,
          heart_notes: product.heart_notes,
          base_notes: product.base_notes,
          price: product.price.toString(),
          stock_quantity: product.stock_quantity.toString(),
          image_url: product.image_url ?? "",
        }
      : EMPTY_FORM,
  );

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!CLOUD_NAME || !UPLOAD_PRESET) {
      setError(
        "Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in .env.local.",
      );
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const url = await uploadToCloudinary(file);
      setForm((prev) => ({ ...prev, image_url: url }));
    } catch {
      setError("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const price = parseFloat(form.price);
    const stock_quantity = parseInt(form.stock_quantity, 10);

    if (isNaN(price) || price <= 0) {
      setError("Price must be a positive number.");
      setSaving(false);
      return;
    }

    try {
      if (isEdit) {
        const payload: ProductUpdate = {
          name: form.name,
          brand: form.brand,
          concentration: form.concentration,
          description: form.description,
          top_notes: form.top_notes,
          heart_notes: form.heart_notes,
          base_notes: form.base_notes,
          price,
          stock_quantity,
          image_url: form.image_url || null,
        };
        await api.products.update(token, product.id, payload);
      } else {
        const payload: ProductCreate = {
          name: form.name,
          brand: form.brand,
          concentration: form.concentration,
          description: form.description,
          top_notes: form.top_notes,
          heart_notes: form.heart_notes,
          base_notes: form.base_notes,
          price,
          stock_quantity,
          image_url: form.image_url || null,
        };
        await api.products.create(token, payload);
      }
      onSaved();
    } catch (err) {
      setSaving(false);
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    }
  }

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const inputClass =
    "w-full rounded-sm border border-gold/15 bg-surface-dark px-3 py-2 text-sm text-white/90 placeholder:text-muted/30 outline-none focus:border-gold/40 focus:ring-1 focus:ring-gold/20 transition-colors";

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto pt-10 pb-10 px-4">
        <div
          className="w-full max-w-2xl rounded-sm border border-gold/[0.08] bg-surface p-6 sm:p-8 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-xl font-medium">
              {isEdit ? "Edit Product" : "Add New Product"}
            </h2>
            <button
              onClick={onClose}
              className="p-1 text-muted hover:text-gold transition-colors"
              aria-label="Close modal"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Row: Name + Brand */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Name</label>
                <input name="name" value={form.name} onChange={handleChange} required className={inputClass} placeholder="Midnight Oud" />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Brand</label>
                <input name="brand" value={form.brand} onChange={handleChange} required className={inputClass} placeholder="Deluxe Sense" />
              </div>
            </div>

            {/* Row: Concentration + Price + Stock */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Concentration</label>
                <select name="concentration" value={form.concentration} onChange={handleChange} className={inputClass}>
                  {CONCENTRATIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Price ($)</label>
                <input name="price" type="number" step="0.01" min="0.01" value={form.price} onChange={handleChange} required className={inputClass} placeholder="195.00" />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Stock</label>
                <input name="stock_quantity" type="number" min="0" value={form.stock_quantity} onChange={handleChange} className={inputClass} />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={3} className={inputClass + " resize-none"} placeholder="A bold, smoky fragrance…" />
            </div>

            {/* Notes row */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Top Notes</label>
                <input name="top_notes" value={form.top_notes} onChange={handleChange} className={inputClass} placeholder="Bergamot, Saffron" />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Heart Notes</label>
                <input name="heart_notes" value={form.heart_notes} onChange={handleChange} className={inputClass} placeholder="Rose, Jasmine" />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Base Notes</label>
                <input name="base_notes" value={form.base_notes} onChange={handleChange} className={inputClass} placeholder="Oud, Amber, Musk" />
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Product Image
              </label>
              <div className="flex items-center gap-4">
                {form.image_url && (
                  <div className="relative h-16 w-12 flex-shrink-0 overflow-hidden rounded-sm border border-gold/10">
                    <Image src={form.image_url} alt="Preview" fill sizes="48px" className="object-cover" />
                  </div>
                )}
                <div className="flex-1">
                  <label className="flex cursor-pointer items-center gap-2 rounded-sm border border-dashed border-gold/20 px-4 py-3 text-xs text-muted transition-colors hover:border-gold/40 hover:text-gold-light">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    {uploading ? "Uploading…" : "Upload to Cloudinary"}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>
              {/* Or paste URL */}
              <input
                name="image_url"
                value={form.image_url}
                onChange={handleChange}
                className={inputClass + " mt-2"}
                placeholder="Or paste image URL directly…"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-sm border border-red-500/20 bg-red-500/5 px-4 py-2.5">
                <p className="text-xs text-red-400">{error}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-outline py-2 px-5 text-xs">
                Cancel
              </button>
              <button type="submit" disabled={saving || uploading} className="btn-gold py-2 px-6 text-xs">
                {saving ? "Saving…" : isEdit ? "Update Product" : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

// ============================================================
// Page
// ============================================================

export default function AdminProductsPage() {
  const token = useAuthStore((s) => s.token);

  const [products, setProducts] = useState<ProductRead[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductRead | null>(null);

  // Delete confirmation
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchProducts = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const page = await api.products.list({ limit: 100 });
      setProducts(page.items);
      setTotal(page.total);
    } catch {
      setError("Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function handleEdit(p: ProductRead) {
    setEditingProduct(p);
    setModalOpen(true);
  }

  function handleAddNew() {
    setEditingProduct(null);
    setModalOpen(true);
  }

  function handleModalSaved() {
    setModalOpen(false);
    setEditingProduct(null);
    fetchProducts();
  }

  async function handleDelete(id: number) {
    if (!token) return;
    setDeletingId(id);
    try {
      await api.products.delete(token, id);
      fetchProducts();
    } catch (err) {
      if (err instanceof ApiClientError) {
        alert(err.message);
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-medium">Products</h1>
          <p className="mt-1 text-sm text-muted">
            {total} fragrance{total !== 1 ? "s" : ""} in your collection
          </p>
        </div>
        <button onClick={handleAddNew} className="btn-gold py-2.5 px-5 text-xs gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Product
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-sm border border-red-500/20 bg-red-500/5 px-4 py-3">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-sm border border-gold/[0.08] bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gold/[0.08] text-left">
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted">Image</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted">Product</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted">Brand</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted">Concentration</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted text-right">Price</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted text-right">Stock</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/[0.04]">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={7} className="px-4 py-4">
                    <div className="skeleton h-4 w-full" />
                  </td>
                </tr>
              ))
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted">
                  No products yet. Click &quot;Add Product&quot; to create your first fragrance.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="group hover:bg-gold/[0.02] transition-colors">
                  {/* Thumbnail */}
                  <td className="px-4 py-3">
                    <div className="relative h-10 w-8 overflow-hidden rounded-sm bg-surface-light">
                      {p.image_url ? (
                        <Image src={p.image_url} alt={p.name} fill sizes="32px" className="object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted/20">
                          <svg width="12" height="12" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                            <rect x="18" y="4" width="12" height="5" rx="2" stroke="currentColor" strokeWidth="2" />
                            <path d="M14 16C14 13.79 15.79 12 18 12H30C32.21 12 34 13.79 34 16V40C34 42.76 31.76 45 29 45H19C16.24 45 14 42.76 14 40V16Z" stroke="currentColor" strokeWidth="2" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </td>
                  {/* Name */}
                  <td className="px-4 py-3 font-medium text-white/90">{p.name}</td>
                  {/* Brand */}
                  <td className="px-4 py-3 text-muted">{p.brand}</td>
                  {/* Concentration */}
                  <td className="px-4 py-3 text-muted text-xs">{p.concentration}</td>
                  {/* Price */}
                  <td className="px-4 py-3 text-right text-gold">${p.price.toFixed(2)}</td>
                  {/* Stock */}
                  <td className="px-4 py-3 text-right">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium
                      ${p.stock_quantity > 10 ? "text-emerald-400" : p.stock_quantity > 0 ? "text-amber-400" : "text-red-400"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full
                        ${p.stock_quantity > 10 ? "bg-emerald-400" : p.stock_quantity > 0 ? "bg-amber-400" : "bg-red-400"}`} />
                      {p.stock_quantity}
                    </span>
                  </td>
                  {/* Actions */}
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(p)}
                        className="rounded-sm p-1.5 text-muted/50 transition-colors hover:bg-gold/10 hover:text-gold"
                        aria-label={`Edit ${p.name}`}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        disabled={deletingId === p.id}
                        className="rounded-sm p-1.5 text-muted/50 transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                        aria-label={`Delete ${p.name}`}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalOpen && token && (
        <ProductModal
          product={editingProduct}
          onClose={() => { setModalOpen(false); setEditingProduct(null); }}
          onSaved={handleModalSaved}
          token={token}
        />
      )}
    </div>
  );
}
