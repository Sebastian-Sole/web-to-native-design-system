/** @type {import('tailwindcss').Config} */
const generatedColors = require("./src/generated/tailwind-colors.js");

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "media",
  theme: {
    extend: {
      colors: generatedColors,
    },
  },
  plugins: [],
};
