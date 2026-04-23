// ============================================================
// FragrancePyramid — visual scent profile breakdown
// No interactivity required → can be imported into Server Components.
// ============================================================

interface FragrancePyramidProps {
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
}

/** Parse a comma-separated notes string into an array of trimmed labels. */
function parseNotes(raw: string): string[] {
  if (!raw || !raw.trim()) return [];
  return raw
    .split(",")
    .map((n) => n.trim())
    .filter(Boolean);
}

// ---- SVG accent icons for each tier ----

function DropletIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z" />
    </svg>
  );
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
    </svg>
  );
}

function AnchorIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="5" r="3" /><line x1="12" y1="22" x2="12" y2="8" /><path d="M5 12H2a10 10 0 0020 0h-3" />
    </svg>
  );
}

// ============================================================
// Component
// ============================================================

const TIERS = [
  {
    key: "top" as const,
    label: "Top Notes",
    sublabel: "First Impression",
    icon: DropletIcon,
    gradient: "from-amber-400/20 to-transparent",
    iconColor: "text-amber-400",
    dotColor: "bg-amber-400",
  },
  {
    key: "heart" as const,
    label: "Heart Notes",
    sublabel: "The Character",
    icon: HeartIcon,
    gradient: "from-rose-400/15 to-transparent",
    iconColor: "text-rose-400",
    dotColor: "bg-rose-400",
  },
  {
    key: "base" as const,
    label: "Base Notes",
    sublabel: "The Foundation",
    icon: AnchorIcon,
    gradient: "from-stone-400/15 to-transparent",
    iconColor: "text-stone-400",
    dotColor: "bg-stone-400",
  },
] as const;

export default function FragrancePyramid({
  topNotes,
  heartNotes,
  baseNotes,
}: FragrancePyramidProps) {
  const data = {
    top: parseNotes(topNotes),
    heart: parseNotes(heartNotes),
    base: parseNotes(baseNotes),
  };

  // If all tiers are empty, don't render anything.
  const hasAny = data.top.length > 0 || data.heart.length > 0 || data.base.length > 0;
  if (!hasAny) return null;

  return (
    <section id="fragrance-pyramid" className="mt-10">
      <h2 className="font-serif text-xl font-medium mb-1">Fragrance Profile</h2>
      <p className="text-sm text-muted mb-6">How this scent unfolds over time</p>

      <div className="space-y-0">
        {TIERS.map((tier, idx) => {
          const notes = data[tier.key];
          if (notes.length === 0) return null;

          const Icon = tier.icon;

          return (
            <div
              key={tier.key}
              className={`relative border border-gold/[0.06]
                ${idx === 0 ? "rounded-t-sm" : ""}
                ${idx === TIERS.length - 1 ? "rounded-b-sm" : ""}
                ${idx > 0 ? "-mt-px" : ""}`}
            >
              {/* Subtle gradient accent */}
              <div className={`absolute inset-0 bg-gradient-to-r ${tier.gradient} pointer-events-none rounded-[inherit]`} />

              <div className="relative flex items-start gap-4 p-4 sm:p-5">
                {/* Icon */}
                <div className={`mt-0.5 flex-shrink-0 ${tier.iconColor}`}>
                  <Icon />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-2">
                    <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-white/90">
                      {tier.label}
                    </h3>
                    <span className="text-[10px] uppercase tracking-wider text-muted/60">
                      {tier.sublabel}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {notes.map((note) => (
                      <span
                        key={note}
                        className="inline-flex items-center gap-1.5 rounded-sm bg-white/[0.04] px-2.5 py-1
                                   text-xs text-white/70 border border-white/[0.06]"
                      >
                        <span className={`h-1 w-1 rounded-full ${tier.dotColor} opacity-60`} />
                        {note}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
