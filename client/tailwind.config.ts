import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#F85606',
          hover: '#DD4F08',
        },
        accent: {
          DEFAULT: '#F8C200',
        },
        ink: {
          DEFAULT: '#0E1B12',
          muted: '#556B5D',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          soft: '#F7FBF8',
        },
      },
      fontFamily: {
        sans: ['"Hind Siliguri"', 'sans-serif'],
        heading: ['"Anek Bangla"', 'sans-serif'],
        poppins: ['"Poppins"', 'sans-serif'],
      },
      maxWidth: {
        container: '100%',
      },
    },
  },
  plugins: [],
};

export default config;
