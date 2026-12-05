import colors from 'tailwindcss/colors';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gray: {
          ...colors.gray,
          150: '#ECEEF2',
        },
        primary: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#3B82F6',
          500: '#2563EB',
          600: '#1E4080',
          700: '#1A3660',
          800: '#0F2044',
          900: '#0A1628',
          950: '#060D1A',
        },
        accent: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          900: '#064E3B',
        },
        danger: {
          100: '#FEE2E2',
          200: '#FECACA',
          500: '#EF4444',
          600: '#DC2626',
        },
        warning: {
          100: '#FEF3C7',
          500: '#F59E0B',
        },
        canvas: {
          light: '#F8F9FB',
          dark: '#0A0B0E',
        },
        card: {
          light: '#FFFFFF',
          dark: '#131419',
        },
        border: {
          light: '#E6E8EC',
          dark: '#22242D',
        },
        grade: {
          O: '#8B5CF6',
          E: '#10B981',
          A: '#3B82F6',
          B: '#06B6D4',
          C: '#F59E0B',
          D: '#F97316',
          F: '#EF4444',
        }
      },
      spacing: {
        '4.5': '1.125rem',
        '84': '21rem',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.04), 0 4px 6px -2px rgba(0, 0, 0, 0.02)',
        'float': '0 20px 40px -15px rgba(0, 0, 0, 0.08), 0 0 1px 1px rgba(0, 0, 0, 0.04)',
        'glow': '0 0 50px -10px rgba(99, 102, 241, 0.15)',
        'glow-lg': '0 0 80px -15px rgba(79, 70, 229, 0.25)',
      }
    },
  },
  plugins: [],
}
