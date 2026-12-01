import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: "#0b132b",
          800: "#1c2541",
          700: "#3a506b",
        },
        primary: {
          DEFAULT: "#0284c7",
          dark: "#0369a1",
          light: "#38bdf8",
        },
        accent: {
          teal: "#0d9488",
          cyan: "#06b6d4",
          amber: "#f59e0b",
        }
      },
    },
  },
  plugins: [],
};
export default config;

