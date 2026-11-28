/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // CMC brand palette — calm, trustworthy, elderly-friendly
        cmc: {
          blue: '#3E6E9E',
          'blue-light': '#6E9BC4',
          'blue-dark': '#274A6B',
          teal: '#4FA79A',
          'teal-light': '#8FCBC0',
          lavender: '#8E86C9',
          'lavender-light': '#C6C1E8',
          cream: '#FBF8F2',
          sand: '#F3EEE3',
          green: '#5FA777',
          'green-light': '#A9D3B7',
          amber: '#D99A3D',
          coral: '#D06A5C',
          ink: '#2B2F38',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -4px rgba(43, 61, 92, 0.12)',
        card: '0 2px 12px rgba(43, 61, 92, 0.08)',
        glow: '0 0 24px rgba(79, 167, 154, 0.35)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'gentle-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        'success-bloom': {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'gentle-pulse': 'gentle-pulse 2s ease-in-out infinite',
        'success-bloom': 'success-bloom 0.6s ease-out',
      },
    },
  },
  plugins: [],
}
