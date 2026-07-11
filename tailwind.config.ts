import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#2E7D32",
          forest: "#1E4D3A",
          ink: "#0F241C",
          gold: "#C9A227",
          goldsoft: "#E3C766",
          parchment: "#F4EFE1",
          sage: "#9DB4A6",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.42s cubic-bezier(0.2,0.7,0.3,1) both",
      },
    },
  },
  plugins: [],
};
export default config;
