import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // The site's one accent color: a fresh herb green.
        brand: {
          50: "#eef7f1",
          100: "#d6ecdd",
          200: "#acd8bb",
          500: "#2f8a57",
          600: "#257447",
          700: "#1d5c39",
          900: "#123722",
        },
        cream: "#faf8f4",
      },
      fontFamily: {
        sans: ["var(--font-rubik)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
