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
        gold: {
          DEFAULT: '#D4AF37',
          dark: '#B8962E',
          light: '#E5C76B',
        },
        background: {
          primary: '#1A1A1A',
          card: '#252525',
          hover: '#2D2D2D',
        },
        border: {
          DEFAULT: '#333333',
        },
        status: {
          pending: '#F59E0B',
          accepted: '#3B82F6',
          en_camino: '#F97316',
          arriving: '#F97316',
          en_servicio: '#8B5CF6',
          completed: '#10B981',
          cancelled: '#EF4444',
          rejected: '#EF4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px',
      },
    },
  },
  plugins: [],
}