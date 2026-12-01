// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // TODO: set the real production domain (used for canonical + OG URLs).
  site: process.env.SITE_URL ?? 'https://example.com',
  vite: {
    plugins: [tailwindcss()],
  },
  // Self-hosted fonts. Astro generates metric-matched fallbacks so text
  // does not jump when the real fonts swap in.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Clash Display',
      cssVariable: '--font-clash',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/ClashDisplay-600.woff2'], weight: 600, style: 'normal' },
          { src: ['./src/assets/fonts/ClashDisplay-700.woff2'], weight: 700, style: 'normal' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'General Sans',
      cssVariable: '--font-general',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/GeneralSans-400.woff2'], weight: 400, style: 'normal' },
          { src: ['./src/assets/fonts/GeneralSans-500.woff2'], weight: 500, style: 'normal' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Instrument Serif',
      cssVariable: '--font-instrument',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/InstrumentSerif-Italic.woff2'], weight: 400, style: 'italic' },
        ],
      },
    },
  ],
});
