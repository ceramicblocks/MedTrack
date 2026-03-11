import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "tracker-bg": "#FBF5EF",
        "tracker-brown": "#3d2914",
        "tracker-orange": "#a65c2e",
        "tracker-red": "#b91c1c",
      },
    },
  },
  plugins: [],
};

export default config;
