import { useCallback, useEffect, useRef, useState } from 'react';
import { apiUrl } from '../utils/api';
import type { QuizQuestion } from '../types';

export interface DistractorReason {
  key: string;
  reason: string;
}

export interface QuestionExplainData {
  predicate: string;
  predicateFocus: string;
  correctReason: string;
  distractors: DistractorReason[];
  speechScript: string;
}

export type TtsVoiceName = 'Kore' | 'Charon';

export interface QuestionAudioState {
  explanation: QuestionExplainData | null;
  loadingExplain: boolean;
  loadingAudio: boolean;
  error: string | null;
  isOpen: boolean;
  isActiveAudio: boolean;
  isPlaying: boolean;
  hasAudio: boolean;
  playbackRate: 1 | 1.2;
  voiceName: TtsVoiceName;
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binaryStr = atob(base64);
  const len = binaryStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

export function useQuestionAudioExplain() {
  const [explanations, setExplanations] = useState<Record<string, QuestionExplainData>>({});
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const [loadingExplainId, setLoadingExplainId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string | null>>({});
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.2>(1);
  const [voiceName, setVoiceName] = useState<TtsVoiceName>('Kore');
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlsRef = useRef<Record<string, string>>({});
  audioUrlsRef.current = audioUrls;

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setActiveAudioId(null);
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      Object.values(audioUrlsRef.current).forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      });
    };
  }, []);

  const playBlobUrl = useCallback(
    async (questionId: string, url: string, rate: 1 | 1.2) => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(url);
      audio.playbackRate = rate;
      audioRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
      };
      audio.onpause = () => {
        setIsPlaying(false);
      };
      audio.onplay = () => {
        setIsPlaying(true);
      };

      setActiveAudioId(questionId);
      await audio.play();
      setIsPlaying(true);
    },
    []
  );

  const fetchExplanation = useCallback(
    async (question: QuizQuestion, courseTitle: string): Promise<QuestionExplainData> => {
      const existing = explanations[question.id];
      if (existing) return existing;

      setLoadingExplainId(question.id);
      try {
        const res = await fetch(apiUrl('/api/courses/explain'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            courseTitle,
            question: question.question,
            options: question.options,
            correctAnswer: question.correctAnswer,
          }),
        });
        const data = (await res.json()) as QuestionExplainData & { error?: string };
        if (!res.ok) {
          throw new Error(data?.error || 'Soru açıklaması alınamadı.');
        }
        setExplanations((prev) => ({ ...prev, [question.id]: data }));
        return data;
      } finally {
        setLoadingExplainId((cur) => (cur === question.id ? null : cur));
      }
    },
    [explanations]
  );

  const fetchAndPlayTts = useCallback(
    async (
      questionId: string,
      speechScript: string,
      selectedVoice: TtsVoiceName,
      rate: 1 | 1.2
    ) => {
      const cacheKey = `${questionId}:${selectedVoice}`;
      const cachedUrl = audioUrlsRef.current[cacheKey];
      if (cachedUrl) {
        await playBlobUrl(questionId, cachedUrl, rate);
        return;
      }

      setLoadingAudioId(questionId);
      try {
        const res = await fetch(apiUrl('/api/courses/tts'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: speechScript,
            voiceName: selectedVoice,
          }),
        });
        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };
        if (!res.ok || !data.audioBase64) {
          throw new Error(data?.error || 'Seslendirme oluşturulamadı.');
        }
        const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
        setAudioUrls((prev) => ({ ...prev, [cacheKey]: blobUrl }));
        await playBlobUrl(questionId, blobUrl, rate);
      } finally {
        setLoadingAudioId((cur) => (cur === questionId ? null : cur));
      }
    },
    [playBlobUrl]
  );

  const triggerExplainAndSpeak = useCallback(
    async (question: QuizQuestion, courseTitle: string) => {
      const qId = question.id;

      // If this question is currently playing, pause/stop it directly
      if (activeAudioId === qId && isPlaying && audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
        return;
      }

      // If this question is paused mid-way, resume it
      if (activeAudioId === qId && !isPlaying && audioRef.current && audioRef.current.src) {
        setOpenMap((prev) => ({ ...prev, [qId]: true }));
        await audioRef.current.play();
        setIsPlaying(true);
        return;
      }

      setOpenMap((prev) => ({ ...prev, [qId]: true }));
      setErrorById((prev) => ({ ...prev, [qId]: null }));

      try {
        const explainData = await fetchExplanation(question, courseTitle);
        await fetchAndPlayTts(qId, explainData.speechScript, voiceName, playbackRate);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Sesli açıklama şu anda hazırlanamadı.';
        setErrorById((prev) => ({ ...prev, [qId]: message }));
      }
    },
    [activeAudioId, isPlaying, fetchExplanation, fetchAndPlayTts, voiceName, playbackRate]
  );

  const replayQuestion = useCallback(
    async (question: QuizQuestion, courseTitle: string, overrideVoice?: TtsVoiceName) => {
      const qId = question.id;
      const targetVoice = overrideVoice || voiceName;
      setOpenMap((prev) => ({ ...prev, [qId]: true }));
      setErrorById((prev) => ({ ...prev, [qId]: null }));
      try {
        const explainData = await fetchExplanation(question, courseTitle);
        const cacheKey = `${qId}:${targetVoice}`;
        const existingUrl = audioUrlsRef.current[cacheKey];
        if (existingUrl) {
          await playBlobUrl(qId, existingUrl, playbackRate);
          return;
        }
        await fetchAndPlayTts(qId, explainData.speechScript, targetVoice, playbackRate);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Sesli açıklama şu anda hazırlanamadı.';
        setErrorById((prev) => ({ ...prev, [qId]: message }));
      }
    },
    [voiceName, playbackRate, fetchExplanation, fetchAndPlayTts, playBlobUrl]
  );

  const toggleOpen = useCallback((questionId: string) => {
    setOpenMap((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  }, []);

  const changePlaybackRate = useCallback((rate: 1 | 1.2) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, []);

  const changeVoice = useCallback(
    (nextVoice: TtsVoiceName, question?: QuizQuestion, courseTitle?: string) => {
      setVoiceName(nextVoice);
      if (question && courseTitle && activeAudioId === question.id) {
        void replayQuestion(question, courseTitle, nextVoice);
      }
    },
    [activeAudioId, replayQuestion]
  );

  const getQuestionState = useCallback(
    (questionId: string): QuestionAudioState => ({
      explanation: explanations[questionId] || null,
      loadingExplain: loadingExplainId === questionId,
      loadingAudio: loadingAudioId === questionId,
      error: errorById[questionId] || null,
      isOpen: Boolean(openMap[questionId]),
      isActiveAudio: activeAudioId === questionId,
      isPlaying: activeAudioId === questionId && isPlaying,
      hasAudio: Boolean(audioUrls[`${questionId}:${voiceName}`]),
      playbackRate,
      voiceName,
    }),
    [
      explanations,
      loadingExplainId,
      loadingAudioId,
      errorById,
      openMap,
      activeAudioId,
      isPlaying,
      audioUrls,
      voiceName,
      playbackRate,
    ]
  );

  return {
    getQuestionState,
    triggerExplainAndSpeak,
    replayQuestion,
    stopAudio,
    toggleOpen,
    changePlaybackRate,
    changeVoice,
  };
}
