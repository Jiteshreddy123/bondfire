/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pastel: {
          bg: '#FBF8F3',        // Soft warm oat milk
          canvas: '#F4EFE6',    // Cozy linen cream
          card: '#FFFFFF',
          border: '#E9E1D5',    // Gentle warm pebble
          borderLight: '#F2ECE2',
          textMain: '#2F2A26',  // Soft espresso charcoal
          textMuted: '#7C736B', // Warm cocoa grey
          textLight: '#A99F96',
          peach: '#FDECE4',     // Blush coral pastel
          peachText: '#B85432',
          peachBorder: '#F7CFC0',
          sage: '#EAF3EC',      // Matcha sage
          sageText: '#2F6B4E',
          sageBorder: '#C7E0CE',
          lavender: '#F1ECF9',  // Soft lilac
          lavenderText: '#624E85',
          lavenderBorder: '#DCD1EE',
          sky: '#EAF3FB',       // Morning sky blue
          skyText: '#2C638F',
          skyBorder: '#C9DEF0',
          honey: '#FDF5DB',     // Soft buttercream
          honeyText: '#8C6414',
          honeyBorder: '#F5E0A3',
          rose: '#FBECEF',      // Soft petal pink
          roseText: '#A8425B',
          roseBorder: '#F3CBD4',
        },
        brand: {
          50: '#fff6f2',
          100: '#fde9e0',
          200: '#fad1be',
          300: '#f5b092',
          400: '#ee8860',
          500: '#e46c40', // Warm terracotta coral (less generic than neon orange!)
          600: '#cf5329',
          700: '#ad401e',
          800: '#8a341c',
          900: '#702d1b',
        }
      },
      boxShadow: {
        'soft': '0 2px 14px -3px rgba(105, 85, 65, 0.06), 0 1px 3px 0 rgba(105, 85, 65, 0.04)',
        'medium': '0 8px 26px -5px rgba(105, 85, 65, 0.09), 0 2px 8px -2px rgba(105, 85, 65, 0.04)',
        'peach-glow': '0 10px 30px -6px rgba(228, 108, 64, 0.16)',
      },
      animation: {
        'flame-pulse': 'flame 3.5s ease-in-out infinite',
        'subtle-float': 'float 4.5s ease-in-out infinite',
        'fade-in': 'fadeIn 0.25s ease-out forwards',
        'pop-in': 'popIn 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'wiggle-soft': 'wiggleSoft 2.8s ease-in-out infinite',
      },
      keyframes: {
        flame: {
          '0%, 100%': { transform: 'scale(1) rotate(-1deg)', opacity: '0.95' },
          '50%': { transform: 'scale(1.06) rotate(2deg)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        wiggleSoft: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        }
      }
    },
  },
  plugins: [],
}
