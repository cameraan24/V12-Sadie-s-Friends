/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        yellow: {
          50: '#fffef7',
          100: '#ffed96',
          200: '#ffed96',
          300: '#ffed96',
          400: '#ffed96',
          500: '#ffed96',
          600: '#e6d587',
          700: '#ccbc78',
          800: '#b3a469',
          900: '#998b5a',
        },
        pink: {
          50: '#fff9f8',
          100: '#ffcdc9',
          200: '#ffcdc9',
          300: '#ffcdc9',
          400: '#ffcdc9',
          500: '#ffcdc9',
          600: '#e6b9b5',
          700: '#cca6a2',
          800: '#b3928e',
          900: '#997f7b',
        },
        green: {
          50: '#f8fcf4',
          100: '#cde5a6',
          200: '#cde5a6',
          300: '#cde5a6',
          400: '#cde5a6',
          500: '#cde5a6',
          600: '#b9ce95',
          700: '#a5b684',
          800: '#919f73',
          900: '#7d8762',
        },
        brown: {
          50: '#faf8f5',
          100: '#d3b086',
          200: '#d3b086',
          300: '#d3b086',
          400: '#d3b086',
          500: '#d3b086',
          600: '#be9e78',
          700: '#a98d6a',
          800: '#947b5c',
          900: '#7f694e',
        },
        gray: {
          50: '#f9f9f9',
          100: '#f0f0f0',
          200: '#e0e0e0',
          300: '#c0c0c0',
          400: '#a0a0a0',
          500: '#808080',
          600: '#606060',
          700: '#4a4a4a',
          800: '#3a3a3a',
          900: '#3a3a3a',
        },
        slate: {
          50: '#f9f9f9',
          100: '#f0f0f0',
          200: '#e0e0e0',
          300: '#c0c0c0',
          400: '#a0a0a0',
          500: '#808080',
          600: '#606060',
          700: '#4a4a4a',
          800: '#3a3a3a',
          900: '#3a3a3a',
        }
      },
      fontFamily: {
        'header': ['RecoletaAlt', 'serif'],
        'body': ['Recoleta', 'serif'],
      },
      animation: {
        'pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pink-glow': 'pink-glow 2.5s ease-in-out infinite',
      },
      keyframes: {
        'pink-glow': {
          '0%, 100%': {
            boxShadow: '0 0 20px rgba(255, 205, 201, 0.6)',
          },
          '50%': {
            boxShadow: '0 0 30px rgba(255, 205, 201, 0.9)',
          },
        }
      }
    },
  },
  plugins: [],
};
