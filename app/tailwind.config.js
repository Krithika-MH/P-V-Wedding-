/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        emerald: {
          temple: '#112A22',
          deep: '#0B1D17',
          mid: '#193B30',
          soft: '#235143',
        },
        gold: {
          antique: '#D4AF37',
          bright: '#F0CF65',
          muted: '#A8892B',
          pale: '#F6E8B1',
        },
        alabaster: {
          DEFAULT: '#FBF8F3',
          warm: '#F3ECE0',
          cream: '#EFE5D1',
        },
        kumkum: {
          DEFAULT: '#8B1E3F',
          deep: '#66142D',
          rose: '#B83359',
          blush: '#F6DDE3',
        },
        turmeric: {
          DEFAULT: '#F2B632',
          soft: '#FBE5AE',
        },
        peacock: {
          DEFAULT: '#1D6B80',
          light: '#2D8CA5',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        hand: ['"Caveat"', 'cursive'],
        ta: ['"Noto Serif Tamil"', '"Mukta Malar"', 'serif'],
        taSans: ['"Mukta Malar"', '"Noto Serif Tamil"', 'sans-serif'],
        kn: ['"Noto Serif Kannada"', '"Noto Sans Kannada"', 'serif'],
        te: ['"Noto Serif Telugu"', '"Noto Sans Telugu"', 'serif'],
        hi: ['"Noto Serif Devanagari"', '"Noto Sans Devanagari"', 'serif'],
        ml: ['"Noto Serif Malayalam"', '"Noto Sans Malayalam"', 'serif'],
      },
      boxShadow: {
        gold: '0 8px 32px rgba(212, 175, 55, 0.18), 0 0 0 1px rgba(212, 175, 55, 0.25)',
        'gold-lg': '0 16px 48px rgba(212, 175, 55, 0.28), 0 0 0 1px rgba(212, 175, 55, 0.45)',
        temple: '0 20px 50px rgba(11, 29, 23, 0.35)',
        card: '0 10px 30px rgba(17, 42, 34, 0.10)',
      },
    },
  },
  plugins: [],
};
