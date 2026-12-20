/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // Theme colors are stored as "R G B" channels in CSS variables (see index.css)
      // so Tailwind opacity modifiers like bg-background/80 work in both themes.
      colors: {
        // Base layout colors
        background: 'rgb(var(--color-background) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        'border-color': 'rgb(var(--color-border) / <alpha-value>)',

        // Content/Text colors (Renamed to avoid "text-text" redundancy)
        'primary-content': 'rgb(var(--color-text-primary) / <alpha-value>)',
        'body-content': 'rgb(var(--color-text-body) / <alpha-value>)',
        'secondary-content': 'rgb(var(--color-text-secondary) / <alpha-value>)',

        // Brand/Accent colors (darker shades in light mode for contrast)
        primary: 'rgb(var(--color-primary) / <alpha-value>)',
        secondary: 'rgb(var(--color-secondary) / <alpha-value>)',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        aurora: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(40px, -60px) scale(1.1)' },
          '66%': { transform: 'translate(-30px, 30px) scale(0.95)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        marquee: 'marquee 45s linear infinite',
        'gradient-x': 'gradient-x 6s ease infinite',
        aurora: 'aurora 18s ease-in-out infinite',
        'aurora-slow': 'aurora 26s ease-in-out infinite reverse',
        'spin-slow': 'spin-slow 6s linear infinite',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      }
    },
  },
  plugins: [],
}
