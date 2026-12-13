import { useState } from 'react';
import { Bell, BellOff, BellRing, Camera, Compass, LocateFixed, Moon, Sun, Sunrise, Sunset, Volume2, VolumeX } from './Icons';
import type { BrowserNotificationPermission } from '../hooks/usePrayerNotifications';
import type {
  PrayerNotificationLeadMinutes,
  PrayerNotificationSettings,
  PrayerTimesResponse,
  PrayerTimings,
} from '../types';
import { computePrayerCountdown } from '../utils/formatters';
import { QiblaCompassCard } from './QiblaCompassCard';
import { requestCompassSensorPermission } from './QiblaArModal';

interface PrayerTabProps {
  prayer: PrayerTimesResponse | null;
  loading: boolean;
  error: string | null;
  now: Date;
  geoCoords: { lat: number; lng: number } | null;
  geolocating: boolean;
  onUseGeolocation: () => void;
  onRetry: () => void;
  notifySettings: PrayerNotificationSettings;
  notifyPermission: BrowserNotificationPermission;
  onToggleNotifications: () => void;
  onChangeLeadMinutes: (minutes: PrayerNotificationLeadMinutes) => void;
  onToggleSound: () => void;
  onTogglePrayerItem: (key: keyof PrayerTimings) => void;
  onSendTestNotification: (nextKey?: keyof PrayerTimings, nextTime?: string) => void;
}

const LEAD_OPTIONS: { value: PrayerNotificationLeadMinutes; label: string }[] = [
  { value: 0, label: 'Tam Vaktinde' },
  { value: 5, label: '5 dk önce' },
  { value: 10, label: '10 dk önce' },
  { value: 15, label: '15 dk önce' },
];

export function PrayerTab({
  prayer,
  loading,
  error,
  now,
  geoCoords,
  geolocating,
  onUseGeolocation,
  onRetry,
  notifySettings,
  notifyPermission,
  onToggleNotifications,
  onChangeLeadMinutes,
  onToggleSound,
  onTogglePrayerItem,
  onSendTestNotification,
}: PrayerTabProps) {
  const [arQiblaOpen, setArQiblaOpen] = useState(false);
  const state = prayer ? computePrayerCountdown(prayer.timings, prayer.timezone, now) : null;

  const handleOpenArQibla = async () => {
    await requestCompassSensorPermission();
    setArQiblaOpen(true);
  };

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

  const activePrayerCount = Object.values(notifySettings.prayers).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Diyanet Hesaplama Yöntemi
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-0.5">
            Namaz Vakitleri
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={onToggleNotifications}
            aria-pressed={notifySettings.enabled}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              notifySettings.enabled
                ? 'bg-teal-700 hover:bg-teal-800 text-white'
                : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {notifySettings.enabled ? (
              <BellRing className="w-4 h-4 shrink-0" />
            ) : (
              <Bell className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
            )}
            <span>
              {notifySettings.enabled ? 'Ezan Bildirimleri Açık' : 'Ezan Bildirimlerini Aç'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              document.getElementById('kible-pusulasi')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
            <span>Kıble Pusulası</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void handleOpenArQibla();
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-teal-700/30 dark:border-teal-500/40 bg-teal-50/80 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200 hover:bg-teal-100/80 dark:hover:bg-teal-900/60 text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Camera className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
            <span>AR Kıble</span>
          </button>

          <button
            type="button"
            onClick={onUseGeolocation}
            disabled={geolocating}
            aria-label="Konumumu kullan"
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <LocateFixed className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <span>{geolocating ? 'Konum alınıyor...' : 'Konumuma Göre Güncelle'}</span>
          </button>
        </div>
      </div>

      {loading && !prayer ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
          <div className="lg:col-span-5 h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="lg:col-span-7 h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      ) : error && !prayer ? (
        <div className="space-y-6">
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
          <QiblaCompassCard
            geoCoords={geoCoords}
            geolocating={geolocating}
            onUseGeolocation={onUseGeolocation}
            arOpen={arQiblaOpen}
            onOpenAr={() => setArQiblaOpen(true)}
            onCloseAr={() => setArQiblaOpen(false)}
          />
        </div>
      ) : prayer && state ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 5 cols: Countdown Hero Card + Notification Settings Card */}
          <div className="lg:col-span-5 space-y-6">
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                    {prayer.city}
                    {prayer.country ? ` · ${prayer.country}` : ''}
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

            {/* Ezan Bildirim Ayarları Kartı */}
            <section
              aria-label="Ezan Vakti Bildirim Ayarları"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                    Ezan Vakti Bildirimleri
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {notifySettings.enabled
                      ? `${activePrayerCount} vakit için aktif · ${
                          notifySettings.leadMinutes === 0
                            ? 'Tam vaktinde uyarır'
                            : `${notifySettings.leadMinutes} dk önce uyarır`
                        }`
                      : 'Seçtiğiniz ezan vakitleri geldiğinde sesli ve görsel uyarı alın.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onToggleNotifications}
                  aria-pressed={notifySettings.enabled}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    notifySettings.enabled
                      ? 'bg-teal-700 hover:bg-teal-800 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {notifySettings.enabled ? 'Açık' : 'Kapalı'}
                </button>
              </div>

              {notifyPermission === 'denied' && (
                <p className="text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl px-3.5 py-2.5 leading-relaxed">
                  Tarayıcı bildirim izni engellendi. Uygulama açıkken sesli ve ekran içi ezan uyarıları çalışmaya devam eder; sistem bildirimleri için tarayıcı site ayarlarından izin verebilirsiniz.
                </p>
              )}

              {/* Hatırlatma Zamanlaması */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 block">
                  Uyarı Zamanlaması
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
                  {LEAD_OPTIONS.map((opt) => {
                    const active = notifySettings.leadMinutes === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChangeLeadMinutes(opt.value)}
                        className={`min-h-[40px] px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sesli Uyarı & Test Bildirimi */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-pressed={notifySettings.soundEnabled}
                  className="min-h-[44px] flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  {notifySettings.soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span>{notifySettings.soundEnabled ? 'Sesli Uyarı Açık' : 'Sesli Uyarı Kapalı'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSendTestNotification(state.nextKey, state.nextTime)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-teal-700/25 dark:border-teal-500/35 bg-teal-50/70 dark:bg-teal-950/40 hover:bg-teal-100/70 dark:hover:bg-teal-900/50 text-xs font-semibold text-teal-800 dark:text-teal-300 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <BellRing className="w-3.5 h-3.5 shrink-0" />
                  <span>Test Bildirimi</span>
                </button>
              </div>
            </section>
          </div>

          {/* Right 7 cols: All 6 Prayer Times + Qibla Compass */}
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                    Günlük Vakit Çizelgesi
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Bildirim almak istediğiniz vakitleri zil simgesinden seçebilirsiniz.
                  </p>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                  {prayer.city}
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {state.schedule.map((item) => {
                  const isNext = item.key === state.nextKey;
                  const Icon = getPrayerIcon(item.key);
                  const bellOn = notifySettings.prayers[item.key];
                  return (
                    <div
                      key={item.key}
                      className={`px-5 py-4 flex items-center justify-between gap-4 transition-colors ${
                        isNext ? 'bg-teal-50/75 dark:bg-teal-950/40' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isNext
                              ? 'bg-teal-700 text-white dark:bg-teal-600'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                            {item.label}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            {isNext && (
                              <>
                                <span className="font-medium text-teal-700 dark:text-teal-400">
                                  Sıradaki Vakit
                                </span>
                                <span aria-hidden="true">·</span>
                              </>
                            )}
                            <span>{bellOn ? 'Bildirim seçili' : 'Bildirim kapalı'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div
                          className={`font-mono tabular-nums text-xl font-bold ${
                            isNext
                              ? 'text-teal-800 dark:text-teal-300'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {item.time}
                        </div>

                        <button
                          type="button"
                          onClick={() => onTogglePrayerItem(item.key)}
                          aria-pressed={bellOn}
                          aria-label={`${item.label} vakti bildirimini ${bellOn ? 'kapat' : 'aç'}`}
                          className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center border transition-colors ${
                            bellOn
                              ? 'border-teal-700/30 dark:border-teal-500/40 bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                          }`}
                        >
                          {bellOn ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <QiblaCompassCard
              geoCoords={geoCoords}
              cityLabel={prayer.city}
              geolocating={geolocating}
              onUseGeolocation={onUseGeolocation}
              arOpen={arQiblaOpen}
              onOpenAr={() => setArQiblaOpen(true)}
              onCloseAr={() => setArQiblaOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
