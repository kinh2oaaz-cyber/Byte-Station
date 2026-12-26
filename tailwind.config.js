/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cloud: {
          white: '#F8FBFF',
          mist: '#F3F7FD',
          soft: '#FDFDFF',
          gray: '#EEF2F8',
        },
        sky: {
          mist: '#EAF3FF',
          ice: '#DCEBFF',
          DEFAULT: '#A9CCFF',
          soft: '#85B4F4',
          electric: '#6599F5',
          deep: '#3869C8',
        },
        lavender: {
          mist: '#EDE7FF',
          soft: '#E9E0FF',
          DEFAULT: '#B9A4F5',
          primary: '#8968DB',
          deep: '#6749B8',
        },
        ink: {
          DEFAULT: '#202B40',
          secondary: '#64748B',
          muted: '#94A3B8',
        },
      },
      fontFamily: {
        sans: ['"Segoe UI Variable Display"', '"Segoe UI"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"Cascadia Code"', '"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(56, 105, 200, 0.08), 0 1px 2px rgba(32, 43, 64, 0.04)',
        'glass-lg': '0 16px 48px rgba(56, 105, 200, 0.12), 0 2px 6px rgba(32, 43, 64, 0.04)',
        float: '0 20px 60px rgba(56, 105, 200, 0.14), 0 4px 12px rgba(32, 43, 64, 0.06)',
      },
      borderRadius: {
        glass: '18px',
      },
      backdropBlur: {
        glass: '20px',
      },
    },
  },
  plugins: [],
};
