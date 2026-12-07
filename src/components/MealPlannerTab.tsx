import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChefHat,
  Clock,
  Share2,
  Shuffle,
  Users,
  UtensilsCrossed,
} from './Icons';
import {
  MENU_STYLE_OPTIONS,
  formatDishShareText,
  formatMenuShareText,
  generateDailyMenu,
  getDailyFeaturedRecipe,
  getDailyFixedMenu,
  getIstanbulDateKey,
} from '../data/turkishCuisine';
import type { DishRecipe, GeneratedMenu, MenuGenerationMode } from '../types';
import { RecipeDetailSheet } from './RecipeDetailSheet';

export function MealPlannerTab() {
  const [todayKey, setTodayKey] = useState<string>(() => getIstanbulDateKey());
  const [mode, setMode] = useState<MenuGenerationMode>('klasik-ev');
  const [menu, setMenu] = useState<GeneratedMenu>(() =>
    getDailyFixedMenu(new Date(), 'klasik-ev')
  );
  const [activeRecipe, setActiveRecipe] = useState<DishRecipe | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [dailyImgFailed, setDailyImgFailed] = useState<boolean>(false);
  const [failedCourseIds, setFailedCourseIds] = useState<Set<string>>(new Set());
  const [menuShareStatus, setMenuShareStatus] = useState<string | null>(null);
  const [dishShareStatusId, setDishShareStatusId] = useState<string | null>(null);

  // Her gün (İstanbul saatiyle gün döndüğünde) otomatik yenile
  useEffect(() => {
    const syncDay = () => {
      const nextKey = getIstanbulDateKey();
      setTodayKey((prev) => {
        if (prev !== nextKey) {
          setMenu(getDailyFixedMenu(new Date(), mode));
          setHeroImgFailed(false);
          setDailyImgFailed(false);
          setFailedCourseIds(new Set());
        }
        return nextKey;
      });
    };

    const timer = window.setInterval(syncDay, 30_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncDay();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [mode]);

  const dailyFeatured = useMemo(() => {
    void todayKey;
    return getDailyFeaturedRecipe(new Date());
  }, [todayKey]);

  const handleGenerateNew = (nextMode: MenuGenerationMode = mode) => {
    const generated = generateDailyMenu({
      mode: nextMode,
      date: new Date(),
      previousCourseIds: menu.courses.map((c) => c.id),
      previousHeroImage: menu.heroImageUrl,
    });
    setMenu(generated);
    setHeroImgFailed(false);
    setFailedCourseIds(new Set());
  };

  const handleSelectMode = (nextMode: MenuGenerationMode) => {
    setMode(nextMode);
    setMenu(getDailyFixedMenu(new Date(), nextMode));
    setHeroImgFailed(false);
    setFailedCourseIds(new Set());
  };

  const handleShareMenu = async () => {
    const text = formatMenuShareText(menu);
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: menu.title,
          text,
        });
        setMenuShareStatus('Paylaşıldı');
        window.setTimeout(() => setMenuShareStatus(null), 2500);
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setMenuShareStatus('Menü kopyalandı');
        window.setTimeout(() => setMenuShareStatus(null), 2500);
      }
    } catch {
      setMenuShareStatus('Kopyalanamadı');
    }
  };

  const handleShareDish = async (dish: DishRecipe, keyPrefix = 'course') => {
    const shareKey = `${keyPrefix}-${dish.id}`;
    const text = formatDishShareText(dish);
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: dish.name,
          text,
        });
        setDishShareStatusId(shareKey);
        window.setTimeout(() => setDishShareStatusId(null), 2200);
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setDishShareStatusId(shareKey);
        window.setTimeout(() => setDishShareStatusId(null), 2200);
      }
    } catch {
      // ignore
    }
  };

  const dailyDish = dailyFeatured.dish;
  const isDailyCopied = dishShareStatusId === `daily-${dailyDish.id}`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Evde Yapılabilir Yemekler · Her Gün Otomatik Yenilenen Tarif &amp; 4 Çeşit Menü
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-0.5">
            Bugün Ne Yiyelim
          </h1>
        </div>
      </div>

      {/* Her Güne Bir Ev Yemeği Tarifi */}
      <section
        aria-label="Günün Ev Tarifi"
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
      >
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-800 dark:text-teal-300">
            <Calendar className="w-4 h-4 shrink-0" />
            <span>Günün Ev Tarifi · {dailyFeatured.dateLabel}</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {dailyDish.kitchenStyle} · {dailyDish.categoryLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <button
            type="button"
            onClick={() => setActiveRecipe(dailyDish)}
            className="md:col-span-5 relative aspect-4/3 md:aspect-auto md:min-h-[260px] bg-slate-100 dark:bg-slate-800 overflow-hidden group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
          >
            {!dailyImgFailed ? (
              <img
                src={dailyDish.imageUrl}
                alt={dailyDish.name}
                referrerPolicy="no-referrer"
                onError={() => setDailyImgFailed(true)}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-teal-900/15 via-slate-100 to-amber-100 dark:from-teal-950 dark:via-slate-900 dark:to-slate-800 flex flex-col items-center justify-center gap-2 p-4">
                <UtensilsCrossed className="w-8 h-8 text-teal-700 dark:text-teal-400" />
                <span className="font-display text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {dailyDish.name}
                </span>
              </div>
            )}
          </button>

          <div className="md:col-span-7 p-5 md:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-teal-700 dark:text-teal-400">
                  {dailyDish.categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>{dailyDish.kitchenStyle}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span className="font-mono tabular-nums">{dailyDish.prepMinutes}</span> dk
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {dailyDish.servings}
                </span>
              </div>

              <h2 className="font-display text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-50 leading-snug [text-wrap:balance]">
                {dailyDish.name}
              </h2>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {dailyDish.description}
              </p>

              {/* Mutfak Püf Noktası */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <ChefHat className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                  <span>Ev Mutfağı Püf Noktası</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {dailyDish.tip}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveRecipe(dailyDish)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                <span>Günün Tarifini Aç ({dailyDish.steps.length} Adım)</span>
              </button>

              <button
                type="button"
                onClick={() => handleShareDish(dailyDish, 'daily')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                {isDailyCopied ? <Check className="w-4 h-4 text-teal-600" /> : <Share2 className="w-4 h-4" />}
                <span>{isDailyCopied ? 'Paylaşıldı' : 'Paylaş'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Menu Title Banner */}
      <section
        aria-label="Türetilen Günün Ev Menüsü"
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
      >
        <div className="relative h-56 sm:h-64 w-full bg-slate-900 overflow-hidden">
          {!heroImgFailed ? (
            <img
              key={menu.heroImageUrl}
              src={menu.heroImageUrl}
              alt={menu.title}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-teal-950 via-slate-900 to-amber-950 flex items-center justify-center">
              <UtensilsCrossed className="w-12 h-12 text-amber-300/70" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/50 to-slate-950/15" />

          <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6 text-white flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-medium text-amber-300">
                {menu.styleLabel} · Her Gün Yenilenir
              </p>
              <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold leading-snug [text-wrap:balance]">
                {menu.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {menu.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => handleGenerateNew()}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Shuffle className="w-4 h-4" />
                <span>Yeni Menü Türet</span>
              </button>

              <button
                type="button"
                onClick={handleShareMenu}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-xs text-white border border-white/20 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                {menuShareStatus ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                <span>{menuShareStatus ?? 'Menüyü Paylaş'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Home Menu Style Controls */}
        <div className="p-4 md:p-5 border-t border-slate-100 dark:border-slate-800">
          <div
            className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 overflow-x-auto no-scrollbar"
            role="group"
            aria-label="Ev menüsü tarzı"
          >
            {MENU_STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectMode(opt.id)}
                className={`flex-1 min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  mode === opt.id
                    ? 'bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Course Generated Home Menu Grid: Ana Yemek, Ara Yemek, Salata, Tatlı */}
      <section aria-label="Ev Menüsündeki 4 Yemek ve Tarifleri" className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {menu.courses.map((dish, idx) => {
          const isFailed = failedCourseIds.has(dish.id);
          const isCopied = dishShareStatusId === `course-${dish.id}`;
          return (
            <article
              key={`${menu.id}-${dish.id}`}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Course Visual */}
                <button
                  type="button"
                  onClick={() => setActiveRecipe(dish)}
                  className="group relative aspect-4/3 w-full overflow-hidden bg-slate-100 dark:bg-slate-800 block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
                >
                  {!isFailed ? (
                    <img
                      src={dish.imageUrl}
                      alt={dish.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedCourseIds((prev) => new Set(prev).add(dish.id))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-teal-900/15 via-slate-100 to-amber-100 dark:from-teal-950 dark:via-slate-900 dark:to-slate-800 flex flex-col items-center justify-center gap-2 p-4">
                      <UtensilsCrossed className="w-8 h-8 text-teal-700 dark:text-teal-400" />
                      <span className="font-display text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {dish.name}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white">
                    <span className="font-semibold tracking-tight">
                      0{idx + 1}. {dish.categoryLabel}
                    </span>
                    <span className="font-medium text-slate-200">
                      {dish.kitchenStyle}
                    </span>
                  </div>
                </button>

                {/* Dish Body */}
                <div className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-teal-700 dark:text-teal-400">
                      {dish.categoryLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{dish.kitchenStyle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span className="font-mono tabular-nums">{dish.prepMinutes}</span> dk
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {dish.servings}
                    </span>
                  </div>

                  <h3 className="font-display text-lg md:text-xl font-bold text-slate-900 dark:text-slate-50 leading-snug [text-wrap:balance]">
                    {dish.name}
                  </h3>

                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {dish.description}
                  </p>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
                    <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <ChefHat className="w-3 h-3 text-teal-700 dark:text-teal-400 shrink-0" />
                      <span>Püf Noktası</span>
                    </p>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                      {dish.tip}
                    </p>
                  </div>

                  {/* Concise Ingredients Preview */}
                  <div className="pt-0.5 space-y-1">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Başlıca Malzemeler:
                    </p>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
                      {dish.ingredients.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveRecipe(dish)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Tarifi Gör ({dish.steps.length} Adım)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleShareDish(dish, 'course')}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Paylaşıldı' : 'Paylaş'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <RecipeDetailSheet dish={activeRecipe} onClose={() => setActiveRecipe(null)} />
    </div>
  );
}
