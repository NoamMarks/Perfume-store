export default function CatalogLoading() {
  return (
    <section className="bg-surface-dark py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Header skeleton */}
        <div className="mb-10">
          <div className="skeleton mb-6 h-3 w-32" />
          <div className="skeleton mb-3 h-9 w-64" />
          <div className="skeleton h-4 w-40" />
        </div>

        {/* Grid skeleton */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-sm border border-gold/[0.06] bg-surface">
              {/* Image placeholder */}
              <div className="skeleton aspect-[3/4] w-full" />
              {/* Text placeholders */}
              <div className="space-y-3 p-4">
                <div className="skeleton h-2.5 w-20" />
                <div className="skeleton h-4 w-3/4" />
                <div className="flex items-end justify-between pt-2">
                  <div className="skeleton h-5 w-16" />
                  <div className="skeleton h-9 w-20 rounded-sm" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
