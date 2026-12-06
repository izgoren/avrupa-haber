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
  const [checkingAppUpdate, setCheckingAppUpdate] = useState<boolean>(false);
  const [updateCheckStatus, setUpdateCheckStatus] = useState<'idle' | 'up-to-date'>('idle');

  const applySwUpdateRef = useRef<(() => Promise<void>) | null>(null);
  const lastVisibilityScanRef = useRef<number>(Date.now());
  const statusTimerRef = useRef<number | null>(null);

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

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  // Listen for Service Worker update events from main.tsx and inspect any waiting worker
  useEffect(() => {
    const handleSwUpdate = (event: Event) => {
      const custom = event as CustomEvent<SwUpdateDetail>;
      if (custom.detail?.applyUpdate) {
        applySwUpdateRef.current = custom.detail.applyUpdate;
      }
      setAppUpdateReady(true);
    };
    window.addEventListener(SW_UPDATE_EVENT, handleSwUpdate);

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (reg?.waiting) {
            setAppUpdateReady(true);
          }
        })
        .catch(() => {});
    }

    return () => window.removeEventListener(SW_UPDATE_EVENT, handleSwUpdate);
  }, []);

  const applyAppUpdate = useCallback(async () => {
    if (applySwUpdateRef.current) {
      await applySwUpdateRef.current();
    } else {
      window.location.reload();
    }
  }, []);

  const checkAndApplyAppUpdate = useCallback(async () => {
    if (checkingAppUpdate) return;
    if (appUpdateReady) {
      await applyAppUpdate();
      return;
    }

    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
      statusTimerRef.current = null;
    }

    setCheckingAppUpdate(true);
    setUpdateCheckStatus('idle');

    try {
      const dataRefresh = Promise.allSettled([
        Promise.resolve(newsRef.current()),
        Promise.resolve(marketsRef.current()),
        Promise.resolve(prayerRef.current()),
      ]);

      let swUpdateApplied = false;
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        try {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            await reg.update().catch(() => {});
            if (!reg.waiting && reg.installing) {
              await new Promise<void>((resolve) => {
                const installing = reg.installing;
                if (!installing) {
                  resolve();
                  return;
                }
                const timeout = window.setTimeout(resolve, 2500);
                installing.addEventListener('statechange', () => {
                  if (installing.state === 'installed' || installing.state === 'redundant') {
                    window.clearTimeout(timeout);
                    resolve();
                  }
                });
              });
            }

            if (reg.waiting) {
              swUpdateApplied = true;
              if (applySwUpdateRef.current) {
                await applySwUpdateRef.current();
              } else {
                reg.waiting.postMessage({ type: 'SKIP_WAITING' });
                window.location.reload();
              }
              return;
            }
          }
        } catch {
          // ignore SW check errors
        }
      }

      await dataRefresh;
      markUpdated();

      if (!swUpdateApplied) {
        setUpdateCheckStatus('up-to-date');
        statusTimerRef.current = window.setTimeout(() => {
          setUpdateCheckStatus('idle');
          statusTimerRef.current = null;
        }, 2500);
      }
    } finally {
      setCheckingAppUpdate(false);
    }
  }, [appUpdateReady, applyAppUpdate, checkingAppUpdate, markUpdated]);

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
    checkingAppUpdate,
    updateCheckStatus,
    applyAppUpdate,
    checkAndApplyAppUpdate,
  };
}
