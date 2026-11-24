import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {SW_UPDATE_EVENT} from './hooks/useAppAutoUpdate';
import './index.css';

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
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
    // Periodically check for updated app bundle every 5 minutes
    window.setInterval(() => {
      if (navigator.onLine) {
        registration.update().catch(() => {});
      }
    }, 5 * 60 * 1000);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        registration.update().catch(() => {});
      }
    });
  },
});

createRoot(document.getElementById('root')!).render(<App />);
