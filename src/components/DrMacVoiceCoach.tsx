import { useState } from 'react';
import { Mic, Volume2, VolumeX } from './Icons';
import type { DrMacDeckVariant, DrMacLesson, DrMacVectorStore } from '../utils/drMacVectorStore';
import { DrMacDailyVoiceDrill } from './DrMacDailyVoiceDrill';

interface DrMacVoiceCoachProps {
  variant: DrMacDeckVariant;
  store: DrMacVectorStore;
  lessons: DrMacLesson[];
  activeLessonId: string | null;
  activePack: number;
  voiceSpeed: 'slow' | 'normal';
  onChangeVoiceSpeed: (speed: 'slow' | 'normal') => void;
  onUnlockAudio: () => void;
  onStopAudio: () => void;
  onSpeakText: (text: string, lang: 'target' | 'tr', wordId?: string) => void;
  speakingLang: 'target' | 'tr' | null;
  loadingVoiceLang: 'target' | 'tr' | null;
}

export function DrMacVoiceCoach({
  variant,
  store,
  lessons,
  activeLessonId,
  activePack,
  voiceSpeed,
  onChangeVoiceSpeed,
  onUnlockAudio,
  onStopAudio,
  onSpeakText,
  speakingLang,
  loadingVoiceLang,
}: DrMacVoiceCoachProps) {
  const isArabic = variant === 'dr-mac-2';
  const [autoSpeakPrompt, setAutoSpeakPrompt] = useState(true);

  return (
    <div className="w-full max-w-4xl mx-auto px-3.5 sm:px-6 py-4 sm:py-5 space-y-3.5 pb-safe">
      {/* Compact Header: Title + Voice Speed & Auto-Audio */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 min-w-0">
          <Mic className="w-4 h-4 shrink-0 opacity-75" />
          <h1 className="font-serif text-base sm:text-lg font-bold tracking-tight truncate">
            {isArabic ? 'Dr.Mac2 · Arapça Soru–Cevap' : 'Dr.Mac1 · İngilizce Soru–Cevap'}
          </h1>
        </div>

        <div className="inline-flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onChangeVoiceSpeed(voiceSpeed === 'slow' ? 'normal' : 'slow')}
            className="min-h-[34px] px-2.5 rounded-xl border kindle-btn-secondary text-xs font-semibold cursor-pointer"
            title="Sesli okuma hızını değiştir"
          >
            Hız: {voiceSpeed === 'slow' ? 'Yavaş' : 'Normal'}
          </button>

          <button
            type="button"
            onClick={() => setAutoSpeakPrompt((v) => !v)}
            className={`min-h-[34px] px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
              autoSpeakPrompt ? 'kindle-btn-active' : 'kindle-btn-secondary'
            }`}
            title="Otomatik sesli okumayı aç/kapat"
          >
            {autoSpeakPrompt ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>Otomatik Ses</span>
          </button>
        </div>
      </div>

      {/* Only Daily Lesson Voice Q&A Drill for both Dr.Mac1 and Dr.Mac2 */}
      <DrMacDailyVoiceDrill
        variant={variant}
        store={store}
        lessons={lessons}
        activeLessonId={activeLessonId}
        activePack={activePack}
        autoSpeakPrompt={autoSpeakPrompt}
        onUnlockAudio={onUnlockAudio}
        onStopAudio={onStopAudio}
        onSpeakText={onSpeakText}
        speakingLang={speakingLang}
        loadingVoiceLang={loadingVoiceLang}
      />
    </div>
  );
}
