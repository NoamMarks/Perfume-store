import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import "./globals.css";

// ============================================================
// Fonts
// ============================================================

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

// ============================================================
// SEO Metadata
// ============================================================

export const metadata: Metadata = {
  title: {
    default: "Deluxe Sense - Luxury Niche Fragrances",
    template: "%s | Deluxe Sense",
  },
  description:
    "Deluxe Sense — a curated collection of niche and luxury fragrances. From rare oud compositions to delicate floral blends, every scent tells a story.",
  keywords: [
    "luxury perfume",
    "niche fragrance",
    "eau de parfum",
    "designer fragrance",
    "perfume store",
  ],
};

// ============================================================
// Root Layout
// ============================================================

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Navbar />
        <CartDrawer />

        {/* Push content below the fixed navbar */}
        <main className="flex-1 pt-[var(--nav-height)]">{children}</main>

        <Footer />
      </body>
    </html>
  );
}
