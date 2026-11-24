import { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, Coins, LayoutGrid, Moon, Newspaper, Sun } from 'lucide-react';
import { CityPickerSheet } from './components/CityPickerSheet';
import { MarketsTab } from './components/MarketsTab';
import { NewsDetailSheet } from './components/NewsDetailSheet';
import { NewsTab } from './components/NewsTab';
import { OfflineBanner } from './components/OfflineBanner';
import { OverviewTab } from './components/OverviewTab';
import { PrayerTab } from './components/PrayerTab';
import { PWAInstallButton } from './components/PWAInstallButton';
import { PRAYER_CITIES } from './data/locations';
import type {
  AppTab,
  CityOption,
  MarketRates,
  NewsItem,
  PrayerTimesResponse,
} from './types';

const STORAGE_CITY_KEY = 'pusula_city_v1';
const STORAGE_THEME_KEY = 'pusula_theme';

function loadSavedCity(): CityOption {
  try {
    const raw = localStorage.getItem(STORAGE_CITY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CityOption;
      if (parsed && parsed.label && (parsed.apiCity || (parsed.lat !== undefined && parsed.lng !== undefined))) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return PRAYER_CITIES[0];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('ozet');
  const [activeRegion, setActiveRegion] = useState<string>('avrupa');
  const [selectedCity, setSelectedCity] = useState<CityOption>(loadSavedCity);
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  // Overview & region news state
  const [europeNews, setEuropeNews] = useState<NewsItem[]>([]);
  const [countryNews, setCountryNews] = useState<NewsItem[]>([]);
  const [overviewLoading, setOverviewLoading] = useState<boolean>(true);

  const [regionNewsMap, setRegionNewsMap] = useState<Record<string, NewsItem[]>>({});
  const [regionLoading, setRegionLoading] = useState<boolean>(false);
  const [regionError, setRegionError] = useState<string | null>(null);

  // Markets state
  const [markets, setMarkets] = useState<MarketRates | null>(null);
  const [marketsLoading, setMarketsLoading] = useState<boolean>(true);
  const [marketsError, setMarketsError] = useState<string | null>(null);

  // Prayer times state
  const [prayer, setPrayer] = useState<PrayerTimesResponse | null>(null);
  const [prayerLoading, setPrayerLoading] = useState<boolean>(true);
  const [prayerError, setPrayerError] = useState<string | null>(null);
  const [geolocating, setGeolocating] = useState<boolean>(false);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  // Modals / Sheets
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [cityPickerOpen, setCityPickerOpen] = useState<boolean>(false);

  // Live second clock for countdown
  const [now, setNow] = useState<Date>(() => new Date());
  const regionMapRef = useRef(regionNewsMap);
  regionMapRef.current = regionNewsMap;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem(STORAGE_THEME_KEY, next ? 'dark' : 'light');
      } catch {
        // ignore
      }
      return next;
    });
  };

  const fetchOverview = useCallback(async () => {
    setOverviewLoading(true);
    try {
      const res = await fetch('/api/news/overview');
      if (!res.ok) throw new Error('Haber özeti alınamadı');
      const data = (await res.json()) as {
        europeItems: NewsItem[];
        countryHighlights: NewsItem[];
      };
      setEuropeNews(data.europeItems || []);
      setCountryNews(data.countryHighlights || []);
    } catch {
      // keep existing items if available
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  const fetchRegionNews = useCallback(async (region: string, force = false) => {
    if (!force && regionMapRef.current[region]?.length) {
      setRegionError(null);
      return;
    }
    setRegionLoading(true);
    setRegionError(null);
    try {
      const res = await fetch(`/api/news?region=${encodeURIComponent(region)}`);
      if (!res.ok) throw new Error('Haber akışı yüklenemedi.');
      const data = (await res.json()) as { items: NewsItem[] };
      setRegionNewsMap((prev) => ({ ...prev, [region]: data.items || [] }));
    } catch {
      setRegionError('Bu bölge için haber özetleri şu anda alınamıyor.');
    } finally {
      setRegionLoading(false);
    }
  }, []);

  const fetchMarkets = useCallback(async () => {
    setMarketsLoading(true);
    setMarketsError(null);
    try {
      const res = await fetch('/api/markets');
      if (!res.ok) throw new Error('Piyasa verisi alınamadı.');
      const data = (await res.json()) as MarketRates;
      setMarkets(data);
    } catch {
      setMarketsError('Altın ve döviz kurları şu anda alınamıyor.');
    } finally {
      setMarketsLoading(false);
    }
  }, []);

  const fetchPrayer = useCallback(async (city: CityOption) => {
    setPrayerLoading(true);
    setPrayerError(null);
    try {
      const qs =
        city.lat !== undefined && city.lng !== undefined
          ? `lat=${encodeURIComponent(city.lat)}&lng=${encodeURIComponent(city.lng)}`
          : `city=${encodeURIComponent(city.apiCity)}&country=${encodeURIComponent(city.apiCountry)}`;
      const res = await fetch(`/api/prayer-times?${qs}`);
      if (!res.ok) throw new Error('Namaz vakitleri alınamadı.');
      const data = (await res.json()) as PrayerTimesResponse;
      setPrayer(data);
    } catch {
      setPrayerError('Seçilen şehir için namaz vakitleri alınamadı.');
    } finally {
      setPrayerLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
    fetchMarkets();
  }, [fetchOverview, fetchMarkets]);

  useEffect(() => {
    fetchPrayer(selectedCity);
    try {
      localStorage.setItem(STORAGE_CITY_KEY, JSON.stringify(selectedCity));
    } catch {
      // ignore
    }
  }, [selectedCity, fetchPrayer]);

  useEffect(() => {
    if (activeTab === 'haberler') {
      fetchRegionNews(activeRegion);
    }
  }, [activeTab, activeRegion, fetchRegionNews]);

  const handleNavigate = (tab: AppTab, region?: string) => {
    if (region) {
      setActiveRegion(region);
      fetchRegionNews(region);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
        const geoCity: CityOption = {
          id: 'geo',
          label: 'Mevcut Konum',
          apiCity: '',
          apiCountry: '',
          countryTr: 'GPS Konumu',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setSelectedCity(geoCity);
        setGeolocating(false);
        setCityPickerOpen(false);
      },
      () => {
        setGeolocating(false);
        setGeoMessage('Konum izni alınamadı. Lütfen listeden bir şehir seçin.');
      },
      { timeout: 8000 }
    );
  };

  const handleRefreshAll = () => {
    fetchOverview();
    fetchMarkets();
    fetchPrayer(selectedCity);
    if (activeTab === 'haberler') {
      fetchRegionNews(activeRegion, true);
    }
  };

  const navItems: { id: AppTab; label: string; desktopLabel: string; icon: typeof LayoutGrid }[] = [
    { id: 'ozet', label: 'Özet', desktopLabel: 'Özet', icon: LayoutGrid },
    { id: 'haberler', label: 'Haberler', desktopLabel: 'Avrupa & Ülkeler', icon: Newspaper },
    { id: 'piyasalar', label: 'Piyasalar', desktopLabel: 'Altın, BIST & Kripto', icon: Coins },
    { id: 'vakitler', label: 'Vakitler', desktopLabel: 'Namaz Vakitleri', icon: Clock },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <OfflineBanner />
      {/* Top Bar: Mobile Compact Header + Desktop 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('ozet')}
            className="font-display text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-lg px-1"
          >
            Avrupa Pusula
          </button>

          {/* Zone 2: Desktop Single-Line Text Navigation */}
          <nav
            aria-label="Ana menü"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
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

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setCityPickerOpen(true)}
              className="hidden md:inline-flex min-h-[40px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Şehir: {selectedCity.label}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}
              className="md:hidden min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-5 pb-24 md:py-8">
        {geoMessage && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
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

        {activeTab === 'ozet' && (
          <OverviewTab
            europeNews={europeNews}
            countryNews={countryNews}
            newsLoading={overviewLoading}
            markets={markets}
            marketsLoading={marketsLoading}
            prayer={prayer}
            prayerLoading={prayerLoading}
            selectedCity={selectedCity}
            now={now}
            onNavigate={handleNavigate}
            onSelectNews={setSelectedNews}
            onOpenCityPicker={() => setCityPickerOpen(true)}
            onRefreshAll={handleRefreshAll}
          />
        )}

        {activeTab === 'haberler' && (
          <NewsTab
            activeRegion={activeRegion}
            items={regionNewsMap[activeRegion] || []}
            loading={regionLoading}
            error={regionError}
            onChangeRegion={(r) => {
              setActiveRegion(r);
              fetchRegionNews(r);
            }}
            onRefresh={() => fetchRegionNews(activeRegion, true)}
            onSelectNews={setSelectedNews}
          />
        )}

        {activeTab === 'piyasalar' && (
          <MarketsTab
            markets={markets}
            loading={marketsLoading}
            error={marketsError}
            onRefresh={fetchMarkets}
          />
        )}

        {activeTab === 'vakitler' && (
          <PrayerTab
            prayer={prayer}
            loading={prayerLoading}
            error={prayerError}
            selectedCity={selectedCity}
            now={now}
            geolocating={geolocating}
            onOpenCityPicker={() => setCityPickerOpen(true)}
            onUseGeolocation={handleUseGeolocation}
            onRetry={() => fetchPrayer(selectedCity)}
          />
        )}
      </main>

      {/* Clean Footer with Theme Switch & PWA Install for Desktop */}
      <footer className="hidden md:block border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            Avrupa Pusula · Haber özetleri, altın, BIST, kripto, döviz ve Diyanet namaz vakitleri
          </p>
          <div className="flex items-center gap-3">
            <PWAInstallButton />
            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDark ? 'Açık Tema' : 'Koyu Tema'}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Mobil alt menü"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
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

      {/* Sheets */}
      <NewsDetailSheet item={selectedNews} onClose={() => setSelectedNews(null)} />
      <CityPickerSheet
        open={cityPickerOpen}
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
        onUseGeolocation={handleUseGeolocation}
        geolocating={geolocating}
        onClose={() => setCityPickerOpen(false)}
      />
    </div>
  );
}
