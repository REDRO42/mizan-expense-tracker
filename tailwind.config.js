/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#06080C',
        elevated: '#0B0F16',
        ink: '#F4F6FB',
        muted: '#98A1B3',
        faint: '#5D6678',
        accent: '#34D399',
        accent2: '#22D3EE',
        violet: '#A78BFA',
        pink: '#F472B6',
        income: '#34D399',
        expense: '#FB7185',
        warning: '#FBBF24',
        danger: '#FB7185',
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
      },
      borderRadius: {
        card: '20px',
        panel: '16px',
      },
      boxShadow: {
        card: '0 20px 60px rgba(0, 0, 0, 0.35)',
        glow: '0 0 48px rgba(52, 211, 153, 0.18)',
        'glow-violet': '0 0 48px rgba(167, 139, 250, 0.16)',
      },
      backgroundImage: {
        'accent-gradient': 'linear-gradient(135deg, #34D399 0%, #22D3EE 100%)',
        'violet-gradient': 'linear-gradient(135deg, #A78BFA 0%, #F472B6 100%)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
