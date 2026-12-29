import { useEffect } from 'react';
import { X } from './Icons';
import { TurkishFlagLogo } from './TurkishFlagLogo';

export const APP_VERSION = '2.8.6';

// Sadece ilgili güncellenen birim için çok kısa not eklenir.
export const RELEASE_NOTES: string[] = [
  'İzgören Harita defter notlarındaki eksik 9 iş kaydı (4 faturasız gelir · 112.595 TL, MKP Güvem 10.820 TL kalan alacak, mahkeme ve "İş yapma" uyarıları) sisteme ve yıllık analize işlendi.',
];

interface AboutSheetProps {
  open: boolean;
  onClose: () => void;
}

export function AboutSheet({ open, onClose }: AboutSheetProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-sheet-title"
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
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={`${import.meta.env.BASE_URL}icon-192-v3.png`}
              alt="Avrupa Pusula İkonu"
              className="w-10 h-10 rounded-full object-contain shrink-0"
            />
            <div className="flex items-center gap-2 min-w-0">
              <h2 id="about-sheet-title" className="font-display text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                Hakkımızda
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-[11px] font-mono font-semibold text-teal-700 dark:text-teal-300 shrink-0">
                v{APP_VERSION}
              </span>
            </div>
            <TurkishFlagLogo />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <p>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">Avrupa Pusula</strong>,{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-100">İzgören Harita</strong>{' '}
            tarafından geliştirilmiştir.
          </p>
        </div>

        <div className="p-5 pt-3 border-t border-slate-100 dark:border-slate-800 pb-safe">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-medium text-sm transition-colors"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
