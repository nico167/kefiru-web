/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F5',
        forest: '#2E7D32',
        'forest-dark': '#174A2B',
        mango: '#FF9800',
        grape: '#7B1FA2',
        berry: '#E91E63',
        ink: '#26332B',
        'fruit-ink': '#8B5C31',
      },
      fontFamily: {
        display: ['Georgia', 'Cambria', 'serif'],
        sans: ['Inter', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
