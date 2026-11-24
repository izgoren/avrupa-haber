import { useEffect, useMemo, useState } from 'react';
import { Check, LocateFixed, Search, X } from 'lucide-react';
import { PRAYER_CITIES } from '../data/locations';
import type { CityOption } from '../types';

interface CityPickerSheetProps {
  open: boolean;
  selectedCity: CityOption;
  onSelectCity: (city: CityOption) => void;
  onUseGeolocation: () => void;
  geolocating: boolean;
  onClose: () => void;
}

export function CityPickerSheet({
  open,
  selectedCity,
  onSelectCity,
  onUseGeolocation,
  geolocating,
  onClose,
}: CityPickerSheetProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const filteredCities = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    if (!q) return PRAYER_CITIES;
    return PRAYER_CITIES.filter(
      (c) =>
        c.label.toLocaleLowerCase('tr-TR').includes(q) ||
        c.countryTr.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-picker-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-2xl border-t md:border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <h2 id="city-picker-title" className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
            Şehir Seçimi
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-3 border-b border-slate-100 dark:border-slate-800">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Şehir veya ülke ara (örn. Berlin, İstanbul)..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <button
            type="button"
            onClick={onUseGeolocation}
            disabled={geolocating}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-teal-700/20 dark:border-teal-500/30 bg-teal-50/70 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 hover:bg-teal-100/70 dark:hover:bg-teal-900/50 text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <LocateFixed className="w-4 h-4" />
            <span>{geolocating ? 'Konum alınıyor...' : 'Mevcut Konumumu Kullan'}</span>
          </button>
        </div>

        <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 pb-safe">
          {filteredCities.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Aramanızla eşleşen şehir bulunamadı.
            </p>
          ) : (
            filteredCities.map((city) => {
              const isSelected = selectedCity.id === city.id;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => {
                    onSelectCity(city);
                    onClose();
                  }}
                  className="w-full min-h-[56px] px-5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {city.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {city.countryTr}
                    </div>
                  </div>
                  {isSelected && (
                    <span className="text-xs font-medium text-teal-700 dark:text-teal-400 flex items-center gap-1">
                      <Check className="w-4 h-4" />
                      Seçili
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
