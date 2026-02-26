/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cyber: {
          950: "#070a0d",
          900: "#0f1419",
          800: "#182229",
          700: "#23313a",
          600: "#2f4652",
          500: "#1f8a8a",
          400: "#39a3a3",
          300: "#81d9d9",
          200: "#cdeeee",
          100: "#f6fbfb",
        },
      },
    },
  },
  plugins: [],
};
