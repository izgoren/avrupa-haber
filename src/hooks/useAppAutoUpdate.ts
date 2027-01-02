import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppTab } from '../types';
import { checkRemoteBuildVersion, forceRefreshToLatestBuild } from '../utils/pwaUpdate';

export const SW_UPDATE_EVENT = 'pusula-sw-update-available';

export interface SwUpdateDetail {
  applyUpdate: () => Promise<void>;
}

interface UseAppAutoUpdateOptions {
  activeTab: AppTab;
  onRefreshNews: () => Promise<void> | void;
  onRefreshMarkets: () => Promise<void> | void;
  onRefreshPrayer: () => Promise<void> | void;
}

export function useAppAutoUpdate({
  activeTab,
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
            applySwUpdateRef.current = async () => {
              reg.waiting?.postMessage({ type: 'SKIP_WAITING' });
              window.setTimeout(() => window.location.reload(), 400);
            };
            setAppUpdateReady(true);
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
        })
        .catch(() => {});
    }

    return () => window.removeEventListener(SW_UPDATE_EVENT, handleSwUpdate);
  }, []);

  const clearStaleNewsRuntimeCaches = useCallback(async () => {
    try {
      localStorage.removeItem('pusula_fb_overview_v1');
      localStorage.removeItem('pusula_fb_bursa_v1');
      localStorage.removeItem('pusula_fb_overview_v2');
      localStorage.removeItem('pusula_fb_bursa_v2');
      localStorage.removeItem('pusula_fb_overview_v3');
      localStorage.removeItem('pusula_fb_bursa_v3');
      localStorage.removeItem('pusula_fb_overview_v4');
      localStorage.removeItem('pusula_fb_bursa_v4');
      localStorage.removeItem('pusula_fb_us_regions_v1');
      localStorage.removeItem('pusula_news_overview_v5');
      localStorage.removeItem('pusula_news_overview_v6');
      localStorage.removeItem('pusula_news_us_v2');
      localStorage.removeItem('pusula_news_us_v3');
    } catch {
      // ignore storage errors
    }
    if (typeof caches !== 'undefined') {
      try {
        const names = await caches.keys();
        await Promise.all(
          names
            .filter(
              (name) =>
                name.includes('api-data-cache') ||
                name.includes('news-api-cache') ||
                name.startsWith('course-vectors-cache') ||
                name.startsWith('drmac-audio-index-cache')
            )
            .map((name) => caches.delete(name))
        );
      } catch {
        // ignore Cache API errors
      }
    }
  }, []);

  const applyAppUpdate = useCallback(async () => {
    await clearStaleNewsRuntimeCaches();
    if (applySwUpdateRef.current) {
      await applySwUpdateRef.current();
      return;
    }
    await forceRefreshToLatestBuild();
  }, [clearStaleNewsRuntimeCaches]);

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
      await clearStaleNewsRuntimeCaches();

      const remoteCheckPromise = checkRemoteBuildVersion();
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
            let swActivated = false;
            await reg.update().catch(() => {});
            if (!reg.waiting && reg.installing) {
              await new Promise<void>((resolve) => {
                const installing = reg.installing;
                if (!installing) {
                  resolve();
                  return;
                }
                const timeout = window.setTimeout(resolve, 6000);
                installing.addEventListener('statechange', () => {
                  if (installing.state === 'activated') {
                    swActivated = true;
                    window.clearTimeout(timeout);
                    resolve();
                  } else if (installing.state === 'installed' || installing.state === 'redundant') {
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
                window.setTimeout(() => window.location.reload(), 400);
              }
              return;
            }

            if (swActivated) {
              swUpdateApplied = true;
              window.location.reload();
              return;
            }
          }
        } catch {
          // ignore SW check errors
        }
      }

      const remoteCheck = await remoteCheckPromise;
      if (remoteCheck.hasNewBuild) {
        swUpdateApplied = true;
        await forceRefreshToLatestBuild();
        return;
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
  }, [appUpdateReady, applyAppUpdate, checkingAppUpdate, clearStaleNewsRuntimeCaches, markUpdated]);

  // Foreground-only, tab-scoped, battery & data-friendly updates (zero polling in Dersler mode)
  useEffect(() => {
    if (activeTab === 'ders') {
      return;
    }

    const newsRelevant = activeTab === 'ozet';
    const marketsRelevant = activeTab === 'ozet' || activeTab === 'piyasalar';

    const isSaveDataEnabled = (): boolean => {
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      return Boolean(conn?.saveData);
    };

    const canAutoRefreshForeground = (): boolean => {
      if (typeof document === 'undefined' || document.visibilityState !== 'visible') return false;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
      if (isSaveDataEnabled()) return false;
      return true;
    };

    let lowBatteryMode = false;
    let marketsTimer: number | null = null;
    let newsTimer: number | null = null;
    let prayerTimer: number | null = null;
    let lastOnlineRefreshAt = 0;

    const getNewsIntervalMs = () => (lowBatteryMode ? 15 * 60 * 1000 : 8 * 60 * 1000);
    const getMarketsIntervalMs = () => (lowBatteryMode ? 10 * 60 * 1000 : 5 * 60 * 1000);

    const clearForegroundTimers = () => {
      if (marketsTimer !== null) {
        window.clearInterval(marketsTimer);
        marketsTimer = null;
      }
      if (newsTimer !== null) {
        window.clearInterval(newsTimer);
        newsTimer = null;
      }
      if (prayerTimer !== null) {
        window.clearInterval(prayerTimer);
        prayerTimer = null;
      }
    };

    const startForegroundTimers = () => {
      clearForegroundTimers();
      if (document.visibilityState !== 'visible' || isSaveDataEnabled()) return;

      if (marketsRelevant) {
        // Markets refresh only on Özet/Piyasalar while visible (5 min normal, 10 min low-battery)
        marketsTimer = window.setInterval(async () => {
          if (!canAutoRefreshForeground()) return;
          await Promise.resolve(marketsRef.current());
          markUpdated();
        }, getMarketsIntervalMs());
      }

      if (newsRelevant) {
        // News feeds refresh only on Özet while visible (8 min normal, 15 min low-battery)
        newsTimer = window.setInterval(async () => {
          if (!canAutoRefreshForeground()) return;
          await Promise.resolve(newsRef.current());
          markUpdated();
        }, getNewsIntervalMs());
      }

      // Prayer times check only while visible on online tabs, every 60 minutes
      prayerTimer = window.setInterval(async () => {
        if (!canAutoRefreshForeground()) return;
        await Promise.resolve(prayerRef.current());
      }, 60 * 60 * 1000);
    };

    // Optional Battery Status API check to automatically conserve power when battery <= 15% and discharging
    let batteryObj:
      | (EventTarget & { level: number; charging: boolean })
      | null = null;
    const syncBatteryState = () => {
      if (!batteryObj) return;
      const nextLow = !batteryObj.charging && batteryObj.level <= 0.15;
      if (nextLow !== lowBatteryMode) {
        lowBatteryMode = nextLow;
        if (document.visibilityState === 'visible') {
          startForegroundTimers();
        }
      }
    };

    const navWithBattery = navigator as Navigator & {
      getBattery?: () => Promise<EventTarget & { level: number; charging: boolean }>;
    };
    if (typeof navWithBattery.getBattery === 'function') {
      navWithBattery
        .getBattery()
        .then((bat) => {
          batteryObj = bat;
          syncBatteryState();
          bat.addEventListener('levelchange', syncBatteryState);
          bat.addEventListener('chargingchange', syncBatteryState);
        })
        .catch(() => {});
    }

    startForegroundTimers();

    const runTabScopedRefresh = async () => {
      const tasks: Promise<unknown>[] = [];
      if (newsRelevant) tasks.push(Promise.resolve(newsRef.current()));
      if (marketsRelevant) tasks.push(Promise.resolve(marketsRef.current()));
      if (activeTab === 'vakitler') tasks.push(Promise.resolve(prayerRef.current()));
      if (tasks.length === 0) return;
      await Promise.allSettled(tasks);
      markUpdated();
    };

    // Stop all timers immediately when hidden; refresh active online tab on return when stale
    const handleVisibility = async () => {
      if (document.visibilityState !== 'visible') {
        clearForegroundTimers();
        return;
      }
      startForegroundTimers();
      if (!canAutoRefreshForeground()) return;
      if (Date.now() - lastVisibilityScanRef.current < getNewsIntervalMs()) return;
      await runTabScopedRefresh();
    };

    // Refresh active online tab automatically when network connectivity returns while visible
    const handleOnline = async () => {
      if (!canAutoRefreshForeground()) return;
      const now = Date.now();
      if (now - lastOnlineRefreshAt < 15_000) return;
      lastOnlineRefreshAt = now;
      await runTabScopedRefresh();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('online', handleOnline);

    return () => {
      clearForegroundTimers();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', handleOnline);
      if (batteryObj) {
        batteryObj.removeEventListener('levelchange', syncBatteryState);
        batteryObj.removeEventListener('chargingchange', syncBatteryState);
      }
    };
  }, [activeTab, markUpdated]);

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
