import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="main-footer"
      className="border-t border-gold/10 bg-surface-dark"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* ---- Upper section ---- */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="font-serif text-lg font-semibold tracking-[0.15em] uppercase text-gold"
            >
              Deluxe Sense
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              Curated niche fragrances for the discerning connoisseur. Every
              scent tells a story.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold/60">
              Explore
            </h3>
            <ul className="space-y-2.5">
              {[
                { href: "/", label: "Home" },
                { href: "/products", label: "Collection" },
                { href: "/products?concentration=EDP", label: "Eau de Parfum" },
                { href: "/products?concentration=EDT", label: "Eau de Toilette" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted transition-colors hover:text-gold-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold/60">
              Information
            </h3>
            <ul className="space-y-2.5">
              {[
                { href: "#", label: "About Us" },
                { href: "#", label: "Shipping & Returns" },
                { href: "#", label: "Privacy Policy" },
                { href: "#", label: "Terms of Service" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted transition-colors hover:text-gold-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold/60">
              Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>info@deluxesense.com</li>
              <li>+1 (555) 123-4567</li>
              <li>Mon – Fri, 9 AM – 6 PM</li>
            </ul>
          </div>
        </div>

        {/* ---- Divider ---- */}
        <div className="h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

        {/* ---- Bottom bar ---- */}
        <div className="flex flex-col items-center justify-between gap-3 py-6 sm:flex-row">
          <p className="text-xs text-muted/60">
            &copy; {currentYear} Deluxe Sense. All rights reserved.
          </p>
          <p className="text-xs text-muted/40">
            Crafted with precision &amp; passion.
          </p>
        </div>
      </div>
    </footer>
  );
}
