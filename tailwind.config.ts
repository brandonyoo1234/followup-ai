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
        // Terminal-native palette — see AGENTS spec. No purple, no blue, no gradients.
        background: "#080808",
        surface: "#0f0f0f",
        line: "#1a1a1a",
        accent: {
          DEFAULT: "#00ff88",
          dim: "#00cc6e",
        },
        ink: {
          DEFAULT: "#f5f5f5", // headings
          secondary: "#888888",
          muted: "#444444",
        },
        danger: "#ff4444",
        warn: "#ffb020",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.03em",
      },
      borderRadius: {
        // Nothing above 6px, per spec.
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
