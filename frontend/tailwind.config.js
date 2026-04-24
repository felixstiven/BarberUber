/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef7ee',
          100: '#fdedd4',
          200: '#fad7a5',
          300: '#f6b774',
          400: '#f28d3e',
          500: '#ed6b18',
          600: '#dd4d0a',
          700: '#b93a09',
          800: '#912e0d',
          900: '#712510',
          950: '#3d1304',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}