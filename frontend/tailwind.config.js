/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        zeal: {
          yellow: '#facc15',
        }
      }
    },
  },
  plugins: [],
  darkMode: 'class',
}
