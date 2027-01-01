import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import { nightTheme } from './src/textbook/shiki-night.mjs';

export default defineConfig({
  site: 'https://mormontx.github.io',
  integrations: [tailwind({ applyBaseStyles: false }), react(), mdx()],
  markdown: { shikiConfig: { theme: nightTheme } },
  devToolbar: { enabled: false },
  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Tiny helpers that Vite and Rollup add. Left alone they land inside a
            // vendor file, and every page that uses one downloads all of it.
            if (id.includes('vite/preload-helper') || id.includes('commonjsHelpers')) return 'helpers';
            if (
              id.includes('/node_modules/three/') ||
              id.includes('/node_modules/@react-three/')
            ) {
              return 'vendor-three';
            }
            if (
              id.includes('/node_modules/react/') ||
              id.includes('/node_modules/react-dom/') ||
              id.includes('/node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            // The Monster question bank lives only on /textbook/monster/.
            if (id.includes('/src/textbook/monster/')) return 'monster-bank';
            // The textbook's figures are small: one file for all of them, except
            // the SQL one, which brings SQLite with it.
            if (id.includes('/src/textbook/') && !id.includes('/widgets/sql.')) return 'textbook-figures';
            return undefined;
          },
        },
      },
    },
  },
});
