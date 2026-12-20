/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#FAF4E8',
          silk: '#F4E9D6',
          warm: '#EDE0C8',
          card: '#FFFCF5',
        },
        sandal: {
          DEFAULT: '#2B1A13',
          soft: '#5A3D31',
          muted: '#846558',
        },
        kumkum: {
          DEFAULT: '#7A1833',
          deep: '#570F23',
          rose: '#A12649',
          blush: '#F4DCE2',
        },
        gold: {
          antique: '#C6972E',
          bright: '#E0B84C',
          muted: '#9A7218',
          pale: '#F3E3B3',
        },
        turmeric: {
          DEFAULT: '#D99520',
          soft: '#F9E6BC',
        },
        peacock: {
          DEFAULT: '#1C5C69',
          light: '#2B7D8E',
          soft: '#DCEEEF',
        },
        leaf: {
          DEFAULT: '#235A42',
          soft: '#DFECE5',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        hand: ['"Caveat"', 'cursive'],
        ta: ['"Noto Serif Tamil"', '"Mukta Malar"', 'serif'],
        kn: ['"Noto Serif Kannada"', 'serif'],
        te: ['"Noto Serif Telugu"', 'serif'],
        hi: ['"Noto Serif Devanagari"', 'serif'],
        ml: ['"Noto Serif Malayalam"', 'serif'],
      },
      boxShadow: {
        royal: '0 10px 32px rgba(122, 24, 51, 0.10), 0 2px 8px rgba(198, 151, 46, 0.12)',
        'royal-lg': '0 18px 48px rgba(122, 24, 51, 0.16), 0 4px 16px rgba(198, 151, 46, 0.18)',
        gold: '0 8px 26px rgba(198, 151, 46, 0.24)',
        'gold-lg': '0 16px 40px rgba(198, 151, 46, 0.34)',
      },
    },
  },
  plugins: [],
};
