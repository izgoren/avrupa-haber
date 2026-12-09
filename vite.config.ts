import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

function normalizeBasePath(raw?: string): string {
  const stripped = (raw || '').trim().replace(/^\/+|\/+$/g, '');
  return stripped ? `/${stripped}/` : '/';
}

export default defineConfig(() => {
  const base = normalizeBasePath(process.env.VITE_BASE_PATH);
  const rootDir = import.meta.dirname;

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ during writeBundle (before VitePWA closeBundle)
      // so clean CI builds also precache all local food & market images.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        writeBundle(): void {
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      VitePWA({
        registerType: 'prompt',
        manifest: {
          id: base,
          name: 'Avrupa Pusula',
          short_name: 'Pusula',
          description:
            'Avrupa ve Türkiye özetleri, canlı altın, döviz, BIST, kripto piyasaları, namaz vakitleri, 81 il yemek rehberi ve AÖF ders çalışma sistemi.',
          theme_color: '#0f766e',
          background_color: '#f8fafc',
          display: 'standalone',
          orientation: 'any',
          categories: ['news', 'finance', 'education', 'utilities'],
          start_url: base,
          scope: base,
          lang: 'tr',
          icons: [
            {
              src: `${base}icon-192-v3.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${base}icon-512-v3.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${base}icon-maskable-512-v3.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: 'Günün Özeti',
              short_name: 'Özet',
              url: base,
              icons: [{ src: `${base}icon-192-v3.png`, sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Piyasalar & Altın',
              short_name: 'Piyasalar',
              url: `${base}?tab=piyasalar`,
              icons: [{ src: `${base}icon-192-v3.png`, sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Namaz Vakitleri',
              short_name: 'Vakitler',
              url: `${base}?tab=vakitler`,
              icons: [{ src: `${base}icon-192-v3.png`, sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'AÖF Dersler',
              short_name: 'Dersler',
              url: `${base}?tab=ders`,
              icons: [{ src: `${base}icon-192-v3.png`, sizes: '192x192', type: 'image/png' }],
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          navigateFallback: `${base}index.html`,
          navigateFallbackDenylist: [/^\/api\//],
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,woff,woff2}'],
          globIgnores: ['assets/aistudio/**', '_tmp_verify/**'],
          runtimeCaching: [
            {
              urlPattern: /\/api\/radio\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\.(?:m3u8|ts)(?:\?.*)?$/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/data\/dsi2026\/.*\.json$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'dsi-2026-data-cache',
                expiration: {
                  maxEntries: 35,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\/api\/.*/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'api-data-cache',
                networkTimeoutSeconds: 4,
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
