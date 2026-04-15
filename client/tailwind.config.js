/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        netflix: { red: '#e50914', dark: '#0f0f0f', card: '#1a1a1a', hover: '#2a2a2a' },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        heading: ['Bebas Neue', 'sans-serif'],
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0', transform: 'translateY(10px)' },  to: { opacity: '1', transform: 'translateY(0)' } },
        fadeInUp:  { from: { opacity: '0', transform: 'translateY(30px)' },  to: { opacity: '1', transform: 'translateY(0)' } },
        scaleIn:   { from: { opacity: '0', transform: 'scale(0.92)' },        to: { opacity: '1', transform: 'scale(1)' } },
        slideLeft: { from: { opacity: '0', transform: 'translateX(40px)' },  to: { opacity: '1', transform: 'translateX(0)' } },
        shimmer:   { from: { backgroundPosition: '-200% 0' },                 to: { backgroundPosition: '200% 0' } },
        pulse2:    { '0%,100%': { opacity: '1' },                             '50%': { opacity: '0.4' } },
        glow:      { '0%,100%': { boxShadow: '0 0 5px #e50914' },            '50%': { boxShadow: '0 0 20px #e50914, 0 0 40px #e5091440' } },
        wiggle: {
          '0%':   { transform: 'rotate(0deg)' },
          '10%':  { transform: 'rotate(18deg)' },
          '20%':  { transform: 'rotate(-16deg)' },
          '30%':  { transform: 'rotate(14deg)' },
          '40%':  { transform: 'rotate(-10deg)' },
          '50%':  { transform: 'rotate(6deg)' },
          '60%':  { transform: 'rotate(-4deg)' },
          '70%':  { transform: 'rotate(2deg)' },
          '80%':  { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
        progressFill: { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
      },
      animation: {
        fadeIn:    'fadeIn 0.25s ease-out',
        fadeInUp:  'fadeInUp 0.4s ease-out',
        scaleIn:   'scaleIn 0.2s ease-out',
        slideLeft: 'slideLeft 0.3s ease-out',
        shimmer:   'shimmer 1.8s infinite linear',
        pulse2:    'pulse2 2s ease-in-out infinite',
        glow:      'glow 2s ease-in-out infinite',
        wiggle:    'wiggle 1s ease-in-out 1s 1',
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(to right, rgba(0,0,0,0.9) 40%, transparent 100%)',
        'card-gradient': 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
        'shimmer-gradient': 'linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%)',
      },
    },
  },
  plugins: [],
};
