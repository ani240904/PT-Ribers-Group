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
        snow: "#f8fbf9",
        pine: {
          900: "#0f3d23",
          800: "#14532d",
          700: "#166534",
          100: "#dcfce7",
        },
        berry: {
          700: "#991b1b",
          600: "#b91c1c",
          500: "#dc2626",
          100: "#fee2e2",
        },
      },
    },
  },
  plugins: [],
};

export default config;
