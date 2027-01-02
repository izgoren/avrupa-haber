import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {APP_VERSION} from './components/AboutSheet';
import {SW_UPDATE_EVENT} from './hooks/useAppAutoUpdate';
import {checkRemoteBuildVersion, forceRefreshToLatestBuild} from './utils/pwaUpdate';
import './index.css';

const INSTALLED_VERSION_KEY = 'pusula_installed_version';
const INSTALLED_BUILD_KEY = 'pusula_installed_build_id';
const SW_RELOAD_TS_KEY = 'pusula_sw_reload_ts';
const CURRENT_BUILD_ID = typeof __APP_BUILD_ID__ === 'string' ? __APP_BUILD_ID__ : '';
const LEGACY_NEWS_CACHE_KEYS = [
  'pusula_fb_overview_v1',
  'pusula_fb_bursa_v1',
  'pusula_fb_overview_v2',
  'pusula_fb_bursa_v2',
  'pusula_fb_overview_v3',
  'pusula_fb_bursa_v3',
  'pusula_fb_overview_v4',
  'pusula_fb_bursa_v4',
  'pusula_fb_us_regions_v1',
  'pusula_fb_markets_v1',
  'pusula_news_overview_v5',
  'pusula_news_us_v2',
];

// Clear stale news, vector JSON & audio caches whenever a new app version or GitHub build boots
try {
  const prevVersion = localStorage.getItem(INSTALLED_VERSION_KEY);
  const prevBuildId = localStorage.getItem(INSTALLED_BUILD_KEY);
  const isNewRelease =
    prevVersion !== APP_VERSION || (Boolean(CURRENT_BUILD_ID) && prevBuildId !== CURRENT_BUILD_ID);

  if (isNewRelease) {
    for (const key of LEGACY_NEWS_CACHE_KEYS) {
      localStorage.removeItem(key);
    }
    localStorage.setItem(INSTALLED_VERSION_KEY, APP_VERSION);
    if (CURRENT_BUILD_ID) {
      localStorage.setItem(INSTALLED_BUILD_KEY, CURRENT_BUILD_ID);
    }
    if (typeof caches !== 'undefined') {
      caches
        .keys()
        .then((names) =>
          Promise.all(
            names
              .filter(
                (name) =>
                  name.includes('api-data-cache') ||
                  name.includes('news-api-cache') ||
                  name.startsWith('course-vectors-cache') ||
                  name.startsWith('drmac-audio-index-cache') ||
                  (name.startsWith('drmac-audio-pack-cache-') && name !== 'drmac-audio-pack-cache-v10')
              )
              .map((name) => caches.delete(name))
          )
        )
        .catch(() => {});
    }
  } else if (typeof caches !== 'undefined') {
    // Always purge retired v1/v2 vector caches that served stale dr-mac.json via CacheFirst
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter(
              (name) =>
                name === 'course-vectors-cache-v1' ||
                name === 'course-vectors-cache-v2' ||
                name === 'drmac-audio-pack-cache-v9'
            )
            .map((name) => caches.delete(name))
        )
      )
      .catch(() => {});
  }
} catch {
  // ignore storage errors in restricted contexts
}

if (import.meta.env.DEV) {
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        for (const reg of registrations) {
          void reg.unregister();
        }
      })
      .catch(() => {});
  }
} else if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let hasReloadedForSw = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || hasReloadedForSw) return;
    try {
      const lastReload = Number(sessionStorage.getItem(SW_RELOAD_TS_KEY) || '0');
      if (Date.now() - lastReload < 10_000) return;
      sessionStorage.setItem(SW_RELOAD_TS_KEY, String(Date.now()));
    } catch {
      // ignore sessionStorage errors
    }
    hasReloadedForSw = true;
    window.location.reload();
  });

  const notifyUpdateAvailable = (applyUpdate: () => Promise<void>) => {
    window.dispatchEvent(
      new CustomEvent(SW_UPDATE_EVENT, {
        detail: { applyUpdate },
      })
    );
  };

  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      // Auto-activate the new Service Worker immediately so installed PWAs never stay stuck on old builds
      void updateSW(true).catch(() => {});
      notifyUpdateAvailable(() => updateSW(true));
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;

      let lastSwCheckAt = 0;
      const SW_CHECK_MIN_INTERVAL_MS = 3 * 60 * 1000;

      const triggerUpdateCheck = (force = false) => {
        if (!navigator.onLine) return;
        if (document.visibilityState !== 'visible') return;
        const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
        if (!force && conn?.saveData) return;
        const now = Date.now();
        if (!force && now - lastSwCheckAt < SW_CHECK_MIN_INTERVAL_MS) return;
        lastSwCheckAt = now;

        registration
          .update()
          .then(() => {
            if (registration.waiting) {
              registration.waiting.postMessage({type: 'SKIP_WAITING'});
            }
          })
          .catch(() => {});

        void checkRemoteBuildVersion().then((remote) => {
          if (remote.hasNewBuild) {
            notifyUpdateAvailable(() => forceRefreshToLatestBuild());
            void registration.update().catch(() => {});
          }
        });
      };

      // Quick initial update check 2s after launch so installed PWAs pick up GitHub Pages updates promptly
      window.setTimeout(() => {
        triggerUpdateCheck(false);
      }, 2000);

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          triggerUpdateCheck(false);
        }
      });

      window.addEventListener('online', () => {
        triggerUpdateCheck(true);
      });
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
