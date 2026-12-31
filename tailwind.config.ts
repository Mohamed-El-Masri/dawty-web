import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        cairo: ["var(--font-cairo)", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "sans-serif"],
        amiri: ["var(--font-amiri)", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "serif"],
        ruqaa: ["var(--font-ruqaa)", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
