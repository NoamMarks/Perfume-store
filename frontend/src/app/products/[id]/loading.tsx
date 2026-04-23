export default function PDPLoading() {
  return (
    <section className="bg-surface-dark py-10 lg:py-16">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Breadcrumb skeleton */}
        <div className="skeleton mb-8 h-3 w-48" />

        {/* Split layout skeleton */}
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Image */}
          <div className="skeleton aspect-[3/4] w-full rounded-sm" />

          {/* Info */}
          <div className="flex flex-col gap-4">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-9 w-3/4" />
            <div className="skeleton h-4 w-20" />
            <div className="my-3 h-px bg-gold/10" />
            <div className="skeleton h-8 w-28" />
            <div className="space-y-2 mt-4">
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-5/6" />
              <div className="skeleton h-3 w-2/3" />
            </div>
            <div className="flex gap-3 mt-8">
              <div className="skeleton h-12 w-28 rounded-sm" />
              <div className="skeleton h-12 flex-1 rounded-sm" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
