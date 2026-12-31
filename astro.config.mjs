import { defineConfig } from 'astro/config';

// GitHub Pages preview uses BASE_PATH=/myvoev-site/ ; Cloudflare Pages uses / with custom domain www.myvoev.com
export default defineConfig({
  site: process.env.SITE_URL || 'https://www.myvoev.com',
  base: process.env.BASE_PATH || '/',
  output: 'static',
});
