import Link from "next/link";

export default function ProductNotFound() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center bg-surface-dark px-5 text-center">
      <p className="text-6xl font-serif text-gold/30">404</p>
      <h1 className="mt-4 font-serif text-2xl font-medium">
        Fragrance Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted">
        The perfume you&apos;re looking for doesn&apos;t exist or may have been
        removed from our collection.
      </p>
      <Link href="/products" className="btn-outline mt-8">
        Browse Collection
      </Link>
    </section>
  );
}
