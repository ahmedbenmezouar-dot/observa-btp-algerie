/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F8FAFC",
        surface: {
          DEFAULT: "#FFFFFF",
          low: "#F1F5F9",
          container: "#EFF4FF",
          high: "#E2E8F0",
          highest: "#CBD5E1",
        },
        slate: {
          anchor: "#1E293B",
          charcoal: "#0F172A",
          muted: "#64748B",
        },
        primary: {
          DEFAULT: "#F97316", // Construction Safety Orange
          hover: "#EA580C",
          active: "#C2410C",
          dark: "#9D4300",
          light: "#FFEDD5",
        },
        urgent: {
          bg: "#FEF2F2",
          border: "#FCA5A5",
          text: "#EF4444",
        },
        success: {
          bg: "#ECFDF5",
          border: "#6EE7B7",
          text: "#10B981",
        },
        warning: {
          bg: "#FFFBEB",
          border: "#FCD34D",
          text: "#D97706",
        },
        info: {
          bg: "#EFF6FF",
          border: "#93C5FD",
          text: "#2563EB",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
        display: ["var(--font-jakarta)", "Plus Jakarta Sans", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        md: "0.375rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
      },
      boxShadow: {
        industrial: "0 1px 3px 0 rgba(15, 23, 42, 0.08), 0 1px 2px 0 rgba(15, 23, 42, 0.04)",
        card: "0 4px 6px -1px rgba(15, 23, 42, 0.06), 0 2px 4px -1px rgba(15, 23, 42, 0.03)",
        elevated: "0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -2px rgba(15, 23, 42, 0.04)",
      },
    },
  },
  plugins: [],
};
