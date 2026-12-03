import { useEffect, useState } from 'react';
import { Check, ChefHat, Clock, Copy, Landmark, Share2, Users, UtensilsCrossed, X } from 'lucide-react';
import { formatDishShareText } from '../data/turkishCuisine';
import type { DishRecipe } from '../types';

interface RecipeDetailSheetProps {
  dish: DishRecipe | null;
  onClose: () => void;
}

export function RecipeDetailSheet({ dish, onClose }: RecipeDetailSheetProps) {
  const [checkedIngredients, setCheckedIngredients] = useState<Set<number>>(new Set());
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!dish) return;
    setCheckedIngredients(new Set());
    setImgFailed(false);
    setShareFeedback(null);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [dish, onClose]);

  if (!dish) return null;

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleCopyOrShare = async (preferNativeShare: boolean) => {
    const text = formatDishShareText(dish);
    if (preferNativeShare && typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${dish.name} (${dish.province})`,
          text,
        });
        setShareFeedback('Paylaşıldı');
        window.setTimeout(() => setShareFeedback(null), 2500);
        return;
      } catch {
        // fallback to clipboard if user cancels or share fails
      }
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setShareFeedback('Tarif panoya kopyalandı');
        window.setTimeout(() => setShareFeedback(null), 2500);
      }
    } catch {
      setShareFeedback('Kopyalanamadı');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/55 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-sheet-title"
    >
      <div
        className="w-full md:max-w-2xl bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="md:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Header */}
        <div className="px-5 pt-2 md:pt-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-teal-700 dark:text-teal-400">
              {dish.categoryLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate font-medium text-slate-700 dark:text-slate-200">
              {dish.province} ({dish.plate})
            </span>
            <span aria-hidden="true">·</span>
            <span className="hidden sm:inline">{dish.region}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tarifi kapat"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Image */}
          <div className="relative aspect-16/9 w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
            {!imgFailed ? (
              <img
                src={dish.imageUrl}
                alt={`${dish.name} - ${dish.province}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-teal-900/20 via-slate-200 to-amber-100 dark:from-teal-950 dark:via-slate-900 dark:to-slate-800 flex flex-col items-center justify-center gap-2 p-4 text-center">
                <UtensilsCrossed className="w-8 h-8 text-teal-700 dark:text-teal-400" />
                <span className="font-display text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {dish.name}
                </span>
              </div>
            )}
          </div>

          {/* Title & Description */}
          <div className="space-y-2">
            <h2
              id="recipe-sheet-title"
              className="font-display text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-50 leading-snug [text-wrap:balance]"
            >
              {dish.name}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {dish.description}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                <span className="font-mono tabular-nums">{dish.prepMinutes}</span> dakika
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                {dish.servings}
              </span>
            </div>
          </div>

          {/* Culinary History */}
          {dish.history && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Landmark className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>Yemeğin Tarihçesi &amp; Kökeni</span>
              </div>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                {dish.history}
              </p>
            </div>
          )}

          {/* Ingredients checklist */}
          <div className="space-y-2.5">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Malzemeler
            </h3>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80">
              {dish.ingredients.map((item, idx) => {
                const checked = checkedIngredients.has(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleIngredient(idx)}
                    className="w-full min-h-[44px] px-4 py-2.5 text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-teal-700 border-teal-700 text-white dark:bg-teal-600 dark:border-teal-600'
                          : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span
                      className={`text-sm leading-snug ${
                        checked
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-2.5">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Hazırlanışı
            </h3>
            <ol className="space-y-3">
              {dish.steps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50"
                >
                  <span className="w-6 h-6 rounded-lg bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 font-mono tabular-nums text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Chef Tip */}
          <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
              <ChefHat className="w-4 h-4" />
              <span>Yöresel Püf Noktası</span>
            </div>
            <p className="text-xs leading-relaxed text-amber-950 dark:text-amber-100">
              {dish.tip}
            </p>
          </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 shrink-0 pb-safe">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopyOrShare(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" />
              <span>Tarifi Paylaş</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopyOrShare(false)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Kopyala</span>
            </button>
          </div>

          {shareFeedback && (
            <span className="text-xs font-medium text-teal-700 dark:text-teal-400">
              {shareFeedback}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
