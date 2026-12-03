/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          900: '#1f2933',
          800: '#334155',
          700: '#475569',
          100: '#f1f5f9',
        },
      },
    },
  },
  plugins: [],
};
