/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#12365b",
          deep: "#082d5a",
          top: "#0b2d52",
        },
        medblue: {
          DEFAULT: "#1877bd",
          bright: "#0879bb",
        },
        medpink: "#ed4c86",
        medgold: "#ffd75e",
        medpale: "#f2f8fd",
        medgreen: "#16834c",
        medtext: "#193754",
        medmuted: "#6d8092",
      },
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
      },
    },
  },
  plugins: [],
};
