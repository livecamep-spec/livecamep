import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://livecamep.pages.dev',
  integrations: [sitemap()],
});
