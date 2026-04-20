/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#08030F',
          900: '#0F0517',
          800: '#150826',
          700: '#1C0B35',
          600: '#241046',
          500: '#2D1457'
        },
        plum: {
          50: '#F5ECFF',
          100: '#E6D0FF',
          200: '#CFA8FF',
          300: '#B57DFF',
          400: '#9F57FF',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95'
        }
      },
      fontFamily: {
        display: ['Syne', 'system-ui', 'sans-serif'],
        body: ['Sora', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' }
        },
        'drift': {
          '0%': { transform: 'translate(0,0)' },
          '50%': { transform: 'translate(10px,-10px)' },
          '100%': { transform: 'translate(0,0)' }
        },
        'scanline': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' }
        }
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out forwards',
        'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
        'drift': 'drift 8s ease-in-out infinite',
        'scanline': 'scanline 8s linear infinite'
      }
    }
  },
  plugins: []
}
