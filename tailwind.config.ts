import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        dusk: {
          ink: '#0f1220',
          inkDeep: '#0b0e17',
          panel: '#121628',
          desk: '#12121b',
          surface: '#1a1a26',
          titlebar: '#222232',
          terminal: '#0d0d14',
          border: '#2b2b3c',
          pink: '#ff9ebb',
          pinkSoft: '#ffb3cb',
          pinkInk: '#17121c',
          screenInk: '#1b1f33',
          amber: '#f0a35e',
          teal: '#8fd3c1',
          text: '#f4e7e2',
          inkText: '#e9e3ef',
          muted: '#b9b2c4',
          dim: '#8b849e',
        },
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        dot: ['"Doto"', '"Space Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        hud: 'inset 0 0 0 1px rgba(255, 255, 255, 0.03), inset 0 0 22px rgba(255, 158, 187, 0.07), 0 12px 40px rgba(0, 0, 0, 0.45)',
        os: '0 16px 36px -14px rgba(0, 0, 0, 0.8)',
        pill: '0 0 18px rgba(255, 158, 187, 0.45)',
      },
      borderRadius: {
        hud: '12px',
        os: '8px',
      },
    },
  },
  plugins: [],
} satisfies Config;

