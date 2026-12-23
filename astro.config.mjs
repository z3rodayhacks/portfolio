// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://gli4chskldfup3245mafdafksjdfjdfsdfsdfsrdcszd.online',
  vite: {
    // Keep scripts in files: the CSP in public/_headers blocks inline scripts
    build: { assetsInlineLimit: 0 },
    plugins: [tailwindcss()],
  },
  integrations: [
    mdx(),
    sitemap(),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark-default',
      wrap: true,
    },
  },
});