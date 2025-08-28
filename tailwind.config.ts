import type { Config } from 'tailwindcss';
const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './pages/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      keyframes: {
        drift1: {
          '0%': { transform: 'translate3d(0,0,0)' },
          '50%': { transform: 'translate3d(10px,-8px,0)' },
          '100%': { transform: 'translate3d(0,0,0)' },
        },
        drift2: {
          '0%': { transform: 'translate3d(0,0,0)' },
          '50%': { transform: 'translate3d(-10px,8px,0)' },
          '100%': { transform: 'translate3d(0,0,0)' },
        },
      },
      animation: {
        drift1: 'drift1 2s ease-in-out infinite',
        drift2: 'drift2 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
export default config;
