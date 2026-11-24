import { LocateFixed, MapPin, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import type { CityOption, PrayerTimesResponse } from '../types';
import { computePrayerCountdown } from '../utils/formatters';

interface PrayerTabProps {
  prayer: PrayerTimesResponse | null;
  loading: boolean;
  error: string | null;
  selectedCity: CityOption;
  now: Date;
  geolocating: boolean;
  onOpenCityPicker: () => void;
  onUseGeolocation: () => void;
  onRetry: () => void;
}

export function PrayerTab({
  prayer,
  loading,
  error,
  selectedCity,
  now,
  geolocating,
  onOpenCityPicker,
  onUseGeolocation,
  onRetry,
}: PrayerTabProps) {
  const state = prayer ? computePrayerCountdown(prayer.timings, prayer.timezone, now) : null;

  const getPrayerIcon = (key: string) => {
    switch (key) {
      case 'Imsak':
      case 'Isha':
        return Moon;
      case 'Sunrise':
        return Sunrise;
      case 'Maghrib':
        return Sunset;
      default:
        return Sun;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & City Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Diyanet Hesaplama Yöntemi
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-0.5">
            Namaz Vakitleri
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCityPicker}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <MapPin className="w-4 h-4" />
            <span>{selectedCity.label}</span>
          </button>

          <button
            type="button"
            onClick={onUseGeolocation}
            disabled={geolocating}
            aria-label="Konumumu kullan"
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <LocateFixed className="w-4 h-4" />
            <span className="hidden sm:inline">{geolocating ? 'Konum...' : 'Konumum'}</span>
          </button>
        </div>
      </div>

      {loading && !prayer ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
          <div className="lg:col-span-5 h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="lg:col-span-7 h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      ) : error && !prayer ? (
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors"
          >
            Tekrar Dene
          </button>
        </div>
      ) : prayer && state ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 5 cols: Countdown Hero Card */}
          <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                  {prayer.city}
                  {prayer.country ? ` · ${selectedCity.countryTr}` : ''}
                </p>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mt-1">
                  {state.miladiDateTr}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {prayer.hijriDate}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Yerel Saat</span>
                <span className="font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {state.cityClock}
                </span>
              </div>
            </div>

            {/* SVG Radial Countdown */}
            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="7"
                    className="text-slate-100 dark:text-slate-800"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 52}
                    strokeDashoffset={2 * Math.PI * 52 * (1 - state.progressPercent / 100)}
                    className="text-teal-600 dark:text-teal-400 transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {state.nextLabel} Vaktine
                  </span>
                  <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1">
                    {state.countdownText}
                  </span>
                  <span className="font-mono tabular-nums text-xs font-semibold text-teal-700 dark:text-teal-400 mt-1">
                    Saat {state.nextTime}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{prayer.methodName}</span>
              <span className="font-mono">{prayer.timezone}</span>
            </div>
          </section>

          {/* Right 7 cols: All 6 Prayer Times */}
          <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                Günlük Vakit Çizelgesi
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {selectedCity.label}
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {state.schedule.map((item) => {
                const isNext = item.key === state.nextKey;
                const Icon = getPrayerIcon(item.key);
                return (
                  <div
                    key={item.key}
                    className={`px-5 py-4 flex items-center justify-between gap-4 transition-colors ${
                      isNext ? 'bg-teal-50/75 dark:bg-teal-950/40' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isNext
                            ? 'bg-teal-700 text-white dark:bg-teal-600'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                          {item.label}
                        </div>
                        {isNext && (
                          <div className="text-xs font-medium text-teal-700 dark:text-teal-400">
                            Sıradaki Vakit
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      className={`font-mono tabular-nums text-xl font-bold ${
                        isNext
                          ? 'text-teal-800 dark:text-teal-300'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {item.time}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
