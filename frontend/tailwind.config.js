/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        console: {
          bg: '#0D1117',
          panel: '#151B23',
          border: '#2A313C',
          text: '#C9D1D9',
          dim: '#7D8590',
        },
        signal: {
          green: '#3FB950',
          amber: '#D29922',
          red: '#F85149',
          blue: '#58A6FF',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
