import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        indigo: {
          950: "#1E1B4B",
          deep: "#1E1B4B",
        },
        snow: "#F8FAFC",
        emerald: { brand: "#10B981" },
        amber: { brand: "#F59E0B" },
        ink: {
          900: "#0B0A1F",
          800: "#13112E",
          700: "#1C1A3D",
          600: "#2A2752",
        },
      },
      fontFamily: {
        sans: ["var(--font-cairo)", "Tajawal", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(30,27,75,0.06), 0 8px 24px -12px rgba(30,27,75,0.18)",
      },
    },
  },
  plugins: [],
};
export default config;
