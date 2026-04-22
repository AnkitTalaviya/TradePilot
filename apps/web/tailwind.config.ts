import type { Config } from "tailwindcss";
import preset from "../../packages/config/tailwind-preset";

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
    "../../packages/shared/src/**/*.{ts,tsx}"
  ],
  presets: [preset]
};

export default config;
