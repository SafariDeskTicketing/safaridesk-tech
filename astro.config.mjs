// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // TODO: set the real production domain (used for canonical URLs).
  site: process.env.SITE_URL ?? 'https://example.com',
  vite: {
    plugins: [tailwindcss()],
  },
  // Self-hosted fonts (OFL). Astro generates metric-matched fallbacks so
  // text does not jump when the real fonts swap in.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Montserrat',
      cssVariable: '--font-montserrat',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/Montserrat-700.woff2'], weight: 700, style: 'normal' },
          { src: ['./src/assets/fonts/Montserrat-800.woff2'], weight: 800, style: 'normal' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Poppins',
      cssVariable: '--font-poppins',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/Poppins-400.woff2'], weight: 400, style: 'normal' },
          { src: ['./src/assets/fonts/Poppins-500.woff2'], weight: 500, style: 'normal' },
          { src: ['./src/assets/fonts/Poppins-600.woff2'], weight: 600, style: 'normal' },
        ],
      },
    },
  ],
});
