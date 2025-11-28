import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          bg: '#000000',
          accent: '#31b8c6',
          text: '#ffffff',
        },
        background: '#000000',
        accent: '#31b8c6',
        foreground: '#ffffff',
      },
      borderRadius: {
        'mac': '16px',
      },
      backdropBlur: {
        'glass': '12px',
      },
      transitionDuration: {
        'smooth': '250ms',
      },
      transitionTimingFunction: {
        'smooth': 'ease-out',
      },
    },
  },
  plugins: [],
};

export default config;
