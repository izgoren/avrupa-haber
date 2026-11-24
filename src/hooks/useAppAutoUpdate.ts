import { useCallback, useEffect, useRef, useState } from 'react';

export const SW_UPDATE_EVENT = 'pusula-sw-update-available';

export interface SwUpdateDetail {
  applyUpdate: () => Promise<void>;
}

interface UseAppAutoUpdateOptions {
  onRefreshNews: () => Promise<void> | void;
  onRefreshMarkets: () => Promise<void> | void;
  onRefreshPrayer: () => Promise<void> | void;
}

export function useAppAutoUpdate({
  onRefreshNews,
  onRefreshMarkets,
  onRefreshPrayer,
}: UseAppAutoUpdateOptions) {
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string>(() => new Date().toISOString());
  const [appUpdateReady, setAppUpdateReady] = useState<boolean>(false);

  const applySwUpdateRef = useRef<(() => Promise<void>) | null>(null);
  const lastVisibilityScanRef = useRef<number>(Date.now());

  const newsRef = useRef(onRefreshNews);
  const marketsRef = useRef(onRefreshMarkets);
  const prayerRef = useRef(onRefreshPrayer);
  newsRef.current = onRefreshNews;
  marketsRef.current = onRefreshMarkets;
  prayerRef.current = onRefreshPrayer;

  const markUpdated = useCallback(() => {
    setLastUpdatedAt(new Date().toISOString());
    lastVisibilityScanRef.current = Date.now();
  }, []);

  // Listen for Service Worker update events from main.tsx
  useEffect(() => {
    const handleSwUpdate = (event: Event) => {
      const custom = event as CustomEvent<SwUpdateDetail>;
      if (custom.detail?.applyUpdate) {
        applySwUpdateRef.current = custom.detail.applyUpdate;
      }
      setAppUpdateReady(true);
    };
    window.addEventListener(SW_UPDATE_EVENT, handleSwUpdate);
    return () => window.removeEventListener(SW_UPDATE_EVENT, handleSwUpdate);
  }, []);

  const applyAppUpdate = useCallback(async () => {
    if (applySwUpdateRef.current) {
      await applySwUpdateRef.current();
    } else {
      window.location.reload();
    }
  }, []);

  // Always-on automatic background updates
  useEffect(() => {
    // Markets refresh automatically every 60 seconds
    const marketsTimer = window.setInterval(async () => {
      await Promise.resolve(marketsRef.current());
      markUpdated();
    }, 60 * 1000);

    // News feeds refresh automatically every 90 seconds
    const newsTimer = window.setInterval(async () => {
      await Promise.resolve(newsRef.current());
      markUpdated();
    }, 90 * 1000);

    // Prayer times check automatically every 30 minutes
    const prayerTimer = window.setInterval(async () => {
      await Promise.resolve(prayerRef.current());
    }, 30 * 60 * 1000);

    // Refresh automatically when user returns to tab after > 60s
    const handleVisibility = async () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastVisibilityScanRef.current < 60 * 1000) return;
      await Promise.allSettled([
        Promise.resolve(newsRef.current()),
        Promise.resolve(marketsRef.current()),
      ]);
      markUpdated();
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(marketsTimer);
      window.clearInterval(newsTimer);
      window.clearInterval(prayerTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [markUpdated]);

  return {
    lastUpdatedAt,
    markUpdated,
    appUpdateReady,
    applyAppUpdate,
  };
}
