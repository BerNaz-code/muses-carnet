/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        femme: {
          950: '#1a1014',
          900: '#24161c',
          800: '#352128',
          700: '#4a2f38',
          100: '#f6ecee',
          200: '#ecd9de',
          400: '#d4a5b0',
          500: '#c48b99',
          accent: '#e8b4c0',
        },
        homme: {
          950: '#0c1219',
          900: '#121b26',
          800: '#1a2736',
          700: '#24364a',
          100: '#e8eef5',
          200: '#d3deea',
          400: '#8aa3bf',
          500: '#6f8dad',
          accent: '#9bb8d6',
        },
      },
      boxShadow: {
        soft: '0 8px 30px rgba(0,0,0,0.25)',
        glow: '0 0 0 1px rgba(255,255,255,0.06), 0 12px 40px rgba(0,0,0,0.35)',
      },
    },
  },
  plugins: [],
}
