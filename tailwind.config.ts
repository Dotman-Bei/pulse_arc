import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        "bg-deep": "var(--bg-deep)",
        surface: "var(--surface)",
        card: "var(--card)",
        border: "var(--border)",
        "border-hi": "var(--border-hi)",
        teal: {
          DEFAULT: "var(--accent)",
          light: "var(--accent-hi)",
          dim: "var(--accent-dim)",
          bg: "#062018",
        },
        amber: { DEFAULT: "var(--signal-amber)", bg: "#1F1508" },
        red: { DEFAULT: "var(--signal-red)", bg: "#1A0808" },
        blue: { DEFAULT: "#378ADD", bg: "#081424" },
        text: {
          DEFAULT: "var(--text)",
          muted: "var(--text-muted)",
          dim: "var(--text-dim)",
        },
      },
      fontFamily: {
        display: ['"Fraunces"', "ui-serif", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      keyframes: {
        draw: {
          "0%, 6%": { strokeDashoffset: "1200" },
          "46%, 92%": { strokeDashoffset: "0" },
          "100%": { strokeDashoffset: "1200" },
        },
        popin: {
          "0%, 28%": { opacity: "0" },
          "34%, 92%": { opacity: "1" },
          "100%": { opacity: "0" },
        },
        blink: { "0%, 100%": { opacity: "1" }, "50%": { opacity: "0.3" } },
        slidein: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pulse: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.6", transform: "scale(1.4)" },
        },
        breathe: {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        draw: "draw 5s cubic-bezier(.4,0,.2,1) infinite",
        popin: "popin 5s ease infinite",
        blink: "blink 1.4s ease-in-out infinite",
        slidein: "slidein .35s ease forwards",
        pulse: "pulse 1.8s ease-in-out infinite",
        breathe: "breathe 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
