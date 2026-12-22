import { useState } from 'react';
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
  const [autoSpeakPrompt, setAutoSpeakPrompt] = useState(true);

  return (
    <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col w-full max-w-4xl mx-auto px-3 sm:px-6 py-2 sm:py-3.5">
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
    </div>
  );
}
