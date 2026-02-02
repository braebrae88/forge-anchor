/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: '#1a1a2e',
        accent: '#2563eb',
      }
    },
  },
  plugins: [],
}
