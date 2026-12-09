/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        xs: '380px',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"Space Grotesk"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: '#1E293B',
        paper: '#FFFDF5',
        campus: {
          yellow: '#FACC15',
          sky: '#38BDF8',
          coral: '#FB7185',
          mint: '#34D399',
          cream: '#FFFDF5',
          ink: '#1E293B',
          blue: '#2563EB',
        },
      },
      boxShadow: {
        comic: '4px 4px 0px #1E293B',
        'comic-sm': '2.5px 2.5px 0px #1E293B',
        'comic-lg': '6px 6px 0px #1E293B',
        'comic-coral': '4px 4px 0px #E11D48',
        'comic-sky': '4px 4px 0px #0284C7',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-4.5px)' },
        },
        pinBounce: {
          '0%, 100%': { transform: 'translateY(0px) scale(1)' },
          '50%': { transform: 'translateY(-7px) scale(1.06)' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 2.6s ease-in-out infinite',
        'pin-bounce': 'pinBounce 1.15s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
