import { useState } from 'react';
import type { DrMacDeckVariant, DrMacLesson, DrMacVectorStore } from '../utils/drMacVectorStore';
import { DrMacDailyVoiceDrill } from './DrMacDailyVoiceDrill';
import { DrMacDialoguesTab } from './DrMacDialoguesTab';
import { MessageCircle } from './Icons';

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
  const [coachTab, setCoachTab] = useState<'drill' | 'dialogue'>('drill');

  return (
    <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col w-full max-w-4xl mx-auto px-3 sm:px-6 py-2 sm:py-3.5 gap-2">
      {!isArabic && (
        <div className="shrink-0 flex items-center justify-center">
          <div className="inline-flex items-center rounded-xl border border-black/15 p-0.5 bg-white">
            <button
              type="button"
              onClick={() => setCoachTab('drill')}
              className={`min-h-[30px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                coachTab === 'drill' ? 'kindle-btn-active' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sesli Kelime Pratiği
            </button>
            <button
              type="button"
              onClick={() => setCoachTab('dialogue')}
              className={`min-h-[30px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                coachTab === 'dialogue' ? 'kindle-btn-active' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Diyaloglar</span>
            </button>
          </div>
        </div>
      )}

      {!isArabic && coachTab === 'dialogue' ? (
        <div className="flex-1 min-h-0 overflow-y-auto -mx-3 sm:-mx-6">
          <DrMacDialoguesTab />
        </div>
      ) : (
        <DrMacDailyVoiceDrill
          variant={variant}
          store={store}
          lessons={lessons}
          activeLessonId={activeLessonId}
          activePack={activePack}
          voiceSpeed={voiceSpeed}
          onChangeVoiceSpeed={onChangeVoiceSpeed}
          autoSpeakPrompt={autoSpeakPrompt}
          onToggleAutoSpeakPrompt={() => setAutoSpeakPrompt((v) => !v)}
          onUnlockAudio={onUnlockAudio}
          onStopAudio={onStopAudio}
          onSpeakText={onSpeakText}
          speakingLang={speakingLang}
          loadingVoiceLang={loadingVoiceLang}
        />
      )}
    </div>
  );
}
