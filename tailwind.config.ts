import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1C1210',
        paper: '#F6F1E8',
        card: '#FFFBF7',
        line: '#E7D5C8',
        muted: '#7A5E52',
        caramel: '#9E2B1B',
        espresso: '#1C1210',
        moss: '#1F6B3A',
        'moss-soft': '#E4F2E8',
        tide: '#1E4D78',
        'tide-soft': '#E3EEF8',
        clay: '#8C2F2F',
        'clay-soft': '#F8E4E1',
        honey: '#8A5A12',
        'honey-soft': '#F8EBD4',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 0 rgba(36, 25, 16, 0.04), 0 10px 28px rgba(36, 25, 16, 0.06)',
      },
    },
  },
  plugins: [],
}

export default config
