import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: "#c4a265",
          light: "#d4b87a",
          dark: "#a88844",
          muted: "rgba(196, 162, 101, 0.15)",
        },
        surface: {
          DEFAULT: "#111111",
          light: "#1a1a1a",
          lighter: "#222222",
          dark: "#080808",
        },
        muted: "#8a8578",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.8s ease-out forwards",
        "slide-up": "slideUp 0.6s ease-out forwards",
        "slide-up-delayed": "slideUp 0.6s ease-out 0.2s forwards",
        "badge-pop": "badgePop 0.3s cubic-bezier(0.68, -0.55, 0.27, 1.55)",
        shimmer: "shimmer 2s linear infinite",
        "pulse-gold": "pulseGold 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        badgePop: {
          "0%": { transform: "scale(0)" },
          "50%": { transform: "scale(1.3)" },
          "100%": { transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseGold: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(196, 162, 101, 0.4)" },
          "50%": { boxShadow: "0 0 0 8px rgba(196, 162, 101, 0)" },
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "hero-glow":
          "radial-gradient(ellipse at 50% 0%, rgba(196, 162, 101, 0.08) 0%, transparent 60%)",
      },
    },
  },
  plugins: [],
};
export default config;
