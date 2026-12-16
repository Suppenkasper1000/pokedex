/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        pokedex: ['"Prociono"', 'serif'],
      },
      colors: {
        type: {
          normal: '#bd8d41',
          fire: '#F45545',
          water: '#558BCF',
          electric: '#F3BE1F',
          grass: '#589F43',
          ice: '#64AFF5',
          fighting: '#915656',
          poison: '#7848a6',
          ground: '#8d7654',
          flying: '#E3C066',
          psychic: '#EE86A5',
          bug: '#acbe16',
          rock: '#5e5744',
          ghost: '#75577D',
          dragon: '#A485C2',
          dark: '#5e4a3d',
          steel: '#949494',
          fairy: '#BF6481',
        },
      },
    },
  },
  plugins: [],
};
