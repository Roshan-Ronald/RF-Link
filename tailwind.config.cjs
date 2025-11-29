/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        rfbg: '#0f172a',
        rfpanel: '#071127'
      }
    }
  },
  container: {
    center: true,
    padding: {
      DEFAULT: '1rem',
      sm: '1rem',
      md: '1.5rem',
      lg: '2rem'
    }
  },
  plugins: [],
}
