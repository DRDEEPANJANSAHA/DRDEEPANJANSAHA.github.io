import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import cloudflare from '@astrojs/cloudflare';

// Values come from .env (local) / Cloudflare dashboard (prod).
// No env.schema here — Astro 5 forbids defaults on PUBLIC_* vars ("secret client
// variables not supported"), which is the error the previous config triggered.
const origin = process.env.PUBLIC_SITE_ORIGIN ?? 'https://deepanjansaha.com';

export default defineConfig({
  site: origin,
  output: 'static',
  // Cloudflare static adapter -> dist/cloudflare/static (QA scripts assume this path)
  adapter: cloudflare({
    platformProxy: true,
    // sharp isn't available on the Cloudflare runtime: optimize images at build time.
    imageService: 'compile',
  }),
  integrations: [react(), mdx()],
  // No Tailwind: all styling ships as plain CSS in the layout + inline styles.
  // No @astrojs/sitemap: normalize-legacy-apex.mjs emits sitemap.xml + apex-sitemap.xml.
});
