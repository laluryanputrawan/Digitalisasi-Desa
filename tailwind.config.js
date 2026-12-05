import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      xs: '420px',
      ...defaultTheme.screens,
    },
    extend: {
      colors: {
        forest: {
          DEFAULT: '#07352D',
          dark: '#04221C',
          light: '#0E483E',
          surface: '#124138',
        },
        lime: {
          DEFAULT: '#A5CE58',
          hover: '#93B94C',
          light: '#BDE077',
          soft: '#E8F5D0',
        },
        bgMint: '#F0F8F5',
        softGreen: '#DDEBDD',
        textPrimary: '#183D35',
        textMuted: '#52776D',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        'card': '16px',
        'box': '14px',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(7, 53, 45, 0.06), 0 2px 6px -1px rgba(7, 53, 45, 0.04)',
        'card-hover': '0 20px 35px -5px rgba(7, 53, 45, 0.12), 0 8px 12px -3px rgba(7, 53, 45, 0.06)',
        'glow-lime': '0 0 25px rgba(165, 206, 88, 0.35)',
        'glow-forest': '0 10px 30px rgba(7, 53, 45, 0.25)',
      },
    },
  },
  plugins: [],
}

