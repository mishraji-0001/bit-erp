import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bit: {
          navy: "#002f6c",
          blue: "#0b4f9e",
          gold: "#f2a900",
          ink: "#0f172a",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
