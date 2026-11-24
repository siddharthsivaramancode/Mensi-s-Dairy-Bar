/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#F5EEDF", vanilla: "#FFFCF5", cream3: "#EAE0CC",
        ink: "#1A1A1A", cherry: { DEFAULT: "#D21F2E", 2: "#A3141F" },
        mint: "#A9D6BE", berry: "#F1AFA8", butter: "#E9B23A", sky: "#A8C8E0",
      },
      fontFamily: {
        display: ['"Roboto Slab"', "Georgia", "serif"],
        script: ['"Yellowtail"', "cursive"],
        board: ['"Oswald"', '"Arial Narrow"', "sans-serif"],
        sans: ['"DM Sans"', "system-ui", "-apple-system", '"Segoe UI"', "sans-serif"],
      },
      transitionTimingFunction: { out: "cubic-bezier(.16,1,.3,1)" },
    },
  },
  plugins: [],
};
