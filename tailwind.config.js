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
        cyber: {
          bg: '#0a0f1d',
          dark: '#0f172a',
          card: '#131e35',
          cardLight: '#1e293b',
          border: '#1f2d4d',
          borderLight: '#334155',
          primary: '#06b6d4', // cyan-500
          secondary: '#3b82f6', // blue-500
          accent: '#a855f7', // purple-500
          warning: '#f97316', // orange-500
          danger: '#ef4444', // red-500
          success: '#10b981'  // green-500
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 15px rgba(6, 182, 212, 0.15)',
        'glow-purple': '0 0 15px rgba(168, 85, 247, 0.15)',
        'glow-red': '0 0 15px rgba(239, 68, 68, 0.2)',
      }
    },
  },
  plugins: [],
}
