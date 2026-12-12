/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', "system-ui", "sans-serif"],
        body: ['"Inter"', "system-ui", "sans-serif"],
      },
      colors: {
        hf: {
          bg: "var(--hf-bg)",
          surface: "var(--hf-surface)",
          surfaceAlt: "var(--hf-surface-alt)",
          border: "var(--hf-border)",
          text: "var(--hf-text)",
          muted: "var(--hf-muted)",
          accent: "var(--hf-accent)",
          accentSoft: "var(--hf-accent-soft)",
          accentTwo: "var(--hf-accent-two)",
        },
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(15, 23, 42, 0.08)",
        glow: "0 0 36px -8px var(--hf-accent-glow)",
      },
    },
  },
  plugins: [],
};
