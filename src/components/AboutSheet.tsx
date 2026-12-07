import { useEffect } from 'react';
import { X } from './Icons';
import { TurkishFlagLogo } from './TurkishFlagLogo';

export const APP_VERSION = '2.4.0';

export const RELEASE_NOTES: string[] = [
  'Varsayılan namaz vakti şehri Bursa olarak güncellendi.',
  'Dersler mod butonları tek satıra sığdırılıp gereksiz boşluklar daraltıldı.',
  'Seçim & Ayarlar paneline "Sadece Cevap Şıklarını Göster" seçeneği eklendi.',
  'Üst logo görünümü, sade şifre ekranı ve sürüm notlu güncelleme akışı yenilendi.',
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
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/50 backdrop-blur-xs"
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

        <div className="p-5 overflow-y-auto space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <p>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">Avrupa Pusula</strong>,{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-100">İzgören Harita</strong>{' '}
            tarafından geliştirilen; Avrupa, Türkiye, dünya ve emlak haberlerini, Bursa yerel gündemini, canlı finansal verileri, Bursa varsayılanlı Diyanet namaz vakitlerini, her gün yenilenen Evde Yapılabilir Yemekler menüsünü ve AÖF Dersler çalışma alanını bir araya getiren modern bir platformdur.
          </p>

          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Haber, Bursa Gündemi ve Ajans Akışı
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Anadolu Ajansı, TRT Haber, Euronews Türkçe, DW Türkçe, BBC Türkçe, NTV, CNN Türk, Habertürk, Bloomberg HT, Hürriyet, Cumhuriyet, Milliyet, Sabah ve Ekonomim gibi seçkin ajansların haber özetleri ile Bursa yerel nabzı düzenli olarak taranır ve akış ekranında güncellenir.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Piyasalar ve Namaz Vakitleri
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Altın ons, gram/çeyrek altın, Borsa İstanbul (BIST), Bitcoin, Ethereum ve döviz kurları anlık piyasa kaynaklarından aktarılır. Namaz vakitleri ise Diyanet İşleri Başkanlığı hesaplama yöntemine uygun olarak varsayılan Bursa (veya konum izniyle bulunduğunuz şehir) için sesli ezan bildirimleriyle sunulur.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Günlük Ev Yemekleri ve AÖF Dersler
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Her gün otomatik yenilenen evde yapılabilir yemek tarifleri ve 4 çeşit ev menüsü önerilerinin yanında AÖF dersleri için Soru-Cevap İlerle, Liste Görünümü, Deneme Sınavı, Seçim &amp; Ayarlar varsayılan kaydı, Sadece Cevap Şıkları modu ve A4 iki sütunlu çıktı araçları yer alır.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-1">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Sürüm v{APP_VERSION} Yenilikleri
            </h3>
            <ul className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 list-disc pl-4 space-y-0.5">
              {RELEASE_NOTES.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <span>© {new Date().getFullYear()} İzgören Harita · Tüm hakları İzgören Harita&apos;ya aittir.</span>
            <span className="font-mono">v{APP_VERSION}</span>
          </div>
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
