import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Coins,
  GraduationCap,
  LayoutGrid,
  Moon,
  Radio,
  RefreshCw,
  ScrollText,
  Sun,
  TallArrowUp,
  Tv,
  UtensilsCrossed,
  X,
} from './components/Icons';
import { AboutSheet, APP_VERSION, RELEASE_NOTES } from './components/AboutSheet';
import { DersTab } from './components/DersTab';
import { OfflineBanner } from './components/OfflineBanner';
import { PrayerAlertBanner } from './components/PrayerAlertBanner';
import { PWAInstallButton } from './components/PWAInstallButton';
import type { CommodityTopicSelection } from './utils/commodities';

const OverviewTab = lazy(() =>
  import('./components/OverviewTab').then((m) => ({ default: m.OverviewTab }))
);
const MarketsTickerBar = lazy(() =>
  import('./components/MarketsTickerBar').then((m) => ({ default: m.MarketsTickerBar }))
);
const LiveTvPlayer = lazy(() =>
  import('./components/LiveTvPlayer').then((m) => ({ default: m.LiveTvPlayer }))
);
const NewsDetailSheet = lazy(() =>
  import('./components/NewsDetailSheet').then((m) => ({ default: m.NewsDetailSheet }))
);
const CommodityNewsSheet = lazy(() =>
  import('./components/CommodityNewsSheet').then((m) => ({ default: m.CommodityNewsSheet }))
);
const NewsReaderModal = lazy(() =>
  import('./components/NewsReaderModal').then((m) => ({ default: m.NewsReaderModal }))
);
const RecipeDetailSheet = lazy(() =>
  import('./components/RecipeDetailSheet').then((m) => ({ default: m.RecipeDetailSheet }))
);
const MarketsTab = lazy(() =>
  import('./components/MarketsTab').then((m) => ({ default: m.MarketsTab }))
);
const MealPlannerTab = lazy(() =>
  import('./components/MealPlannerTab').then((m) => ({ default: m.MealPlannerTab }))
);
const PrayerTab = lazy(() =>
  import('./components/PrayerTab').then((m) => ({ default: m.PrayerTab }))
);
import { TurkishFlagLogo } from './components/TurkishFlagLogo';
import { useAppAutoUpdate } from './hooks/useAppAutoUpdate';
import { usePrayerNotifications } from './hooks/usePrayerNotifications';
import { useRadioPlayer } from './hooks/useRadioPlayer';
import {
  fetchApiJson,
  fetchBistDirect,
  fetchMarketsDirect,
  fetchOverviewDirect,
  fetchPrayerTimesDirect,
  fetchUsRegionalNewsDirect,
  readCachedOverviewSnapshot,
  readCachedUsNewsSnapshot,
  saveOverviewSnapshot,
  saveUsNewsSnapshot,
  shouldTryBackendApi,
  type BistSnapshotBundle,
} from './utils/api';
import { computePrayerCountdown } from './utils/formatters';
import type {
  AppTab,
  DishRecipe,
  MarketRates,
  NewsItem,
  PrayerTimesResponse,
  UsRegionalNewsItem,
} from './types';

const STORAGE_THEME_KEY = 'pusula_theme_v2';
type ThemeMode = 'light' | 'kraft' | 'dark';

interface GeoCoords {
  lat: number;
  lng: number;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    if (typeof window === 'undefined') return 'ders';
    const param = new URLSearchParams(window.location.search).get('tab');
    const valid: AppTab[] = ['ozet', 'piyasalar', 'vakitler', 'yemek', 'ders'];
    return param && valid.includes(param as AppTab) ? (param as AppTab) : 'ders';
  });
  const [geoCoords, setGeoCoords] = useState<GeoCoords | null>(null);
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    if (typeof document === 'undefined') return 'light';
    if (document.documentElement.classList.contains('dark')) return 'dark';
    if (document.documentElement.classList.contains('kraft')) return 'kraft';
    return 'light';
  });

  // Overview & region news state (hydrated lazily only when Özet tab is opened)
  const [allNews, setAllNews] = useState<NewsItem[]>([]);
  const [europeNews, setEuropeNews] = useState<NewsItem[]>([]);
  const [emlakNews, setEmlakNews] = useState<NewsItem[]>([]);
  const [countryNews, setCountryNews] = useState<NewsItem[]>([]);
  const [overviewAgencies, setOverviewAgencies] = useState<string[]>([]);
  const [overviewLoading, setOverviewLoading] = useState<boolean>(false);
  const [usNews, setUsNews] = useState<UsRegionalNewsItem[]>([]);
  const [usNewsLoading, setUsNewsLoading] = useState<boolean>(false);

  // Markets state
  const [markets, setMarkets] = useState<MarketRates | null>(null);
  const [marketsLoading, setMarketsLoading] = useState<boolean>(false);
  const [marketsError, setMarketsError] = useState<string | null>(null);

  // Prayer times state
  const [prayer, setPrayer] = useState<PrayerTimesResponse | null>(null);
  const [prayerLoading, setPrayerLoading] = useState<boolean>(false);
  const [prayerError, setPrayerError] = useState<string | null>(null);
  const [geolocating, setGeolocating] = useState<boolean>(false);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  // News detail sheet, commodity news sheet, recipe detail sheet, about modal & in-PWA source reader
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [selectedCommodity, setSelectedCommodity] = useState<CommodityTopicSelection | null>(null);
  const [selectedDish, setSelectedDish] = useState<DishRecipe | null>(null);
  const [readerNews, setReaderNews] = useState<NewsItem | null>(null);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  const [updateNotesOpen, setUpdateNotesOpen] = useState<boolean>(false);

  // Live second clock for countdown
  const [now, setNow] = useState<Date>(() => new Date());
  const [dersMounted, setDersMounted] = useState<boolean>(() => activeTab === 'ders');
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  const dersScrollYRef = useRef<number>(0);
  const geoCoordsRef = useRef(geoCoords);
  geoCoordsRef.current = geoCoords;

  const [tvOpen, setTvOpen] = useState<boolean>(false);

  const {
    station: radioStation,
    activeMeta: activeRadioMeta,
    status: radioStatus,
    notice: radioNotice,
    cycleRadio,
    stopRadio,
  } = useRadioPlayer();

  const handleToggleTv = useCallback(() => {
    setTvOpen((prev) => {
      const next = !prev;
      if (next && radioStation !== 'off') {
        stopRadio(true);
      }
      return next;
    });
  }, [radioStation, stopRadio]);

  const handleCloseTv = useCallback(() => {
    setTvOpen(false);
  }, []);

  const handleCycleRadio = useCallback(() => {
    if (tvOpen) {
      setTvOpen(false);
    }
    cycleRadio();
  }, [cycleRadio, tvOpen]);

  // Battery-optimized clock: 0 ticks in Dersler & background, 1s only on Vakitler tab, 60s on other online tabs
  useEffect(() => {
    if (activeTab === 'ders') {
      return;
    }

    let timer: number | null = null;
    const tickMs = activeTab === 'vakitler' ? 1000 : 60_000;

    const startClock = () => {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
      if (document.visibilityState !== 'visible') return;
      timer = window.setInterval(() => {
        setNow(new Date());
      }, tickMs);
    };

    const syncVisibilityClassAndClock = () => {
      const hidden = document.visibilityState !== 'visible';
      document.documentElement.classList.toggle('app-hidden', hidden);
      if (hidden) {
        if (timer !== null) {
          window.clearInterval(timer);
          timer = null;
        }
      } else {
        setNow(new Date());
        startClock();
      }
    };

    syncVisibilityClassAndClock();
    document.addEventListener('visibilitychange', syncVisibilityClassAndClock);
    return () => {
      if (timer !== null) window.clearInterval(timer);
      document.removeEventListener('visibilitychange', syncVisibilityClassAndClock);
    };
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'ders' || activeTab === 'ozet') {
      setShowScrollTop(false);
      return;
    }
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeTab]);

  // Lock screen zoom (pinch, Safari gesture, Ctrl/Cmd + wheel, Ctrl/Cmd + +/-/0)
  useEffect(() => {
    const preventMultiTouch = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };
    const preventGesture = (e: Event) => {
      e.preventDefault();
    };
    const preventWheelZoom = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };
    const preventKeyZoom = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '=' || e.key === '0')) {
        e.preventDefault();
      }
    };

    document.addEventListener('touchstart', preventMultiTouch, { passive: false });
    document.addEventListener('touchmove', preventMultiTouch, { passive: false });
    document.addEventListener('gesturestart', preventGesture, { passive: false } as AddEventListenerOptions);
    document.addEventListener('gesturechange', preventGesture, { passive: false } as AddEventListenerOptions);
    window.addEventListener('wheel', preventWheelZoom, { passive: false });
    window.addEventListener('keydown', preventKeyZoom);

    return () => {
      document.removeEventListener('touchstart', preventMultiTouch);
      document.removeEventListener('touchmove', preventMultiTouch);
      document.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('gesturechange', preventGesture);
      window.removeEventListener('wheel', preventWheelZoom);
      window.removeEventListener('keydown', preventKeyZoom);
    };
  }, []);

  const {
    settings: prayerNotifySettings,
    permission: prayerNotifyPermission,
    activeAlert: activePrayerAlert,
    toggleNotifications: togglePrayerNotifications,
    setLeadMinutes: setPrayerNotifyLeadMinutes,
    toggleSound: togglePrayerNotifySound,
    togglePrayerItem: togglePrayerNotifyItem,
    sendTestNotification: sendTestPrayerNotification,
    dismissAlert: dismissPrayerAlert,
  } = usePrayerNotifications({ prayer, now });

  // Lazy on-demand tracking refs (zero network or GPS on cold boot in Dersler mode)
  const loadedOverviewRef = useRef(false);
  const loadedUsRef = useRef(false);
  const loadedMarketsRef = useRef(false);
  const loadedPrayerRef = useRef(false);
  const checkedGeoRef = useRef(false);

  // Silently use GPS coordinates ONLY after user opens an online tab (never wakes GPS in Dersler mode)
  useEffect(() => {
    if (activeTab === 'ders' || checkedGeoRef.current) return;
    checkedGeoRef.current = true;
    if (typeof navigator === 'undefined' || !navigator.permissions || !navigator.geolocation) return;
    navigator.permissions
      .query({ name: 'geolocation' })
      .then((status) => {
        if (status.state === 'granted') {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              setGeoCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            },
            () => {},
            { timeout: 5000 }
          );
        }
      })
      .catch(() => {});
  }, [activeTab]);

  const cycleTheme = () => {
    setThemeMode((prev) => {
      const next: ThemeMode = prev === 'light' ? 'kraft' : prev === 'kraft' ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next === 'dark');
      document.documentElement.classList.toggle('kraft', next === 'kraft');
      try {
        localStorage.setItem(STORAGE_THEME_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const fetchOverview = useCallback(async (force = false) => {
    setOverviewLoading(true);
    try {
      let data: {
        allItems: NewsItem[];
        europeItems: NewsItem[];
        emlakItems: NewsItem[];
        countryHighlights: NewsItem[];
        agencies: string[];
        updatedAt?: string;
      } | null = null;
      if (shouldTryBackendApi()) {
        try {
          const apiData = await fetchApiJson<{
            allItems?: NewsItem[];
            europeItems?: NewsItem[];
            emlakItems?: NewsItem[];
            countryHighlights?: NewsItem[];
            agencies?: string[];
            updatedAt?: string;
          }>(force ? '/api/news/overview?refresh=1' : '/api/news/overview', 10000);
          const apiCount = (apiData.allItems?.length || 0) + (apiData.europeItems?.length || 0);
          if (apiCount > 0) {
            data = {
              allItems: apiData.allItems || apiData.europeItems || [],
              europeItems: apiData.europeItems || [],
              emlakItems: apiData.emlakItems || [],
              countryHighlights: apiData.countryHighlights || [],
              agencies: apiData.agencies || [],
              updatedAt: apiData.updatedAt || new Date().toISOString(),
            };
            saveOverviewSnapshot(data);
          }
        } catch {
          // fallback to direct CORS news feeds below
        }
      }

      if (!data) {
        data = await fetchOverviewDirect(force);
      }

      const mergedAll = data.allItems && data.allItems.length > 0 ? data.allItems : data.europeItems || [];
      if (mergedAll.length > 0) {
        setAllNews(mergedAll);
      }
      if (data.europeItems && data.europeItems.length > 0) {
        setEuropeNews(data.europeItems);
      }
      if (data.emlakItems && data.emlakItems.length > 0) {
        setEmlakNews(data.emlakItems);
      }
      if (data.countryHighlights && data.countryHighlights.length > 0) {
        setCountryNews(data.countryHighlights);
      }
      if (data.agencies && data.agencies.length > 0) {
        setOverviewAgencies(data.agencies);
      }
    } catch {
      // keep existing items if available
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  const fetchUsRegions = useCallback(async (force = false) => {
    setUsNewsLoading(true);
    try {
      let items: UsRegionalNewsItem[] = [];
      if (shouldTryBackendApi()) {
        try {
          const res = await fetchApiJson<{ items?: UsRegionalNewsItem[] }>(
            force ? '/api/news/us-regions?refresh=1' : '/api/news/us-regions',
            15000
          );
          if (Array.isArray(res.items) && res.items.length > 0) {
            items = res.items;
            saveUsNewsSnapshot(items);
          }
        } catch {
          // fallback to direct CORS US feeds below
        }
      }
      if (items.length === 0) {
        items = await fetchUsRegionalNewsDirect(force);
      }
      if (items.length > 0) {
        setUsNews(items);
      }
    } catch {
      // keep existing items if available
    } finally {
      setUsNewsLoading(false);
    }
  }, []);

  const fetchMarkets = useCallback(async (force = false) => {
    setMarketsLoading(true);
    setMarketsError(null);
    try {
      let data: MarketRates;
      try {
        data = await fetchApiJson<MarketRates>(
          force ? '/api/markets?refresh=1' : '/api/markets',
          10000
        );
      } catch {
        data = await fetchMarketsDirect(force);
      }
      if (!data.bist100 && (!data.bistStocks || data.bistStocks.length === 0)) {
        const bistFallback = await fetchBistDirect().catch(() => null);
        if (bistFallback && (bistFallback.bist100 || bistFallback.bistStocks.length > 0)) {
          data = {
            ...data,
            bist100: bistFallback.bist100,
            bistStocks: bistFallback.bistStocks,
          };
        }
      }
      setMarkets(data);
    } catch {
      setMarketsError('Altın ve döviz kurları şu anda alınamıyor.');
    } finally {
      setMarketsLoading(false);
    }
  }, []);

  const refreshBistSilent = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    try {
      let snapshot: BistSnapshotBundle;
      try {
        snapshot = await fetchApiJson<BistSnapshotBundle>('/api/markets/bist?refresh=1', 8000);
      } catch {
        snapshot = await fetchBistDirect();
      }
      if (!snapshot.bist100 && snapshot.bistStocks.length === 0) return;
      setMarkets((prev) =>
        prev
          ? {
              ...prev,
              bist100: snapshot.bist100 ?? prev.bist100,
              bistStocks: snapshot.bistStocks.length > 0 ? snapshot.bistStocks : prev.bistStocks,
              updatedAt: snapshot.updatedAt || new Date().toISOString(),
            }
          : prev
      );
    } catch {
      // keep existing BIST values silently
    }
  }, []);

  const fetchPrayer = useCallback(async (coords: GeoCoords | null) => {
    setPrayerLoading(true);
    setPrayerError(null);
    try {
      const qs = coords
        ? `lat=${encodeURIComponent(coords.lat)}&lng=${encodeURIComponent(coords.lng)}`
        : 'city=Bursa&country=Turkey';
      let data: PrayerTimesResponse;
      try {
        data = await fetchApiJson<PrayerTimesResponse>(`/api/prayer-times?${qs}`, 9000);
      } catch {
        data = await fetchPrayerTimesDirect(coords);
      }
      setPrayer(data);
    } catch {
      setPrayerError('Namaz vakitleri şu anda alınamadı.');
    } finally {
      setPrayerLoading(false);
    }
  }, []);

  const refreshNewsFeeds = useCallback(async () => {
    await Promise.allSettled([fetchOverview(true), fetchUsRegions(true)]);
  }, [fetchOverview, fetchUsRegions]);

  const {
    lastUpdatedAt,
    markUpdated,
    appUpdateReady,
    checkingAppUpdate,
    updateCheckStatus,
    applyAppUpdate,
    checkAndApplyAppUpdate,
  } = useAppAutoUpdate({
    activeTab,
    onRefreshNews: refreshNewsFeeds,
    onRefreshMarkets: () => fetchMarkets(true),
    onRefreshPrayer: () => fetchPrayer(geoCoordsRef.current),
  });

  // Strict on-demand data loading: zero HTTP calls while in Dersler mode
  useEffect(() => {
    if (activeTab === 'ders') {
      setDersMounted(true);
      return;
    }

    if (activeTab === 'ozet') {
      if (!loadedOverviewRef.current) {
        loadedOverviewRef.current = true;
        const cachedOverview = readCachedOverviewSnapshot();
        if (cachedOverview) {
          if (cachedOverview.allItems?.length) setAllNews(cachedOverview.allItems);
          if (cachedOverview.europeItems?.length) setEuropeNews(cachedOverview.europeItems);
          if (cachedOverview.emlakItems?.length) setEmlakNews(cachedOverview.emlakItems);
          if (cachedOverview.countryHighlights?.length) setCountryNews(cachedOverview.countryHighlights);
          if (cachedOverview.agencies?.length) setOverviewAgencies(cachedOverview.agencies);
        }
        void fetchOverview(true).then(markUpdated);
      }
      if (!loadedUsRef.current) {
        loadedUsRef.current = true;
        const cachedUs = readCachedUsNewsSnapshot();
        if (cachedUs.length > 0) setUsNews(cachedUs);
        void fetchUsRegions(false);
      }
    }

    if (!loadedMarketsRef.current) {
      loadedMarketsRef.current = true;
      void fetchMarkets(false);
    } else if (activeTab === 'piyasalar') {
      void refreshBistSilent();
    }

    if (!loadedPrayerRef.current) {
      loadedPrayerRef.current = true;
      void fetchPrayer(geoCoordsRef.current);
    }
  }, [activeTab, fetchOverview, fetchUsRegions, fetchMarkets, fetchPrayer, refreshBistSilent, markUpdated]);

  // Single gentle foreground recovery retry if Özet returned empty news
  useEffect(() => {
    if (activeTab !== 'ozet') return;
    if (allNews.length > 0 || overviewLoading) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    const retryTimer = window.setTimeout(() => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        void fetchOverview(true).then(markUpdated);
      }
    }, 10_000);
    return () => window.clearTimeout(retryTimer);
  }, [activeTab, allNews.length, overviewLoading, fetchOverview, markUpdated]);

  // Re-fetch prayer times whenever user GPS coordinates become available
  useEffect(() => {
    if (!geoCoords) return;
    loadedPrayerRef.current = true;
    void fetchPrayer(geoCoords);
  }, [geoCoords, fetchPrayer]);

  // Foreground-only BIST refresh strictly on Piyasalar tab every 2 minutes (0 background data/battery)
  useEffect(() => {
    if (activeTab !== 'piyasalar') return;
    let timer: number | null = null;

    const isSaveData = () => {
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      return Boolean(conn?.saveData);
    };

    const startBistTimer = () => {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
      if (document.visibilityState !== 'visible' || isSaveData()) return;
      timer = window.setInterval(() => {
        if (document.visibilityState === 'visible' && navigator.onLine && !isSaveData()) {
          void refreshBistSilent();
        }
      }, 120_000);
    };

    startBistTimer();

    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') {
        if (timer !== null) {
          window.clearInterval(timer);
          timer = null;
        }
      } else {
        startBistTimer();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      if (timer !== null) window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [activeTab, refreshBistSilent]);

  const handleNavigate = (tab: AppTab) => {
    if (activeTab === 'ders' && tab !== 'ders') {
      dersScrollYRef.current = window.scrollY;
    }
    setActiveTab(tab);
    if (tab === 'ders') {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: dersScrollYRef.current, behavior: 'auto' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleUseGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoMessage('Tarayıcınız konum özelliğini desteklemiyor.');
      return;
    }
    setGeolocating(true);
    setGeoMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeolocating(false);
      },
      () => {
        setGeolocating(false);
        setGeoMessage('Konum izni alınamadı. Varsayılan olarak Bursa vakitleri gösteriliyor.');
      },
      { timeout: 8000 }
    );
  };

  const handleOpenInReader = (item: NewsItem) => {
    setSelectedNews(null);
    setReaderNews(item);
  };

  const navItems: { id: AppTab; label: string; desktopLabel: string; icon: typeof LayoutGrid }[] = [
    { id: 'ozet', label: 'Özet', desktopLabel: 'Özet', icon: LayoutGrid },
    { id: 'piyasalar', label: 'Piyasa', desktopLabel: 'Piyasalar', icon: Coins },
    { id: 'yemek', label: 'Yemek', desktopLabel: 'Ne Yiyelim', icon: UtensilsCrossed },
    { id: 'ders', label: 'Ders', desktopLabel: 'Dersler', icon: GraduationCap },
  ];

  const isDersMode = activeTab === 'ders';
  const isOzetSingleScreen = activeTab === 'ozet';

  useEffect(() => {
    document.title = isDersMode
      ? 'Dersler · Okuma Modu'
      : 'Avrupa Pusula — Özet, Altın, Borsa, Vakitler, Dersler';
  }, [isDersMode]);

  const headerPrayerState = prayer
    ? computePrayerCountdown(prayer.timings, prayer.timezone, now)
    : null;

  return (
    <div
      className={
        isDersMode
          ? 'h-[100dvh] w-full max-w-full overflow-hidden flex flex-col bg-white text-slate-900 overscroll-none print:block print:min-h-0 print:h-auto print:overflow-visible print:bg-white print:text-slate-900'
          : isOzetSingleScreen
          ? 'h-[100dvh] w-full max-w-full overflow-hidden flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overscroll-none print:block print:min-h-0 print:h-auto print:overflow-visible print:bg-white print:text-slate-900'
          : 'min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 print:block print:min-h-0 print:h-auto print:overflow-visible print:bg-white print:text-slate-900'
      }
    >
      {!isDersMode && (
        <div className="print:hidden shrink-0 w-full max-w-full overflow-x-clip">
          <OfflineBanner />
          <Suspense fallback={<div className="h-9 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800" />}>
            <MarketsTickerBar
              markets={markets}
              loading={marketsLoading}
              onNavigateMarkets={() => handleNavigate('piyasalar')}
            />
          </Suspense>
        </div>
      )}
      {/* Top Bar: Mobile Compact Header + Desktop 3-Zone Top Bar (Hidden in Dersler Kindle Mode) */}
      {!isDersMode && (
      <header className="print:hidden shrink-0 sticky top-0 z-30 h-16 md:h-[72px] w-full max-w-full overflow-x-clip bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl w-full mx-auto h-full px-2.5 sm:px-4 md:px-6 flex items-center justify-between gap-1.5 sm:gap-2 md:gap-6 min-w-0">
          {/* Zone 1: Stacked Brand Wordmark with Adjacent Turkish Flag */}
          <button
            type="button"
            onClick={() => handleNavigate('ozet')}
            className="inline-flex items-center gap-1 sm:gap-2 md:gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-lg px-0.5 sm:px-1"
          >
            <img
              src={`${import.meta.env.BASE_URL}icon-192-v3.png`}
              alt="Avrupa Pusula İkonu"
              className="w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full object-contain shrink-0"
            />
            <span className="flex flex-col leading-[1.04] font-display font-bold tracking-tight text-slate-900 dark:text-slate-50">
              <span className="text-[13px] sm:text-[15px] md:text-[17px]">Avrupa</span>
              <span className="text-[13px] sm:text-[15px] md:text-[17px]">Pusula</span>
            </span>
            <TurkishFlagLogo className="ml-0.5 w-5 h-3.5 sm:w-6 sm:h-4 md:w-7 md:h-[18px]" />
          </button>

          {/* Zone 2: Desktop Single-Line Text Navigation */}
          <nav
            aria-label="Ana menü"
            className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-teal-700 dark:border-teal-400 text-slate-900 dark:text-slate-50 font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.desktopLabel}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Prayer Countdown, Theme Switcher, Radio Switcher & Compact PWA Update Button */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => handleNavigate('vakitler')}
              aria-current={activeTab === 'vakitler' ? 'page' : undefined}
              title={
                headerPrayerState && prayer
                  ? `${headerPrayerState.nextLabel} ezanına kalan vakit: ${headerPrayerState.countdownText} (${prayer.city} · ${headerPrayerState.nextTime}) — Namaz vakitlerini aç`
                  : 'Namaz vakitlerini aç'
              }
              aria-label={
                headerPrayerState && prayer
                  ? `${headerPrayerState.nextLabel} ezanına kalan süre ${headerPrayerState.countdownText.slice(0, 5)}. Namaz vakitleri sekmesini aç`
                  : 'Namaz vakitleri sekmesini aç'
              }
              className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-1.5 sm:px-2.5 rounded-xl border transition-colors shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                activeTab === 'vakitler'
                  ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/70 ring-1 ring-teal-600/20 dark:ring-teal-400/25'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80'
              }`}
            >
              {headerPrayerState ? (
                <>
                  <span
                    className={`text-[11px] sm:text-xs font-bold leading-none ${
                      activeTab === 'vakitler'
                        ? 'text-teal-900 dark:text-teal-200'
                        : 'text-slate-900 dark:text-slate-50'
                    }`}
                  >
                    {headerPrayerState.nextLabel}
                  </span>
                  <span className="font-mono tabular-nums text-[11px] sm:text-xs font-bold leading-none text-teal-700 dark:text-teal-400">
                    {headerPrayerState.countdownText.slice(0, 5)}
                  </span>
                </>
              ) : (
                <span className="font-mono tabular-nums text-[11px] font-bold leading-none text-slate-400 dark:text-slate-500">
                  --:--
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              title={
                themeMode === 'light'
                  ? 'Beyaz Tema · Kraft temaya geç'
                  : themeMode === 'kraft'
                  ? 'Kraft Tema · Koyu temaya geç'
                  : 'Koyu Tema · Beyaz temaya geç'
              }
              aria-label={
                themeMode === 'light'
                  ? 'Tema: Beyaz. Kraft temaya geç'
                  : themeMode === 'kraft'
                  ? 'Tema: Kraft. Koyu temaya geç'
                  : 'Tema: Koyu. Beyaz temaya geç'
              }
              className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border transition-colors shrink-0 ${
                themeMode === 'kraft'
                  ? 'border-amber-700/35 bg-amber-100/75 text-amber-900 hover:bg-amber-200/70'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80'
              }`}
            >
              {themeMode === 'light' ? (
                <Sun className="w-4 h-4 shrink-0" />
              ) : themeMode === 'kraft' ? (
                <ScrollText className="w-4 h-4 shrink-0" />
              ) : (
                <Moon className="w-4 h-4 shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={handleCycleRadio}
              title={
                radioStation === 'off'
                  ? "Radyo Aç · 1. basış: Power FM, 2. basış: TRT Haber, 3. basış: Radyo 45'lik"
                  : radioStation === 'powerfm'
                  ? 'Power FM yayında · TRT Haber Radyo için basın'
                  : radioStation === 'trthaber'
                  ? "TRT Haber Radyo yayında · Radyo 45'lik için basın"
                  : "Radyo 45'lik yayında · Kapatmak için basın"
              }
              aria-label={
                radioStation === 'off'
                  ? 'Radyo kapalı. Power FM yayınını açmak için basın'
                  : radioStation === 'powerfm'
                  ? 'Power FM yayında. TRT Haber Radyo yayınına geçmek için basın'
                  : radioStation === 'trthaber'
                  ? "TRT Haber Radyo yayında. Radyo 45'lik yayınına geçmek için basın"
                  : "Radyo 45'lik yayında. Radyoyu kapatmak için basın"
              }
              aria-pressed={radioStation !== 'off'}
              className={`inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 rounded-xl border transition-colors shrink-0 whitespace-nowrap ${
                radioStation === 'powerfm'
                  ? 'w-8 sm:w-auto sm:px-2.5 border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60'
                  : radioStation === 'trthaber'
                  ? 'w-8 sm:w-auto sm:px-2.5 border-teal-300 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60'
                  : radioStation === 'radyo45'
                  ? 'w-8 sm:w-auto sm:px-2.5 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60'
                  : 'w-8 sm:w-9 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80'
              }`}
            >
              <Radio
                className={`w-4 h-4 shrink-0 ${radioStatus === 'loading' ? 'animate-pulse' : ''}`}
              />
              {activeRadioMeta && (
                <span className="hidden sm:inline text-xs font-semibold leading-none whitespace-nowrap">
                  {activeRadioMeta.shortName}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleTv}
              title={
                tvOpen
                  ? 'TRT Haber TV yayında · Kapatmak için basın'
                  : 'TRT Haber Canlı TV yayını aç'
              }
              aria-label={
                tvOpen
                  ? 'TRT Haber TV açık. Kapatmak için basın'
                  : 'TRT Haber canlı TV yayınını aç'
              }
              aria-pressed={tvOpen}
              className={`inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 rounded-xl border transition-colors shrink-0 whitespace-nowrap ${
                tvOpen
                  ? 'w-8 sm:w-auto sm:px-2.5 border-rose-500 dark:border-rose-600 bg-rose-600 text-white hover:bg-rose-700'
                  : 'w-8 sm:w-9 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80'
              }`}
            >
              <Tv className={`w-4 h-4 shrink-0 ${tvOpen ? 'animate-pulse' : ''}`} />
              {tvOpen && (
                <span className="hidden sm:inline text-xs font-semibold leading-none whitespace-nowrap">
                  TRT TV
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setUpdateNotesOpen(true)}
              disabled={checkingAppUpdate}
              title={
                appUpdateReady
                  ? 'Yeni uygulama sürümü hazır — sürüm notlarını görmek için dokunun'
                  : 'Sürüm notlarını görüntüle ve güncelle'
              }
              aria-label={
                checkingAppUpdate
                  ? 'Güncelleme kontrol ediliyor'
                  : updateCheckStatus === 'up-to-date'
                  ? 'Uygulama güncel'
                  : 'PWA uygulamasını güncelle'
              }
              className={`relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border transition-colors shrink-0 ${
                appUpdateReady
                  ? 'border-amber-500 bg-amber-500 hover:bg-amber-600 dark:border-amber-400 dark:bg-amber-500 dark:hover:bg-amber-400 text-slate-950 animate-update-blink'
                  : updateCheckStatus === 'up-to-date'
                  ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80'
              }`}
            >
              {updateCheckStatus === 'up-to-date' ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <RefreshCw
                  className={`w-4 h-4 shrink-0 ${checkingAppUpdate ? 'animate-spin' : ''}`}
                />
              )}
            </button>
          </div>
        </div>
      </header>
      )}

      {/* In-PWA TRT Haber Live TV Player */}
      {!isDersMode && tvOpen && (
        <Suspense fallback={null}>
          <LiveTvPlayer onClose={handleCloseTv} />
        </Suspense>
      )}

      {/* Main Content Container */}
      <main
        className={
          isDersMode
            ? 'flex-1 min-h-0 w-full h-full p-0 m-0 overflow-hidden print:block print:flex-none print:h-auto print:overflow-visible print:p-0 print:m-0 print:max-w-none print:w-full'
            : isOzetSingleScreen
            ? 'flex-1 min-h-0 w-full max-w-6xl mx-auto px-2.5 sm:px-4 md:px-6 pt-2 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:py-3 min-w-0 overflow-hidden flex flex-col print:block print:flex-none print:h-auto print:overflow-visible print:p-0 print:m-0 print:max-w-none print:w-full'
            : 'flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-5 pb-8 md:py-8 min-w-0 overflow-x-clip print:block print:flex-none print:p-0 print:m-0 print:max-w-none print:w-full'
        }
      >

        {!isDersMode && geoMessage && (
          <div className="print:hidden mb-4 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
            <span>{geoMessage}</span>
            <button
              type="button"
              onClick={() => setGeoMessage(null)}
              className="font-semibold underline shrink-0"
            >
              Kapat
            </button>
          </div>
        )}

        {!isDersMode && (
          <div className="print:hidden">
            <PrayerAlertBanner
              alert={activePrayerAlert}
              onDismiss={dismissPrayerAlert}
              onOpenPrayerTab={() => {
                dismissPrayerAlert();
                handleNavigate('vakitler');
              }}
            />
          </div>
        )}

        {dersMounted && (
          <div
            className={activeTab === 'ders' ? 'h-full w-full overflow-hidden print:h-auto print:overflow-visible' : 'hidden'}
            aria-hidden={activeTab !== 'ders'}
          >
            <DersTab isActive={activeTab === 'ders'} onExitDers={() => handleNavigate('ozet')} />
          </div>
        )}

        {activeTab !== 'ders' && (
          <Suspense
            fallback={
              <div className="py-12 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
                Bölüm yükleniyor...
              </div>
            }
          >
            {activeTab === 'ozet' && (
              <OverviewTab
                allNews={allNews}
                europeNews={europeNews}
                emlakNews={emlakNews}
                countryNews={countryNews}
                agencies={overviewAgencies}
                newsLoading={overviewLoading}
                usNews={usNews}
                usNewsLoading={usNewsLoading}
                onRefreshNews={() => {
                  void refreshNewsFeeds().then(markUpdated);
                }}
                onRefreshUsNews={() => {
                  void fetchUsRegions(true);
                }}
                bursaData={null}
                bursaLoading={false}
                markets={markets}
                marketsLoading={marketsLoading}
                prayer={prayer}
                prayerLoading={prayerLoading}
                prayerNotifyEnabled={prayerNotifySettings.enabled}
                onTogglePrayerNotifications={() => {
                  void togglePrayerNotifications();
                }}
                now={now}
                lastUpdatedAt={lastUpdatedAt}
                onNavigate={handleNavigate}
                onSelectNews={setSelectedNews}
                onOpenReader={handleOpenInReader}
                onSelectDish={setSelectedDish}
                onSelectCommodity={setSelectedCommodity}
              />
            )}

            {activeTab === 'piyasalar' && (
              <MarketsTab
                markets={markets}
                loading={marketsLoading}
                error={marketsError}
                onRefresh={async () => {
                  await fetchMarkets(true);
                  markUpdated();
                }}
                onSelectCommodity={setSelectedCommodity}
              />
            )}

            {activeTab === 'vakitler' && (
              <PrayerTab
                prayer={prayer}
                loading={prayerLoading}
                error={prayerError}
                now={now}
                geoCoords={geoCoords}
                geolocating={geolocating}
                onUseGeolocation={handleUseGeolocation}
                onRetry={() => fetchPrayer(geoCoords)}
                notifySettings={prayerNotifySettings}
                notifyPermission={prayerNotifyPermission}
                onToggleNotifications={() => {
                  void togglePrayerNotifications();
                }}
                onChangeLeadMinutes={setPrayerNotifyLeadMinutes}
                onToggleSound={togglePrayerNotifySound}
                onTogglePrayerItem={togglePrayerNotifyItem}
                onSendTestNotification={(key, time) => {
                  void sendTestPrayerNotification(key, time);
                }}
              />
            )}

            {activeTab === 'yemek' && <MealPlannerTab />}
          </Suspense>
        )}
      </main>

      {/* Footer: Hakkımızda & İzgören Harita Copyright (Hidden in Dersler & Single-Screen Özet Mode) */}
      {!isDersMode && !isOzetSingleScreen && (
      <footer className="print:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pb-24 md:pb-6">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  Hakkımızda
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-[11px] font-mono font-semibold text-teal-700 dark:text-teal-300">
                  v{APP_VERSION}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Avrupa Pusula, İzgören Harita tarafından geliştirilmiştir.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setAboutOpen(true)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Hakkımızda Detayı
              </button>
              <div className="hidden md:block">
                <PWAInstallButton />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <p className="font-medium text-slate-600 dark:text-slate-300">
              © {new Date().getFullYear()} İzgören Harita · Sürüm v{APP_VERSION} · Tüm hakları İzgören Harita&apos;ya aittir.
            </p>
          </div>
        </div>
      </footer>
      )}

      {/* Mobile Fixed Bottom Tab Bar (Hidden in Dersler Kindle Mode) */}
      {!isDersMode && (
      <nav
        aria-label="Mobil alt menü"
        className="print:hidden md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-4 items-center h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  isActive
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-[21px] h-[21px]" strokeWidth={isActive ? 2.25 : 1.75} />
                <span className="text-[11px] font-medium tracking-tight leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      )}

      {/* Sheet, About & In-App Fullscreen Source Reader (mounted strictly on demand) */}
      <div className="print:hidden">
        <Suspense fallback={null}>
          {selectedNews && (
            <NewsDetailSheet
              item={selectedNews}
              onClose={() => setSelectedNews(null)}
              onOpenReader={handleOpenInReader}
            />
          )}
          {selectedCommodity && (
            <CommodityNewsSheet
              commodity={selectedCommodity}
              allNews={allNews}
              onClose={() => setSelectedCommodity(null)}
              onSelectNews={(item) => {
                setSelectedCommodity(null);
                setSelectedNews(item);
              }}
            />
          )}
          {readerNews && (
            <NewsReaderModal
              item={readerNews}
              onClose={() => setReaderNews(null)}
            />
          )}
          {selectedDish && (
            <RecipeDetailSheet
              dish={selectedDish}
              onClose={() => setSelectedDish(null)}
            />
          )}
        </Suspense>
        {aboutOpen && (
          <AboutSheet
            open={aboutOpen}
            onClose={() => setAboutOpen(false)}
          />
        )}

        {updateNotesOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/55"
            role="dialog"
            aria-modal="true"
            aria-labelledby="update-notes-title"
            onClick={() => setUpdateNotesOpen(false)}
          >
            <div
              className="w-full md:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-2xl border-t md:border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="md:hidden pt-3 pb-1 flex justify-center">
                <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>

              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 min-w-0">
                  <RefreshCw className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                  <h2
                    id="update-notes-title"
                    className="font-display text-base font-bold text-slate-900 dark:text-slate-50 truncate"
                  >
                    Sürüm Notları
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-[11px] font-mono font-semibold text-teal-700 dark:text-teal-300 shrink-0">
                    v{APP_VERSION}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setUpdateNotesOpen(false)}
                  aria-label="Kapat"
                  className="min-h-[40px] min-w-[40px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                <ul className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-1.5 list-disc pl-7 font-semibold text-slate-800 dark:text-slate-100">
                  {RELEASE_NOTES.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>

              <div className="p-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5 pb-safe">
                <button
                  type="button"
                  onClick={() => setUpdateNotesOpen(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors"
                >
                  Kapat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUpdateNotesOpen(false);
                    if (appUpdateReady) {
                      void applyAppUpdate();
                    } else {
                      void checkAndApplyAppUpdate();
                    }
                  }}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold transition-colors"
                >
                  Devam Et
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Radio Station Switch Toast */}
      {radioNotice && (
        <div
          role="status"
          aria-live="polite"
          className="print:hidden fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap"
        >
          <Radio
            className={`w-3.5 h-3.5 shrink-0 ${
              radioStation === 'powerfm'
                ? 'text-rose-600 dark:text-rose-400'
                : radioStation === 'trthaber'
                ? 'text-teal-700 dark:text-teal-400'
                : radioStation === 'radyo45'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          />
          <span>{radioNotice}</span>
        </div>
      )}

      {/* Floating Back-to-Top Arrow Button (Hidden in Dersler Fixed Kindle Mode) */}
      {!isDersMode && showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Yukarı çık"
          title="Sayfa başına git"
          className="print:hidden fixed right-4 bottom-28 md:bottom-14 md:right-7 z-40 h-24 w-14 rounded-2xl bg-orange-500/20 hover:bg-orange-500/35 dark:bg-orange-500/25 dark:hover:bg-orange-500/40 border-2 border-orange-500/70 text-orange-600 dark:text-orange-400 animate-orange-blink inline-flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95"
        >
          <TallArrowUp className="w-7 h-14 shrink-0" strokeWidth={2.75} />
          <span className="text-[11px] font-bold tracking-tight leading-none">Yukarı</span>
        </button>
      )}
    </div>
  );
}
