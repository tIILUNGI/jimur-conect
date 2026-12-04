/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#edf7f4',
          100: '#d5ebe4',
          500: '#1a6b57',
          600: '#155a49',
          700: '#114a3c',
          900: '#0b1a15',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,26,22,0.04), 0 8px 24px rgba(15,26,22,0.04)',
      },
    },
  },
  plugins: [],
};
