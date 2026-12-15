import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Volume2,
  XCircle,
} from './Icons';
import type { DrMacDeckVariant } from '../utils/drMacVectorStore';
import {
  DR_MAC1_ADJS,
  DR_MAC1_NOUNS,
  DR_MAC2_ADJS,
  DR_MAC2_NOUNS,
  buildArabicLesson1Sentence,
  buildEnglishLesson1Sentence,
  getLesson1Exercises,
  shuffleSentenceTokens,
  type ArabicBuilderPattern,
  type EnglishBuilderPattern,
} from '../data/drMacLesson1Sentences';

type SubMode = 'alistirma' | 'serbest';

interface DrMacSentenceStudioProps {
  variant: DrMacDeckVariant;
  audioStarted: boolean;
  onStartAudio: () => void;
  onStopAudio: () => void;
  onSpeakText: (text: string, lang: 'target' | 'tr', sentenceKey?: string) => void;
  speakingLang: 'target' | 'tr' | null;
  loadingVoiceLang?: 'target' | 'tr' | null;
}

const CATEGORY_LABELS: Record<'isim-cumlesi' | 'sifat-tamlamasi' | 'baglacli', string> = {
  'isim-cumlesi': 'İsim Cümlesi',
  'sifat-tamlamasi': 'Sıfat Tamlaması',
  baglacli: 'Bağlaçlı Cümle',
};

export function DrMacSentenceStudio({
  variant,
  audioStarted,
  onStartAudio,
  onStopAudio,
  onSpeakText,
  speakingLang,
  loadingVoiceLang = null,
}: DrMacSentenceStudioProps) {
  const isArabic = variant === 'dr-mac-2';
  const targetCode = isArabic ? 'AR' : 'EN';
  const exercises = useMemo(() => getLesson1Exercises(variant), [variant]);

  const [subMode, setSubMode] = useState<SubMode>('alistirma');

  // Exercise mode state
  const [exIndex, setExIndex] = useState<number>(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [checkState, setCheckState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({});
  const [shuffleNonce, setShuffleNonce] = useState<number>(1);

  // Free builder state (English)
  const [enPattern, setEnPattern] = useState<EnglishBuilderPattern>('single');
  const [enNoun1Id, setEnNoun1Id] = useState<string>(DR_MAC1_NOUNS[1].id); // garden
  const [enNoun2Id, setEnNoun2Id] = useState<string>(DR_MAC1_NOUNS[5].id); // house
  const [enAdj1Id, setEnAdj1Id] = useState<string>(DR_MAC1_ADJS[4].id); // clean
  const [enAdj2Id, setEnAdj2Id] = useState<string>(DR_MAC1_ADJS[0].id); // near

  // Free builder state (Arabic)
  const [arPattern, setArPattern] = useState<ArabicBuilderPattern>('isim-cumlesi');
  const [arNounId, setArNounId] = useState<string>(DR_MAC2_NOUNS[0].id); // beyt
  const [arAdj1Id, setArAdj1Id] = useState<string>(DR_MAC2_ADJS[0].id); // kebir
  const [arAdj2Id, setArAdj2Id] = useState<string>(DR_MAC2_ADJS[2].id); // baid

  // Reset exercise state if variant changes
  useEffect(() => {
    setExIndex(0);
    setPickedIndices([]);
    setCheckState('idle');
    setSolvedIds({});
  }, [variant]);

  const currentEx = exercises[exIndex] || exercises[0];
  const scrambled = useMemo(
    () => shuffleSentenceTokens(currentEx.tokens, exIndex * 31 + shuffleNonce * 7),
    [currentEx, exIndex, shuffleNonce]
  );

  const solvedCount = useMemo(
    () => Object.values(solvedIds).filter(Boolean).length,
    [solvedIds]
  );

  // Built sentence in Free Builder
  const builtSentence = useMemo(() => {
    if (isArabic) {
      const noun = DR_MAC2_NOUNS.find((n) => n.id === arNounId) || DR_MAC2_NOUNS[0];
      const adj1 = DR_MAC2_ADJS.find((a) => a.id === arAdj1Id) || DR_MAC2_ADJS[0];
      const adj2 = DR_MAC2_ADJS.find((a) => a.id === arAdj2Id) || DR_MAC2_ADJS[1];
      return buildArabicLesson1Sentence({ pattern: arPattern, noun, adj1, adj2 });
    }
    const noun1 = DR_MAC1_NOUNS.find((n) => n.id === enNoun1Id) || DR_MAC1_NOUNS[0];
    const noun2 = DR_MAC1_NOUNS.find((n) => n.id === enNoun2Id) || DR_MAC1_NOUNS[1];
    const adj1 = DR_MAC1_ADJS.find((a) => a.id === enAdj1Id) || DR_MAC1_ADJS[0];
    const adj2 = DR_MAC1_ADJS.find((a) => a.id === enAdj2Id) || DR_MAC1_ADJS[1];
    const res = buildEnglishLesson1Sentence({ pattern: enPattern, noun1, noun2, adj1, adj2 });
    return { ...res, translit: undefined };
  }, [isArabic, arPattern, arNounId, arAdj1Id, arAdj2Id, enPattern, enNoun1Id, enNoun2Id, enAdj1Id, enAdj2Id]);

  const findMatchingSentenceKey = (text: string, lang: 'target' | 'tr'): string | undefined => {
    const norm = text.trim().toLowerCase();
    const hit = exercises.find((ex) =>
      lang === 'tr' ? ex.tr.trim().toLowerCase() === norm : ex.target.trim().toLowerCase() === norm
    );
    return hit ? `${hit.id}:${lang}` : undefined;
  };

  const goExercise = (nextIdx: number) => {
    const wrapped = (nextIdx + exercises.length) % exercises.length;
    setExIndex(wrapped);
    setPickedIndices([]);
    setCheckState('idle');
    if (audioStarted) {
      const nextEx = exercises[wrapped];
      if (nextEx) {
        onSpeakText(nextEx.tr, 'tr', `${nextEx.id}:tr`);
      }
    }
  };

  const handleToggleToken = (originalIdx: number) => {
    if (checkState === 'correct') return;
    setCheckState('idle');
    setPickedIndices((prev) =>
      prev.includes(originalIdx) ? prev.filter((id) => id !== originalIdx) : [...prev, originalIdx]
    );
  };

  const handleCheck = () => {
    if (pickedIndices.length !== currentEx.tokens.length) return;
    const builtText = pickedIndices.map((idx) => currentEx.tokens[idx].text).join(' ');
    const expectedText = currentEx.tokens.map((t) => t.text).join(' ');
    if (builtText === expectedText) {
      setCheckState('correct');
      setSolvedIds((prev) => ({ ...prev, [currentEx.id]: true }));
      if (audioStarted) {
        onSpeakText(currentEx.target, 'target', `${currentEx.id}:target`);
      }
    } else {
      setCheckState('wrong');
    }
  };

  const handleHint = () => {
    if (checkState === 'correct') return;
    // Keep any already-correct prefix and place the next correct token
    let prefixLen = 0;
    while (prefixLen < pickedIndices.length && pickedIndices[prefixLen] === prefixLen) {
      prefixLen++;
    }
    const nextPrefix = pickedIndices.slice(0, prefixLen);
    if (prefixLen < currentEx.tokens.length) {
      nextPrefix.push(prefixLen);
    }
    setPickedIndices(nextPrefix);
    setCheckState('idle');
  };

  const handleRandomFreeSentence = () => {
    if (isArabic) {
      const n = DR_MAC2_NOUNS[Math.floor(Math.random() * DR_MAC2_NOUNS.length)];
      const a1 = DR_MAC2_ADJS[Math.floor(Math.random() * DR_MAC2_ADJS.length)];
      const others = DR_MAC2_ADJS.filter((a) => a.id !== a1.id);
      const a2 = others[Math.floor(Math.random() * others.length)] || DR_MAC2_ADJS[0];
      setArNounId(n.id);
      setArAdj1Id(a1.id);
      setArAdj2Id(a2.id);
      if (audioStarted) {
        const next = buildArabicLesson1Sentence({ pattern: arPattern, noun: n, adj1: a1, adj2: a2 });
        onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
      }
    } else {
      const n1 = DR_MAC1_NOUNS[Math.floor(Math.random() * DR_MAC1_NOUNS.length)];
      const otherNouns = DR_MAC1_NOUNS.filter((n) => n.id !== n1.id);
      const n2 = otherNouns[Math.floor(Math.random() * otherNouns.length)] || DR_MAC1_NOUNS[0];
      const a1 = DR_MAC1_ADJS[Math.floor(Math.random() * DR_MAC1_ADJS.length)];
      const otherAdjs = DR_MAC1_ADJS.filter((a) => a.id !== a1.id);
      const a2 = otherAdjs[Math.floor(Math.random() * otherAdjs.length)] || DR_MAC1_ADJS[0];
      setEnNoun1Id(n1.id);
      setEnNoun2Id(n2.id);
      setEnAdj1Id(a1.id);
      setEnAdj2Id(a2.id);
      if (audioStarted) {
        const next = buildEnglishLesson1Sentence({
          pattern: enPattern,
          noun1: n1,
          noun2: n2,
          adj1: a1,
          adj2: a2,
        });
        onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
      }
    }
  };

  const handleToggleStartAudio = () => {
    if (audioStarted) {
      onStopAudio();
    } else {
      onStartAudio();
      if (subMode === 'serbest') {
        onSpeakText(
          builtSentence.target,
          'target',
          findMatchingSentenceKey(builtSentence.target, 'target')
        );
      } else {
        onSpeakText(currentEx.target, 'target', `${currentEx.id}:target`);
      }
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-3 sm:py-5 space-y-4 pb-safe">
      {/* Top Bar: Sub-Mode Switcher + Audio Start Gate */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubMode('alistirma')}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subMode === 'alistirma' ? 'kindle-btn-active' : 'kindle-btn-secondary'
            }`}
          >
            Alıştırma ({solvedCount}/{exercises.length})
          </button>
          <button
            type="button"
            onClick={() => setSubMode('serbest')}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              subMode === 'serbest' ? 'kindle-btn-active' : 'kindle-btn-secondary'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Serbest Kur</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleStartAudio}
            aria-pressed={audioStarted}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              audioStarted ? 'kindle-btn-active' : 'kindle-btn-primary'
            }`}
          >
            {audioStarted ? <Pause className="w-3.5 h-3.5 shrink-0" /> : <Play className="w-3.5 h-3.5 shrink-0" />}
            <span>{audioStarted ? 'Sesi Durdur' : 'Başla (Sesli)'}</span>
          </button>
        </div>
      </div>

      {/* MODE 1: EXERCISE SENTENCE BUILDER */}
      {subMode === 'alistirma' && (
        <div className="kindle-page rounded-2xl border p-4 sm:p-6 space-y-5">
          {/* Header Meta */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-center gap-2 font-serif text-slate-500 tabular-nums">
              <span className="font-semibold text-slate-800">
                1. Ders Cümle Kur · {exIndex + 1}/{exercises.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{CATEGORY_LABELS[currentEx.category]}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSpeakText(currentEx.tr, 'tr', `${currentEx.id}:tr`)}
                className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                  speakingLang === 'tr' || loadingVoiceLang === 'tr'
                    ? 'kindle-btn-primary'
                    : 'kindle-btn-secondary'
                }`}
              >
                <Volume2 className={`w-3.5 h-3.5 ${loadingVoiceLang === 'tr' ? 'animate-pulse' : ''}`} />
                <span>TR</span>
              </button>
              <button
                type="button"
                onClick={() => onSpeakText(currentEx.target, 'target', `${currentEx.id}:target`)}
                className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                  speakingLang === 'target' || loadingVoiceLang === 'target'
                    ? 'kindle-btn-primary'
                    : 'kindle-btn-secondary'
                }`}
              >
                <Volume2
                  className={`w-3.5 h-3.5 ${loadingVoiceLang === 'target' ? 'animate-pulse' : ''}`}
                />
                <span>{targetCode}</span>
              </button>
            </div>
          </div>

          {/* Turkish Prompt */}
          <div className="text-center py-2 space-y-1">
            <span className="text-xs text-slate-500 block">
              Aşağıdaki kelimeleri sıraya dizerek {isArabic ? 'Arapça' : 'İngilizce'} cümleyi kur:
            </span>
            <p className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
              {currentEx.tr}
            </p>
          </div>

          {/* Answer Construction Slot */}
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className={`min-h-[82px] rounded-xl border-2 border-dashed p-3.5 flex flex-wrap items-center justify-center gap-2 transition-colors ${
              checkState === 'correct'
                ? 'border-emerald-500 bg-emerald-50/70'
                : checkState === 'wrong'
                ? 'border-rose-500 bg-rose-50/70'
                : 'border-slate-300 bg-slate-50/60'
            }`}
          >
            {pickedIndices.length === 0 ? (
              <span dir="ltr" className="font-serif italic text-xs sm:text-sm text-slate-400">
                Kelime bloklarına dokunarak cümleyi oluşturun...
              </span>
            ) : (
              pickedIndices.map((tokenIdx, pos) => {
                const tok = currentEx.tokens[tokenIdx];
                return (
                  <button
                    key={`${tokenIdx}-${pos}`}
                    type="button"
                    onClick={() => handleToggleToken(tokenIdx)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl kindle-btn-primary text-sm sm:text-base font-serif font-bold inline-flex flex-col items-center justify-center leading-tight cursor-pointer"
                  >
                    <span lang={isArabic ? 'ar' : 'en'}>{tok.text}</span>
                    {isArabic && tok.translit && (
                      <span dir="ltr" className="text-[10px] font-sans font-normal opacity-80">
                        {tok.translit}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Scrambled Word Bank */}
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {scrambled.map(({ idx, token }) => {
              const used = pickedIndices.includes(idx);
              return (
                <button
                  key={`${currentEx.id}-${idx}`}
                  type="button"
                  disabled={used || checkState === 'correct'}
                  onClick={() => handleToggleToken(idx)}
                  className={`min-h-[46px] px-4 py-2 rounded-xl border text-sm sm:text-base font-serif font-semibold inline-flex flex-col items-center justify-center leading-tight transition-colors cursor-pointer ${
                    used
                      ? 'opacity-30 border-slate-200 bg-slate-100 cursor-default'
                      : 'kindle-btn-secondary hover:border-teal-600'
                  }`}
                >
                  <span lang={isArabic ? 'ar' : 'en'}>{token.text}</span>
                  {isArabic && token.translit && (
                    <span dir="ltr" className="text-[10px] font-sans font-normal opacity-75">
                      {token.translit}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback Box */}
          {checkState !== 'idle' && (
            <div
              className={`rounded-xl border px-4 py-3 space-y-1.5 ${
                checkState === 'correct'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-rose-300 bg-rose-50 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {checkState === 'correct' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Doğru kurdun!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Sıralama farklı oldu. Tekrar deneyebilir veya İpucu alabilirsin.</span>
                  </>
                )}
              </div>
              {checkState === 'correct' && (
                <>
                  <p
                    dir={isArabic ? 'rtl' : 'ltr'}
                    lang={isArabic ? 'ar' : 'en'}
                    className="font-serif text-base sm:text-lg font-bold"
                  >
                    {currentEx.target}
                  </p>
                  {isArabic && currentEx.translit && (
                    <p className="text-xs opacity-80">Okunuş: {currentEx.translit}</p>
                  )}
                  <p className="text-xs opacity-85">{currentEx.grammarNote}</p>
                </>
              )}
            </div>
          )}

          {/* Action Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => goExercise(exIndex - 1)}
                aria-label="Önceki cümle"
                className="kindle-btn-secondary min-h-[44px] min-w-[44px] px-3 rounded-xl inline-flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleHint}
                disabled={checkState === 'correct'}
                className="kindle-btn-secondary min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                İpucu
              </button>
              <button
                type="button"
                onClick={() => {
                  setPickedIndices([]);
                  setCheckState('idle');
                  setShuffleNonce((n) => n + 1);
                }}
                className="kindle-btn-secondary min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Temizle</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {checkState === 'correct' ? (
                <button
                  type="button"
                  onClick={() => goExercise(exIndex + 1)}
                  className="kindle-btn-primary min-h-[44px] px-5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Sonraki Cümle</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCheck}
                  disabled={pickedIndices.length !== currentEx.tokens.length}
                  className="kindle-btn-primary min-h-[44px] px-5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Kontrol Et</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => goExercise(exIndex + 1)}
                aria-label="Sonraki cümle"
                className="kindle-btn-secondary min-h-[44px] min-w-[44px] px-3 rounded-xl inline-flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: FREE INTERACTIVE SENTENCE BUILDER */}
      {subMode === 'serbest' && (
        <div className="space-y-4">
          {/* Live Constructed Sentence Preview */}
          <div className="kindle-page rounded-2xl border p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-serif text-xs sm:text-sm font-semibold text-slate-500">
                1. Ders Kelimeleriyle Canlı Cümle Kurucu
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleRandomFreeSentence}
                  className="kindle-btn-secondary min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Rastgele</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSpeakText(
                      builtSentence.tr,
                      'tr',
                      findMatchingSentenceKey(builtSentence.tr, 'tr')
                    )
                  }
                  className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    speakingLang === 'tr' || loadingVoiceLang === 'tr'
                      ? 'kindle-btn-primary'
                      : 'kindle-btn-secondary'
                  }`}
                >
                  <Volume2
                    className={`w-3.5 h-3.5 ${loadingVoiceLang === 'tr' ? 'animate-pulse' : ''}`}
                  />
                  <span>TR</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSpeakText(
                      builtSentence.target,
                      'target',
                      findMatchingSentenceKey(builtSentence.target, 'target')
                    )
                  }
                  className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    speakingLang === 'target' || loadingVoiceLang === 'target'
                      ? 'kindle-btn-primary'
                      : 'kindle-btn-secondary'
                  }`}
                >
                  <Volume2
                    className={`w-3.5 h-3.5 ${
                      loadingVoiceLang === 'target' ? 'animate-pulse' : ''
                    }`}
                  />
                  <span>{targetCode}</span>
                </button>
              </div>
            </div>

            {/* Pattern Switcher */}
            <div className="flex flex-wrap items-center gap-1.5">
              {isArabic
                ? (
                    [
                      { id: 'isim-cumlesi', label: 'İsim Cümlesi' },
                      { id: 'iki-sifat', label: '2 Sıfat (وَ)' },
                      { id: 'sifat-tamlamasi', label: 'Sıfat Tamlaması' },
                    ] as { id: ArabicBuilderPattern; label: string }[]
                  ).map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => setArPattern(pat.id)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        arPattern === pat.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))
                : (
                    [
                      { id: 'single', label: 'İsim + Sıfat (is)' },
                      { id: 'two-adj', label: '2 Sıfat (and)' },
                      { id: 'two-noun', label: '2 İsim (are)' },
                      { id: 'you-are', label: 'You are ...' },
                    ] as { id: EnglishBuilderPattern; label: string }[]
                  ).map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => setEnPattern(pat.id)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        enPattern === pat.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
            </div>

            {/* Assembled Output */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-5 text-center space-y-2">
              <p
                dir={isArabic ? 'rtl' : 'ltr'}
                lang={isArabic ? 'ar' : 'en'}
                className="font-serif text-2xl sm:text-4xl font-bold tracking-tight leading-snug"
              >
                {builtSentence.target}
              </p>
              {isArabic && builtSentence.translit && (
                <p className="font-serif text-sm text-slate-500">({builtSentence.translit})</p>
              )}
              <p className="font-serif text-lg sm:text-xl font-semibold text-teal-800 pt-1">
                {builtSentence.tr}
              </p>
              <p className="text-xs text-slate-500 pt-1">{builtSentence.grammarNote}</p>
            </div>
          </div>

          {/* Word Selectors from 1. Ders */}
          <div className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-4">
            {isArabic ? (
              <>
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-500 block">
                    1. Ders İsim Seç (Mevsuf / Müpteda)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {DR_MAC2_NOUNS.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setArNounId(n.id);
                          if (audioStarted) {
                            const next = buildArabicLesson1Sentence({
                              pattern: arPattern,
                              noun: n,
                              adj1: DR_MAC2_ADJS.find((a) => a.id === arAdj1Id) || DR_MAC2_ADJS[0],
                              adj2: DR_MAC2_ADJS.find((a) => a.id === arAdj2Id) || DR_MAC2_ADJS[1],
                            });
                            onSpeakText(next.target, 'target');
                          }
                        }}
                        className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          arNounId === n.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                        }`}
                      >
                        <span dir="rtl" lang="ar" className="font-serif text-base">
                          {arPattern === 'sifat-tamlamasi' ? n.indefinite : n.definite}
                        </span>
                        <span className="opacity-75">({n.tr})</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-500 block">
                    1. Ders Sıfat Seç {arPattern === 'iki-sifat' ? '(1. Sıfat)' : ''}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {DR_MAC2_ADJS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setArAdj1Id(a.id);
                          if (audioStarted) {
                            const next = buildArabicLesson1Sentence({
                              pattern: arPattern,
                              noun: DR_MAC2_NOUNS.find((n) => n.id === arNounId) || DR_MAC2_NOUNS[0],
                              adj1: a,
                              adj2: DR_MAC2_ADJS.find((x) => x.id === arAdj2Id) || DR_MAC2_ADJS[1],
                            });
                            onSpeakText(next.target, 'target');
                          }
                        }}
                        className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          arAdj1Id === a.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                        }`}
                      >
                        <span dir="rtl" lang="ar" className="font-serif text-base">
                          {a.word}
                        </span>
                        <span className="opacity-75">({a.tr})</span>
                      </button>
                    ))}
                  </div>
                </div>

                {arPattern === 'iki-sifat' && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 block">
                      2. Sıfat Seç (وَ bağlacı sonrası)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {DR_MAC2_ADJS.filter((a) => a.id !== arAdj1Id).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            setArAdj2Id(a.id);
                            if (audioStarted) {
                              const next = buildArabicLesson1Sentence({
                                pattern: arPattern,
                                noun: DR_MAC2_NOUNS.find((n) => n.id === arNounId) || DR_MAC2_NOUNS[0],
                                adj1: DR_MAC2_ADJS.find((x) => x.id === arAdj1Id) || DR_MAC2_ADJS[0],
                                adj2: a,
                              });
                              onSpeakText(next.target, 'target');
                            }
                          }}
                          className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                            arAdj2Id === a.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                          }`}
                        >
                          <span dir="rtl" lang="ar" className="font-serif text-base">
                            {a.word}
                          </span>
                          <span className="opacity-75">({a.tr})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                {enPattern !== 'you-are' && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 block">
                      1. Ders İsim Seç {enPattern === 'two-noun' ? '(1. İsim)' : ''}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {DR_MAC1_NOUNS.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setEnNoun1Id(n.id);
                            if (audioStarted) {
                              const next = buildEnglishLesson1Sentence({
                                pattern: enPattern,
                                noun1: n,
                                noun2: DR_MAC1_NOUNS.find((x) => x.id === enNoun2Id) || DR_MAC1_NOUNS[1],
                                adj1: DR_MAC1_ADJS.find((a) => a.id === enAdj1Id) || DR_MAC1_ADJS[0],
                                adj2: DR_MAC1_ADJS.find((a) => a.id === enAdj2Id) || DR_MAC1_ADJS[1],
                              });
                              onSpeakText(next.target, 'target');
                            }
                          }}
                          className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                            enNoun1Id === n.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                          }`}
                        >
                          <span className="font-serif">{n.word}</span>
                          <span className="opacity-75">({n.tr})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {enPattern === 'two-noun' && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 block">
                      2. İsim Seç (&quot;and&quot; sonrası)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {DR_MAC1_NOUNS.filter((n) => n.id !== enNoun1Id).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setEnNoun2Id(n.id);
                            if (audioStarted) {
                              const next = buildEnglishLesson1Sentence({
                                pattern: enPattern,
                                noun1: DR_MAC1_NOUNS.find((x) => x.id === enNoun1Id) || DR_MAC1_NOUNS[0],
                                noun2: n,
                                adj1: DR_MAC1_ADJS.find((a) => a.id === enAdj1Id) || DR_MAC1_ADJS[0],
                                adj2: DR_MAC1_ADJS.find((a) => a.id === enAdj2Id) || DR_MAC1_ADJS[1],
                              });
                              onSpeakText(next.target, 'target');
                            }
                          }}
                          className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                            enNoun2Id === n.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                          }`}
                        >
                          <span className="font-serif">{n.word}</span>
                          <span className="opacity-75">({n.tr})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-500 block">
                    1. Ders Sıfat Seç {enPattern === 'two-adj' || enPattern === 'you-are' ? '(1. Sıfat)' : ''}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {DR_MAC1_ADJS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setEnAdj1Id(a.id);
                          if (audioStarted) {
                            const next = buildEnglishLesson1Sentence({
                              pattern: enPattern,
                              noun1: DR_MAC1_NOUNS.find((x) => x.id === enNoun1Id) || DR_MAC1_NOUNS[0],
                              noun2: DR_MAC1_NOUNS.find((x) => x.id === enNoun2Id) || DR_MAC1_NOUNS[1],
                              adj1: a,
                              adj2: DR_MAC1_ADJS.find((x) => x.id === enAdj2Id) || DR_MAC1_ADJS[1],
                            });
                            onSpeakText(next.target, 'target');
                          }
                        }}
                        className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          enAdj1Id === a.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                        }`}
                      >
                        <span className="font-serif">{a.word}</span>
                        <span className="opacity-75">({a.tr})</span>
                      </button>
                    ))}
                  </div>
                </div>

                {(enPattern === 'two-adj' || enPattern === 'you-are') && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 block">
                      2. Sıfat Seç (&quot;and&quot; sonrası)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {DR_MAC1_ADJS.filter((a) => a.id !== enAdj1Id).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            setEnAdj2Id(a.id);
                            if (audioStarted) {
                              const next = buildEnglishLesson1Sentence({
                                pattern: enPattern,
                                noun1: DR_MAC1_NOUNS.find((x) => x.id === enNoun1Id) || DR_MAC1_NOUNS[0],
                                noun2: DR_MAC1_NOUNS.find((x) => x.id === enNoun2Id) || DR_MAC1_NOUNS[1],
                                adj1: DR_MAC1_ADJS.find((x) => x.id === enAdj1Id) || DR_MAC1_ADJS[0],
                                adj2: a,
                              });
                              onSpeakText(next.target, 'target');
                            }
                          }}
                          className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                            enAdj2Id === a.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                          }`}
                        >
                          <span className="font-serif">{a.word}</span>
                          <span className="opacity-75">({a.tr})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
