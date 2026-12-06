import { useCallback, useRef, useState } from 'react';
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

const STORAGE_EXPLAIN_CACHE_KEY = 'pusula_question_explain_v1';
const MAX_LOCAL_EXPLANATIONS = 120;

function loadCachedExplanations(): Record<string, QuestionExplainData> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_EXPLAIN_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, QuestionExplainData>;
    if (!parsed || typeof parsed !== 'object') return {};
    const valid: Record<string, QuestionExplainData> = {};
    for (const [id, item] of Object.entries(parsed)) {
      if (
        item &&
        typeof item.predicate === 'string' &&
        typeof item.correctReason === 'string' &&
        Array.isArray(item.distractors)
      ) {
        valid[id] = item;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

function saveCachedExplanations(map: Record<string, QuestionExplainData>): void {
  if (typeof window === 'undefined') return;
  try {
    const entries = Object.entries(map);
    const trimmed =
      entries.length > MAX_LOCAL_EXPLANATIONS
        ? Object.fromEntries(entries.slice(entries.length - MAX_LOCAL_EXPLANATIONS))
        : map;
    window.localStorage.setItem(STORAGE_EXPLAIN_CACHE_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage quota errors
  }
}

class HttpStatusError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'HttpStatusError';
    this.status = status;
  }
}

async function readJsonSafe<T>(res: Response): Promise<T & { error?: string }> {
  const raw = await res.text();
  if (!raw) {
    throw new HttpStatusError(
      `Sunucudan boş yanıt alındı (HTTP ${res.status}).`,
      res.status
    );
  }
  try {
    return JSON.parse(raw) as T & { error?: string };
  } catch {
    throw new HttpStatusError(
      `Sunucudan geçersiz yanıt alındı (HTTP ${res.status}).`,
      res.status
    );
  }
}

async function postExplainRequest(
  question: QuizQuestion,
  courseTitle: string,
  signal: AbortSignal
): Promise<QuestionExplainData> {
  const res = await fetch(apiUrl('/api/courses/explain'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      courseTitle,
      question: question.question,
      imageAlt: question.imageAlt,
      options: question.options,
      correctAnswer: question.correctAnswer,
    }),
  });

  const data = await readJsonSafe<QuestionExplainData>(res);
  if (!res.ok) {
    throw new HttpStatusError(
      data?.error || `Şık çözümlemesi alınamadı (HTTP ${res.status}).`,
      res.status
    );
  }
  if (!data?.predicate || !data?.correctReason) {
    throw new HttpStatusError('Çözümleme içeriği eksik döndü.', 502);
  }
  return data;
}

export function useQuestionExplain() {
  const [explanations, setExplanations] = useState<Record<string, QuestionExplainData>>(() =>
    loadCachedExplanations()
  );
  const explanationsRef = useRef<Record<string, QuestionExplainData>>(explanations);
  explanationsRef.current = explanations;

  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
  const [errorById, setErrorById] = useState<Record<string, string | null>>({});
  const inflightRef = useRef<Map<string, Promise<QuestionExplainData>>>(new Map());

  const fetchExplanation = useCallback(
    async (question: QuizQuestion, courseTitle: string): Promise<QuestionExplainData> => {
      const existing = explanationsRef.current[question.id];
      if (existing) return existing;

      const inflight = inflightRef.current.get(question.id);
      if (inflight) return inflight;

      const task = (async () => {
        setLoadingMap((prev) => ({ ...prev, [question.id]: true }));
        const controller = new AbortController();
        const timer = globalThis.setTimeout(() => controller.abort(), 40000);
        try {
          let data: QuestionExplainData;
          try {
            data = await postExplainRequest(question, courseTitle, controller.signal);
          } catch (firstErr) {
            const isTransientHttp =
              firstErr instanceof HttpStatusError &&
              (firstErr.status === 502 || firstErr.status === 503 || firstErr.status === 504);
            const isNetworkErr = firstErr instanceof TypeError;
            if (!controller.signal.aborted && (isTransientHttp || isNetworkErr)) {
              await new Promise((r) => globalThis.setTimeout(r, 350));
              data = await postExplainRequest(question, courseTitle, controller.signal);
            } else {
              throw firstErr;
            }
          }

          setExplanations((prev) => {
            const next = { ...prev, [question.id]: data };
            explanationsRef.current = next;
            saveCachedExplanations(next);
            return next;
          });
          return data;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            throw new Error('Şık çözümlemesi zaman aşımına uğradı, lütfen tekrar deneyin.');
          }
          if (err instanceof TypeError) {
            throw new Error(
              'Sunucuya bağlanılamadı, internet bağlantınızı kontrol edip tekrar deneyin.'
            );
          }
          throw err;
        } finally {
          globalThis.clearTimeout(timer);
          inflightRef.current.delete(question.id);
          setLoadingMap((prev) => {
            if (!prev[question.id]) return prev;
            const next = { ...prev };
            delete next[question.id];
            return next;
          });
        }
      })();

      inflightRef.current.set(question.id, task);
      return task;
    },
    []
  );

  const triggerExplain = useCallback(
    async (question: QuizQuestion, courseTitle: string) => {
      const qId = question.id;

      if (explanationsRef.current[qId]) {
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
    [fetchExplanation]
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
      loading: Boolean(loadingMap[questionId]),
      error: errorById[questionId] || null,
      isOpen: Boolean(openMap[questionId]),
    }),
    [explanations, loadingMap, errorById, openMap]
  );

  return {
    getQuestionState,
    triggerExplain,
    retryExplain,
    toggleOpen,
  };
}
