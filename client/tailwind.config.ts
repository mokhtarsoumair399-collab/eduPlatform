import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#071014",
        foreground: "#edf6f7",
        panel: "rgba(13, 28, 33, 0.78)",
        line: "rgba(255,255,255,0.12)",
        mint: "#58e0b7",
        coral: "#ff8b7b",
        sky: "#67b8ff",
        gold: "#ffd166"
      },
      boxShadow: {
        glow: "0 24px 80px rgba(62, 224, 183, 0.14)",
        panel: "0 18px 48px rgba(0,0,0,0.28)"
      },
      backgroundImage: {
        "mesh": "radial-gradient(circle at 18% 12%, rgba(88,224,183,0.18), transparent 28rem), radial-gradient(circle at 85% 4%, rgba(255,139,123,0.15), transparent 24rem), linear-gradient(135deg, rgba(103,184,255,0.08), transparent 42%)"
      }
    }
  },
  plugins: []
} satisfies Config;
