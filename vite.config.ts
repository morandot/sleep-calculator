import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

interface LanguageEntry {
  path: string;
}

const data = JSON.parse(
  readFileSync(new URL('./src/translations.json', import.meta.url), 'utf8'),
) as { languages: LanguageEntry[] };

/** Every prerendered page becomes its own Rollup entry (MPA build). */
const pageInputs = Object.fromEntries(
  data.languages.map((language) => {
    const relative = language.path.replace(/^\/|\/$/g, '');
    const name = relative === '' ? 'index' : relative.replace(/\//g, '-');
    const file = relative === '' ? 'index.html' : `${relative}/index.html`;
    return [name, fileURLToPath(new URL(file, import.meta.url))];
  }),
);

export default defineConfig({
  build: {
    rollupOptions: {
      input: pageInputs,
    },
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        globIgnores: ['**/og.png'],
      },
      manifest: {
        id: '/',
        name: 'Sleep Cycle Calculator',
        short_name: 'Sleep Calc',
        description: 'Calculate the best bedtime or wake-up time from 90-minute sleep cycles.',
        lang: 'en',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#6C5CE7',
        background_color: '#FDFDFD',
        categories: ['health', 'lifestyle', 'utilities'],
        icons: [
          {
            src: 'icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
});
