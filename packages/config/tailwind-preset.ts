import type { Config } from "tailwindcss";

const preset: Pick<Config, "darkMode" | "theme" | "plugins"> = {
  darkMode: ["class"],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--tp-background) / <alpha-value>)",
        surface: "rgb(var(--tp-surface) / <alpha-value>)",
        surfaceAlt: "rgb(var(--tp-surface-alt) / <alpha-value>)",
        border: "rgb(var(--tp-border) / <alpha-value>)",
        muted: "rgb(var(--tp-muted) / <alpha-value>)",
        text: "rgb(var(--tp-text) / <alpha-value>)",
        success: "rgb(var(--tp-success) / <alpha-value>)",
        warning: "rgb(var(--tp-warning) / <alpha-value>)",
        danger: "rgb(var(--tp-danger) / <alpha-value>)",
        info: "rgb(var(--tp-info) / <alpha-value>)",
        accent: {
          DEFAULT: "rgb(var(--tp-accent) / <alpha-value>)",
          soft: "rgb(var(--tp-accent-soft) / <alpha-value>)"
        }
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Space Grotesk"', "ui-sans-serif", "system-ui", "sans-serif"]
      },
      backgroundImage: {
        "dashboard-grid":
          "linear-gradient(rgba(148, 163, 184, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.05) 1px, transparent 1px)",
        "dashboard-glow":
          "radial-gradient(circle at top right, rgba(34, 197, 94, 0.12), transparent 35%), radial-gradient(circle at top left, rgba(59, 130, 246, 0.12), transparent 30%)"
      },
      boxShadow: {
        panel: "0 24px 65px -32px rgba(2, 6, 23, 0.85)",
        inset: "inset 0 1px 0 rgba(255, 255, 255, 0.03)"
      },
      borderRadius: {
        "4xl": "2rem"
      }
    }
  },
  plugins: []
};

export default preset;
