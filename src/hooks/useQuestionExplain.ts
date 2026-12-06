import { useCallback, useState } from 'react';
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
}

export interface QuestionExplainState {
  explanation: QuestionExplainData | null;
  loading: boolean;
  error: string | null;
  isOpen: boolean;
}

async function readJsonSafe<T>(res: Response, fallbackError: string): Promise<T & { error?: string }> {
  const raw = await res.text();
  if (!raw) {
    throw new Error(fallbackError);
  }
  try {
    return JSON.parse(raw) as T & { error?: string };
  } catch {
    throw new Error(fallbackError);
  }
}

export function useQuestionExplain() {
  const [explanations, setExplanations] = useState<Record<string, QuestionExplainData>>({});
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string | null>>({});

  const fetchExplanation = useCallback(
    async (question: QuizQuestion, courseTitle: string): Promise<QuestionExplainData> => {
      const existing = explanations[question.id];
      if (existing) return existing;

      setLoadingId(question.id);
      const controller = new AbortController();
      const timer = globalThis.setTimeout(() => controller.abort(), 30000);
      try {
        const res = await fetch(apiUrl('/api/courses/explain'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            courseTitle,
            question: question.question,
            imageAlt: question.imageAlt,
            options: question.options,
            correctAnswer: question.correctAnswer,
          }),
        });
        const data = await readJsonSafe<QuestionExplainData>(
          res,
          'Şık çözümlemesi alınamadı.'
        );
        if (!res.ok) {
          throw new Error(data?.error || 'Şık çözümlemesi alınamadı.');
        }
        setExplanations((prev) => ({ ...prev, [question.id]: data }));
        return data;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          throw new Error('Şık çözümlemesi zaman aşımına uğradı, lütfen tekrar deneyin.');
        }
        throw err;
      } finally {
        globalThis.clearTimeout(timer);
        setLoadingId((cur) => (cur === question.id ? null : cur));
      }
    },
    [explanations]
  );

  const triggerExplain = useCallback(
    async (question: QuizQuestion, courseTitle: string) => {
      const qId = question.id;

      if (explanations[qId]) {
        setOpenMap((prev) => ({ ...prev, [qId]: !prev[qId] }));
        setErrorById((prev) => ({ ...prev, [qId]: null }));
        return;
      }

      setOpenMap((prev) => ({ ...prev, [qId]: true }));
      setErrorById((prev) => ({ ...prev, [qId]: null }));

      try {
        await fetchExplanation(question, courseTitle);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Şık çözümlemesi şu anda hazırlanamadı.';
        setErrorById((prev) => ({ ...prev, [qId]: message }));
      }
    },
    [explanations, fetchExplanation]
  );

  const retryExplain = useCallback(
    async (question: QuizQuestion, courseTitle: string) => {
      const qId = question.id;
      setOpenMap((prev) => ({ ...prev, [qId]: true }));
      setErrorById((prev) => ({ ...prev, [qId]: null }));
      try {
        await fetchExplanation(question, courseTitle);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Şık çözümlemesi şu anda hazırlanamadı.';
        setErrorById((prev) => ({ ...prev, [qId]: message }));
      }
    },
    [fetchExplanation]
  );

  const toggleOpen = useCallback((questionId: string) => {
    setOpenMap((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  }, []);

  const getQuestionState = useCallback(
    (questionId: string): QuestionExplainState => ({
      explanation: explanations[questionId] || null,
      loading: loadingId === questionId,
      error: errorById[questionId] || null,
      isOpen: Boolean(openMap[questionId]),
    }),
    [explanations, loadingId, errorById, openMap]
  );

  return {
    getQuestionState,
    triggerExplain,
    retryExplain,
    toggleOpen,
  };
}
