"use client";

import ProductCard from "@/components/ProductCard";
import type { ProductRead } from "@/types/api";

interface ProductGridProps {
  products: ProductRead[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <svg
          width="56"
          height="56"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="mb-4 text-muted/40"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <p className="font-serif text-xl text-white/60">No fragrances found</p>
        <p className="mt-2 text-sm text-muted">
          Try adjusting your filters or search terms.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product, index) => (
        <div
          key={product.id}
          className="animate-slide-up opacity-0"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
