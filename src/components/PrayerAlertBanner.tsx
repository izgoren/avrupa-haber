import { BellRing, X } from 'lucide-react';
import type { ActivePrayerAlert } from '../types';

interface PrayerAlertBannerProps {
  alert: ActivePrayerAlert | null;
  onDismiss: () => void;
  onOpenPrayerTab: () => void;
}

export function PrayerAlertBanner({
  alert,
  onDismiss,
  onOpenPrayerTab,
}: PrayerAlertBannerProps) {
  if (!alert) return null;

  const heading =
    alert.leadMinutes === 0
      ? `${alert.prayerLabel} Ezan Vakti`
      : `${alert.prayerLabel} Vaktine ${alert.leadMinutes} Dakika Kaldı`;

  const description =
    alert.leadMinutes === 0
      ? `${alert.city} için ${alert.prayerTime} itibarıyla vakit girdi.`
      : `${alert.city} için saat ${alert.prayerTime} itibarıyla vakit girecek.`;

  return (
    <div
      role="status"
      aria-live="assertive"
      className="mb-4 rounded-2xl border border-teal-700/30 dark:border-teal-500/40 bg-teal-50 dark:bg-teal-950/60 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-teal-700 text-white dark:bg-teal-600 flex items-center justify-center shrink-0">
          <BellRing className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-teal-800 dark:text-teal-300 font-medium">
            {alert.isTest && (
              <>
                <span>Örnek Bildirim</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{alert.city}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{alert.prayerTime}</span>
          </div>
          <p className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 mt-0.5">
            {heading}
          </p>
          <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
            {description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        <button
          type="button"
          onClick={onOpenPrayerTab}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          Vakitlere Git
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Bildirimi kapat"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-teal-700/20 dark:border-teal-500/30 bg-white/80 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
