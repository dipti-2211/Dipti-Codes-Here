/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  mode: "jit",
  theme: {
    extend: {
      colors: {
        clay: { 50: "#fbf5ee", 300: "#e2b996", 400: "#c99971", 600: "#98613e", 700: "#75492f", 800: "#593c2a" },
        background: "#171515",
        foreground: "#f5efe8",
        muted: { DEFAULT: "#292420", foreground: "#b9aea2" },
        primary: "#171515",
        secondary: "#bab0a7",
        tertiary: "#2a231e",
        "black-100": "#201b18",
        "black-200": "#171411",
        "white-100": "#e8e4e0",
      },
      boxShadow: {
        card: "0px 35px 120px -15px #201a16",
      },
      screens: {
        xs: "450px",
      },
      backgroundImage: {
        "hero-pattern": "url('/src/assets/herobg.webp')",
      },
    },
  },
  plugins: [],
};
