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
          bg: '#FAF7F2',        // Soothing warm ivory cream
          canvas: '#F5F1E9',    // Soft sand
          card: '#FFFFFF',      // Pure white card
          border: '#E8E2D8',    // Gentle warm outline
          borderLight: '#F0ECE4',
          textMain: '#2C2724',  // Warm charcoal (soft on eyes)
          textMuted: '#79716B', // Soft warm stone
          textLight: '#A8A199', // Whispered grey
          peach: '#FFF2E8',     // Soft pastel peach
          peachText: '#C25E1A',
          peachBorder: '#FDCDB2',
          sage: '#F1F6F2',      // Calming matcha/sage
          sageText: '#2E694E',
          sageBorder: '#C8E1D2',
          lavender: '#F4F1FA',  // Relaxing lavender
          lavenderText: '#634F85',
          lavenderBorder: '#DDD5ED',
          sky: '#F0F6FB',       // Serene sky blue
          skyText: '#2B6596',
          skyBorder: '#CDE1F3',
          honey: '#FFF9E6',     // Gentle warm yellow
          honeyText: '#9A6B0A',
          honeyBorder: '#FCE6A2',
        },
        brand: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316', // Warm campfire ember
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        }
      },
      boxShadow: {
        'soft': '0 2px 12px -2px rgba(120, 100, 80, 0.06), 0 1px 3px 0 rgba(120, 100, 80, 0.04)',
        'medium': '0 4px 20px -3px rgba(120, 100, 80, 0.09), 0 2px 6px -1px rgba(120, 100, 80, 0.05)',
        'peach-glow': '0 6px 25px -4px rgba(249, 115, 22, 0.18)',
      },
      animation: {
        'flame-pulse': 'flame 3s ease-in-out infinite',
        'subtle-float': 'float 4s ease-in-out infinite',
        'fade-in': 'fadeIn 0.25s ease-out forwards',
      },
      keyframes: {
        flame: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.92' },
          '50%': { transform: 'scale(1.08)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-3px)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
