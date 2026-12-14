import type { Config } from 'tailwindcss';

// color-mix agar utilitas transparansi (mis. text-charcoal/60) bekerja dengan CSS variable
const v = (name: string) => `color-mix(in srgb, var(${name}) calc(<alpha-value> * 100%), transparent)`;

export default {
  content: ['./index.html', './src/**/*.ts'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        handwriting: ['"Caveat"', 'cursive'],
        serif: ['"Playfair Display"', 'serif'],
        mono: ['"Space Mono"', 'monospace']
      },
      colors: {
        paper: v('--bg-paper'),
        surface: v('--bg-surface'),
        subtle: v('--bg-subtle'),
        terracotta: v('--accent-primary'),
        terracottaDark: v('--accent-primary-hover'),
        sage: v('--accent-secondary'),
        sageLight: v('--accent-secondary-soft'),
        charcoal: v('--text-main'),
        stoneBorder: v('--border-color')
      }
    }
  }
} satisfies Config;
