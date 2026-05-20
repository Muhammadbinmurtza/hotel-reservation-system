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
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#1e4d7b",
          600: "#1a3f6b",
          700: "#15325a",
          800: "#102549",
          900: "#0b1938",
          DEFAULT: "#1e4d7b",
        },
        accent: {
          50: "#fdf8f0",
          100: "#fcf1e1",
          200: "#f8e3c3",
          300: "#f4d5a5",
          400: "#f0c787",
          500: "#c9a05c",
          600: "#a8854a",
          700: "#876a38",
          800: "#664f26",
          900: "#453414",
          DEFAULT: "#c9a05c",
        },
      },
    },
  },
  plugins: [],
};
export default config;
