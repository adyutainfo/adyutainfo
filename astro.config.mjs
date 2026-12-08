import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { resolveSiteUrl } from './scripts/site-url.mjs';

// https://astro.build/config
export default defineConfig({
  site: resolveSiteUrl(),
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
