/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      screens: {
        'xs': '400px',
      },
      colors: {
        onyx: {
          DEFAULT: '#0a0a0a',
          50: '#121212',
          100: '#1a1a1a',
          200: '#222222',
          300: '#2a2a2a',
          400: '#323232',
          500: '#3a3a3a',
          600: '#424242',
        },
        gold: {
          DEFAULT: '#D4AF37',
          50: '#FFF8E1',
          100: '#FFE082',
          200: '#FFD54F',
          300: '#FFD700',
          400: '#D4AF37',
          500: '#B8960C',
          600: '#9A7A0A',
          700: '#7C5F08',
          metallic: '#C9A84C',
          light: '#FFE55C',
          dark: '#B8960C',
          rich: '#C5A028',
        },
        kente: {
          red: '#C0392B',
          gold: '#D4AF37',
          green: '#27AE60',
          blue: '#2980B9',
          yellow: '#F1C40F',
          black: '#1A1A2E',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gold-metallic':
          'linear-gradient(135deg, #9A7A0A 0%, #D4AF37 20%, #FFE55C 40%, #FFE55C 45%, #D4AF37 55%, #B8960C 65%, #D4AF37 75%, #9A7A0A 100%)',
        'gold-shimmer':
          'linear-gradient(90deg, #9A7A0A 0%, #D4AF37 15%, #FFE55C 30%, #FFD700 45%, #FFE55C 55%, #D4AF37 70%, #9A7A0A 85%, #D4AF37 100%)',
        'gold-subtle':
          'linear-gradient(135deg, rgba(212,175,55,0.15) 0%, rgba(255,229,92,0.08) 50%, rgba(212,175,55,0.15) 100%)',
        'onyx-gradient':
          'linear-gradient(180deg, #0a0a0a 0%, #121212 50%, #1a1a1a 100%)',
        'kente-pattern':
          'repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(212,175,55,0.03) 2px, rgba(212,175,55,0.03) 4px)',
        'glass-border':
          'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.03) 50%, rgba(255,255,255,0.08) 100%)',
      },
      backgroundSize: {
        '200%': '200% 200%',
        '300%': '300% 100%',
      },
      boxShadow: {
        'neumorph': '6px 6px 12px rgba(0,0,0,0.6), -6px -6px 12px rgba(255,255,255,0.03)',
        'neumorph-lg': '10px 10px 20px rgba(0,0,0,0.6), -10px -10px 20px rgba(255,255,255,0.04)',
        'neumorph-sm': '3px 3px 6px rgba(0,0,0,0.6), -3px -3px 6px rgba(255,255,255,0.02)',
        'neumorph-inset': 'inset 3px 3px 6px rgba(0,0,0,0.5), inset -3px -3px 6px rgba(255,255,255,0.03)',
        'gold-glow': '0 0 20px rgba(212,175,55,0.3), 0 0 40px rgba(212,175,55,0.1)',
        'gold-glow-lg': '0 0 30px rgba(212,175,55,0.4), 0 0 60px rgba(212,175,55,0.15)',
      },
      animation: {
        'gold-shimmer': 'goldShimmer 3s ease-in-out infinite',
        'gold-pulse': 'goldPulse 2s ease-in-out infinite',
        'kente-weave': 'kenteWeave 20s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 0.8s ease-out forwards',
        'slide-in-left': 'slideInLeft 0.8s ease-out forwards',
        'slide-in-right': 'slideInRight 0.8s ease-out forwards',
      },
      keyframes: {
        goldShimmer: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        goldPulse: {
          '0%, 100%': { opacity: '1', filter: 'brightness(1)' },
          '50%': { opacity: '0.85', filter: 'brightness(1.2)' },
        },
        kenteWeave: {
          '0%': { transform: 'translateX(0) translateY(0)' },
          '25%': { transform: 'translateX(10px) translateY(-5px)' },
          '50%': { transform: 'translateX(20px) translateY(0)' },
          '75%': { transform: 'translateX(10px) translateY(5px)' },
          '100%': { transform: 'translateX(0) translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-60px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(60px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      backdropBlur: {
        glass: '20px',
      },
      screens: {
        '3xl': '1920px',
      },
    },
  },
  plugins: [
    function({ addUtilities }) {
      addUtilities({
        '.scrollbar-none': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
          '&::-webkit-scrollbar': {
            display: 'none',
          },
        },
      });
    },
  ],
};
