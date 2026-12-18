/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#080808',
        charcoal: '#141414',
        surface: '#1A1A1A',
        accent: '#FF6B35',
        'accent-hover': '#FF8559',
        'text-primary': '#FFFFFF',
        'text-secondary': '#A1A1AA',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'radial-accent': 'radial-gradient(circle at center, rgba(255, 107, 53, 0.16) 0%, transparent 70%)',
      },
    },
  },
  plugins: [],
};
