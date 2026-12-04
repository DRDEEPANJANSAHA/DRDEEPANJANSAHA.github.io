import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

const origin = process.env.PUBLIC_SITE_ORIGIN ?? 'https://deepanjansaha.com';

export default defineConfig({
  site: origin,
  output: 'static',
  // Cloudflare static adapter -> dist/cloudflare/static (QA scripts assume this path)
  adapter: cloudflare({ platformProxy: true }),
  integrations: [react(), mdx()],
  vite: {
    plugins: [tailwindcss()], // Tailwind v4 native Vite plugin (not @astrojs/tailwind)
  },
  env: {
    schema: {
      PUBLIC_SITE_ORIGIN: { type: 'string', default: 'https://deepanjansaha.com' },
      // 3D kill-switch (Ironclad Rule 7): 'false' => static SVG blueprint hero only
      PUBLIC_ENABLE_3D: { type: 'string', default: 'true' },
    },
  },
});
