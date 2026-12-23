/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aura: {
          sage: "#F4F0E8",
          olive: "#A18B70",
          cream: "#E7E0D3",
          brown: "#514438",
          pink: "#D8C2B5",
        },
      },
    },
  },
  plugins: [],
};