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
        // ── Adaptive theme palette via CSS variables ──
        surface: 'var(--color-bg-surface)',
        'surface-dim': 'var(--color-bg-surface)',
        'surface-bright': 'var(--color-bg-surface-high)',
        'surface-container-lowest': 'var(--color-bg-base)',
        'surface-container-low': 'var(--color-bg-surface-low)',
        'surface-container': 'var(--color-bg-surface-container)',
        'surface-container-high': 'var(--color-bg-surface-high)',
        'surface-container-highest': 'var(--color-bg-surface-high)',
        'on-surface': 'var(--color-text-main)',
        'on-surface-variant': 'var(--color-text-muted)',
        outline: 'var(--color-text-muted-dim)',
        'outline-variant': 'var(--color-border-subtle)',
        'surface-tint': '#e9c349',

        // ── Warm gold accent ──
        primary: '#f2ca50',
        'on-primary': '#3c2f00',
        'primary-container': '#d4af37',
        'on-primary-container': '#554300',
        'inverse-primary': '#735c00',

        // ── Supporting tones ──
        secondary: '#c2c6db',
        'on-secondary': '#2b3040',
        'secondary-container': '#414658',
        'on-secondary-container': '#b0b4c9',
        tertiary: '#d0cecd',
        'on-tertiary': '#313030',
        'tertiary-container': '#b5b2b2',
        'on-tertiary-container': '#454545',

        // ── Error ──
        error: '#ffb4ab',
        'on-error': '#690005',
        'error-container': '#93000a',
        'on-error-container': '#ffdad6',

        // ── Fixed tones ──
        'primary-fixed': '#ffe088',
        'primary-fixed-dim': '#e9c349',
        'on-primary-fixed': '#241a00',
        'on-primary-fixed-variant': '#574500',
        'secondary-fixed': '#dee1f7',
        'secondary-fixed-dim': '#c2c6db',
        'on-secondary-fixed': '#161b2b',
        'on-secondary-fixed-variant': '#414658',
        'tertiary-fixed': '#e5e2e1',
        'tertiary-fixed-dim': '#c8c6c5',
        'on-tertiary-fixed': '#1c1b1b',
        'on-tertiary-fixed-variant': '#474646',

        // ── Base ──
        background: 'var(--color-bg-base)',
        'on-background': 'var(--color-text-main)',
        'surface-variant': 'var(--color-bg-surface-high)'
      },

      borderRadius: {
        'sm': '0.25rem',
        'DEFAULT': '0.5rem',
        'md': '0.75rem',
        'lg': '1rem',
        'xl': '1.5rem',
        'full': '9999px',
      },

      maxWidth: {
        'container': '1440px',
      },

      fontFamily: {
        // Display / hero headlines — condensed cinematic poster feel
        'display': ['"Bebas Neue"', 'sans-serif'],
        // Body / UI — clean, readable
        'sans': ['Inter', 'sans-serif'],
      },

      fontSize: {
        // Display scale (Bebas Neue)
        'display-xl':  ['80px', { lineHeight: '1',    letterSpacing: '0.02em',  fontWeight: '400' }],
        'display-lg':  ['64px', { lineHeight: '1.1',  letterSpacing: '0.02em',  fontWeight: '400' }],
        'display-md':  ['48px', { lineHeight: '1.1',  letterSpacing: '0.02em',  fontWeight: '400' }],
        'display-sm':  ['36px', { lineHeight: '1.15', letterSpacing: '0.02em',  fontWeight: '400' }],
        // Heading scale (Inter bold)
        'heading-lg':  ['28px', { lineHeight: '36px', letterSpacing: '0.01em',  fontWeight: '700' }],
        'heading-md':  ['22px', { lineHeight: '28px', letterSpacing: '0.01em',  fontWeight: '600' }],
        'heading-sm':  ['18px', { lineHeight: '24px', letterSpacing: '0em',     fontWeight: '600' }],
        // Body scale (Inter regular)
        'body-lg':     ['16px', { lineHeight: '24px', letterSpacing: '0em',     fontWeight: '400' }],
        'body-md':     ['14px', { lineHeight: '20px', letterSpacing: '0em',     fontWeight: '400' }],
        'body-sm':     ['13px', { lineHeight: '18px', letterSpacing: '0em',     fontWeight: '400' }],
        // Labels (Inter semibold caps)
        'label-lg':    ['14px', { lineHeight: '20px', letterSpacing: '0.05em',  fontWeight: '600' }],
        'label-md':    ['12px', { lineHeight: '16px', letterSpacing: '0.08em',  fontWeight: '600' }],
        'label-sm':    ['11px', { lineHeight: '14px', letterSpacing: '0.1em',   fontWeight: '600' }],
      },
    },
  },
  plugins: [],
}
