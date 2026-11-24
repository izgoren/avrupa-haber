import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_AUTO_UPDATE_KEY = 'pusula_auto_update_v1';

export const SW_UPDATE_EVENT = 'pusula-sw-update-available';

export interface SwUpdateDetail {
  applyUpdate: () => Promise<void>;
}

function loadAutoUpdatePref(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_AUTO_UPDATE_KEY);
    if (raw === 'false') return false;
  } catch {
    // ignore
  }
  return true;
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
  const [autoUpdateEnabled, setAutoUpdateEnabled] = useState<boolean>(loadAutoUpdatePref);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string>(() => new Date().toISOString());
  const [isScanning, setIsScanning] = useState<boolean>(false);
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
    const nowIso = new Date().toISOString();
    setLastUpdatedAt(nowIso);
    lastVisibilityScanRef.current = Date.now();
  }, []);

  const triggerManualScan = useCallback(async () => {
    setIsScanning(true);
    try {
      await Promise.allSettled([
        Promise.resolve(newsRef.current()),
        Promise.resolve(marketsRef.current()),
        Promise.resolve(prayerRef.current()),
      ]);
      markUpdated();
    } finally {
      setIsScanning(false);
    }
  }, [markUpdated]);

  const toggleAutoUpdate = useCallback(() => {
    setAutoUpdateEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_AUTO_UPDATE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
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

  // Automatic periodic live data updates when enabled
  useEffect(() => {
    if (!autoUpdateEnabled) return;

    // Markets refresh every 60 seconds
    const marketsTimer = window.setInterval(async () => {
      await Promise.resolve(marketsRef.current());
      markUpdated();
    }, 60 * 1000);

    // News feeds scan every 3 minutes
    const newsTimer = window.setInterval(async () => {
      setIsScanning(true);
      try {
        await Promise.resolve(newsRef.current());
        markUpdated();
      } finally {
        setIsScanning(false);
      }
    }, 3 * 60 * 1000);

    // Prayer times check every 30 minutes
    const prayerTimer = window.setInterval(async () => {
      await Promise.resolve(prayerRef.current());
    }, 30 * 60 * 1000);

    // Refresh automatically when user returns to tab after > 90s
    const handleVisibility = async () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastVisibilityScanRef.current < 90 * 1000) return;
      setIsScanning(true);
      try {
        await Promise.allSettled([
          Promise.resolve(newsRef.current()),
          Promise.resolve(marketsRef.current()),
        ]);
        markUpdated();
      } finally {
        setIsScanning(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(marketsTimer);
      window.clearInterval(newsTimer);
      window.clearInterval(prayerTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [autoUpdateEnabled, markUpdated]);

  return {
    autoUpdateEnabled,
    toggleAutoUpdate,
    lastUpdatedAt,
    markUpdated,
    isScanning,
    triggerManualScan,
    appUpdateReady,
    applyAppUpdate,
  };
}
