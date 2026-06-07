/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        forest: {
          50: '#F1F8F4',
          100: '#DEEDE5',
          200: '#B7D8C7',
          300: '#86BFA3',
          400: '#4E9A78',
          500: '#1B7A5B',
          600: '#15624A',
          700: '#0F4C3A',
          800: '#0B3B2D',
          900: '#07271D',
        },
        sage: {
          400: '#2A9D8F',
          500: '#21867A',
        },
        amber: {
          400: '#E9C46A',
          500: '#D4A373',
        },
        cream: {
          50: '#FDFBF7',
          100: '#FAF7F2',
          200: '#F0E9DC',
        },
        ink: {
          700: '#3A4A42',
          800: '#26312B',
          900: '#131A17',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 20px -4px rgba(15, 76, 58, 0.08)',
        card: '0 4px 30px -8px rgba(15, 76, 58, 0.12)',
      },
    },
  },
  plugins: [],
};
