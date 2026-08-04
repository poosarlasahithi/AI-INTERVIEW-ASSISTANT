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
        dark: {
          bg: '#0F172A',      // Slate 900
          card: '#1E293B',    // Slate 800
          border: '#334155',  // Slate 700
          text: '#F8FAFC',    // Slate 50
          muted: '#94A3B8'    // Slate 400
        },
        light: {
          bg: '#F8FAFC',      // Slate 50
          card: '#FFFFFF',    // White
          border: '#E2E8F0',  // Slate 200
          text: '#0F172A',    // Slate 900
          muted: '#64748B'    // Slate 500
        },
        accent: {
          primary: '#6366F1',  // Indigo 500
          primaryHover: '#4F46E5', // Indigo 600
          secondary: '#A855F7', // Purple 500
          secondaryHover: '#9333EA', // Purple 600
          success: '#10B981',  // Emerald 500
          warning: '#F59E0B',  // Amber 500
          danger: '#EF4444'    // Red 500
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-dark': 'linear-gradient(to bottom right, #0F172A, #1E1B4B, #020617)',
        'gradient-light': 'linear-gradient(to bottom right, #F8FAFC, #EEF2F6, #E0E7FF)',
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-light': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
      }
    },
  },
  plugins: [],
}
