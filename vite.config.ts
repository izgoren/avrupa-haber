import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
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
      VitePWA({
        registerType: 'autoUpdate',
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
              name: 'Ders Kütüphanesi',
              short_name: 'Dersler',
              url: base,
              icons: [{ src: `${base}icon-192-v3.png`, sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Haberler & Özet',
              short_name: 'Haberler',
              url: `${base}?tab=ozet`,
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
          ],
        },
        workbox: {
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
          navigateFallback: `${base}index.html`,
          navigateFallbackDenylist: [/\/api\//, /\/audio\//],
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,webp,woff,woff2}'],
          globIgnores: ['assets/aistudio/**', '_tmp_verify/**', 'audio/**'],
          runtimeCaching: [
            {
              urlPattern: /\/audio\/drmac[a-z0-9.-]*\.(?:json|mp3)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'drmac-audio-pack-cache-v9',
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /\/api\/radio\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/api\/news(?:\/.*|\?.*)?$/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\.(?:m3u8|ts)(?:\?.*)?$/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /^https:\/\/(?:rss\.dw\.com|www\.sozcu\.com\.tr|www\.cumhuriyet\.com\.tr|www\.cnnturk\.com|www\.sabah\.com\.tr|www\.bursahakimiyet\.com\.tr|www\.olay\.com\.tr|www\.trthaber\.com|feeds\.bbci\.co\.uk|tr\.euronews\.com|news\.google\.com|rss\.nytimes\.com|abc7ny\.com|abc7\.com|abc7news\.com|wjla\.com|search\.cnbc\.com|feedrapp\.info|api\.rss2json\.com|api\.allorigins\.win|api\.codetabs\.com|scanner\.tradingview\.com|api\.mymemory\.translated\.net|translate\.googleapis\.com)\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/data\/vectors\/.*\.json$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'course-vectors-cache-v2',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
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
                cacheName: 'api-data-cache-v3',
                networkTimeoutSeconds: 10,
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 10,
                },
                cacheableResponse: {
                  statuses: [200],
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
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/scheduler/')) {
              return 'react-vendor';
            }
            return undefined;
          },
        },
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
