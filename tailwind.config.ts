import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // "Dispatch" — warm editorial-dark. Solar gold signal on warm black.
        background: "#0a0907",
        surface: {
          DEFAULT: "#14110c",
          2: "#1b170f",
        },
        line: {
          DEFAULT: "#2a241b",
          strong: "#3a3225",
        },
        accent: {
          DEFAULT: "#f4b63e", // solar gold — brand / CTA / active
          dim: "#d2962a",
        },
        ink: {
          DEFAULT: "#f3ecdd", // warm bone
          secondary: "#a59c8b",
          muted: "#6a6253",
        },
        success: "#54d98c",
        danger: "#ff6a4d",
        warn: "#f4b63e",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      borderRadius: {
        sm: "3px",
        DEFAULT: "4px",
        md: "6px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
      },
      animation: {
        "fade-up": "fade-up 180ms cubic-bezier(0.22, 1, 0.36, 1) both",
        "pulse-dot": "pulse-dot 1.2s cubic-bezier(0.22, 1, 0.36, 1) infinite",
        blink: "blink 1s step-end infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
