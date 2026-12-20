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

        // Accent colors
        primary: 'rgb(var(--color-primary) / <alpha-value>)',
        'on-primary': 'rgb(var(--color-on-primary) / <alpha-value>)',
        secondary: 'rgb(var(--color-secondary) / <alpha-value>)',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 70s linear infinite',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      }
    },
  },
  plugins: [],
}
