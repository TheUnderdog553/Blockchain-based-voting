/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      keyframes: {
        blockAdd: {
          '0%': { transform: 'translateY(-20px) rotateX(90deg)', opacity: '0' },
          '100%': { transform: 'translateY(0) rotateX(0deg)', opacity: '1' }
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '.85', transform: 'scale(1.02)' }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotateY(0deg)' },
          '50%': { transform: 'translateY(-10px) rotateY(2deg)' }
        },
        rotate3d: {
          '0%': { transform: 'rotateY(0) rotateX(0)' },
          '100%': { transform: 'rotateY(360deg) rotateX(360deg)' }
        },
        shimmer: {
          '0%': { left: '-100%' },
          '100%': { left: '100%' }
        }
      },
      animation: {
        blockAdd: 'blockAdd .8s ease-out',
        pulseSoft: 'pulseSoft 1s infinite',
        float: 'float 6s ease-in-out infinite',
        rotate3d: 'rotate3d 20s linear infinite',
        shimmer: 'shimmer 2s infinite'
      }
    }
  },
  plugins: []
};

