import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, type Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

function normalizeBasePath(raw?: string): string {
  const stripped = (raw || '').trim().replace(/^\/+|\/+$/g, '');
  return stripped ? `/${stripped}/` : '/';
}

function readPackageVersion(rootDir: string): string {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(rootDir, 'package.json'), 'utf-8')) as {
      version?: string;
    };
    return pkg.version || '2.9.2';
  } catch {
    return '2.9.2';
  }
}

function emitVersionManifestPlugin(version: string, buildId: string): Plugin {
  const payload = JSON.stringify(
    {
      version,
      buildId,
      builtAt: new Date().toISOString(),
    },
    null,
    2
  );

  return {
    name: 'emit-version-manifest',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: payload,
      });
    },
  };
}

export default defineConfig(() => {
  const base = normalizeBasePath(process.env.VITE_BASE_PATH);
  const rootDir = import.meta.dirname;
  const appVersion = readPackageVersion(rootDir);
  const buildId =
    (process.env.GITHUB_SHA || '').trim().slice(0, 12) ||
    `${appVersion}-${Date.now().toString(36)}`;

  return {
    base,
    define: {
      __APP_BUILD_ID__: JSON.stringify(buildId),
    },
    plugins: [
      react(),
      tailwindcss(),
      emitVersionManifestPlugin(appVersion, buildId),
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
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          navigateFallback: `${base}index.html`,
          navigateFallbackDenylist: [/\/api\//, /\/audio\//, /\/docs\//, /version\.json$/i],
          // Keep precache lean (JS/CSS/HTML + app icons only) so mobile PWA updates install fast and reliably
          globPatterns: ['**/*.{js,css,html,ico,woff,woff2}', 'icon-*.png', 'apple-touch-icon*.png'],
          globIgnores: ['assets/aistudio/**', '_tmp_verify/**', 'audio/**', 'docs/**', 'version.json'],
          runtimeCaching: [
            {
              urlPattern: /\/version\.json(?:\?.*)?$/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/docs\/.*\.pdf(?:\?.*)?$/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'app-docs-pdf-cache-v1',
                networkTimeoutSeconds: 8,
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /\.(?:png|jpg|jpeg|webp|svg)(?:\?.*)?$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'app-images-cache-v1',
                expiration: {
                  maxEntries: 180,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\/audio\/drmac[a-z0-9.-]*\.json(?:\?.*)?$/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'drmac-audio-index-cache-v1',
                networkTimeoutSeconds: 5,
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /\/audio\/drmac[a-z0-9.-]*\.mp3(?:\?.*)?$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'drmac-audio-pack-cache-v10',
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
              urlPattern: /\/data\/vectors\/.*\.json(?:\?.*)?$/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'course-vectors-cache-v3',
                networkTimeoutSeconds: 5,
                expiration: {
                  maxEntries: 25,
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
