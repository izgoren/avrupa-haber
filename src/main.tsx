import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {APP_VERSION} from './components/AboutSheet';
import {SW_UPDATE_EVENT} from './hooks/useAppAutoUpdate';
import './index.css';

const INSTALLED_VERSION_KEY = 'pusula_installed_version';
const SW_RELOAD_TS_KEY = 'pusula_sw_reload_ts';
const LEGACY_NEWS_CACHE_KEYS = [
  'pusula_fb_overview_v1',
  'pusula_fb_bursa_v1',
  'pusula_fb_overview_v2',
  'pusula_fb_bursa_v2',
  'pusula_fb_markets_v1',
];

// Clear stale news & runtime caches whenever a new app version boots in PWA mode
try {
  const prevVersion = localStorage.getItem(INSTALLED_VERSION_KEY);
  if (prevVersion !== APP_VERSION) {
    for (const key of LEGACY_NEWS_CACHE_KEYS) {
      localStorage.removeItem(key);
    }
    localStorage.setItem(INSTALLED_VERSION_KEY, APP_VERSION);
    if (typeof caches !== 'undefined') {
      caches
        .keys()
        .then((names) =>
          Promise.all(
            names
              .filter((name) => name.includes('api-data-cache'))
              .map((name) => caches.delete(name))
          )
        )
        .catch(() => {});
    }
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

  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      // Auto-activate the new Service Worker immediately so installed PWAs never stay stuck on old builds
      void updateSW(true).catch(() => {});
      window.dispatchEvent(
        new CustomEvent(SW_UPDATE_EVENT, {
          detail: {
            applyUpdate: () => updateSW(true),
          },
        })
      );
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;

      const triggerUpdateCheck = () => {
        if (!navigator.onLine) return;
        registration
          .update()
          .then(() => {
            if (registration.waiting) {
              registration.waiting.postMessage({type: 'SKIP_WAITING'});
            }
          })
          .catch(() => {});
      };

      // Check immediately on boot, every 2 minutes, and whenever returning to the PWA
      triggerUpdateCheck();
      window.setInterval(triggerUpdateCheck, 2 * 60 * 1000);

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          triggerUpdateCheck();
        }
      });
      window.addEventListener('pageshow', triggerUpdateCheck);
      window.addEventListener('focus', triggerUpdateCheck);
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
