/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['"Playfair Display"', 'serif'],
      },
      colors: {
        background: '#ffffff',
        surface: '#f9fafb',
        primaryText: '#111827',
        secondaryText: '#6b7280',
        borderGray: '#e5e7eb',
        primaryAccent: '#111827',
        primaryAccentHover: '#374151',
        danger: '#ef4444',
        dangerLight: '#fef2f2',
        warning: '#f59e0b',
        positive: '#10b981',
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'card': '0 4px 6px -1px rgba(16, 24, 40, 0.05), 0 2px 4px -2px rgba(16, 24, 40, 0.05)',
      }
    },
  },
  plugins: [],
}
