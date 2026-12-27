/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#071529',
          900: '#0B1F3A',
          800: '#133057',
          700: '#1D4476',
        },
        gold: {
          600: '#B0852B',
          500: '#C89B3C',
          400: '#DFB65B',
          100: '#FBF5E6',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
