import { BookOpen, RefreshCw } from './Icons';
import type { QuestionExplainState } from '../hooks/useQuestionExplain';
import type { QuizQuestion } from '../types';

interface TriggerProps {
  state: QuestionExplainState;
  onTrigger: () => void;
}

export function QuestionExplainTrigger({ state, onTrigger }: TriggerProps) {
  return (
    <button
      type="button"
      onClick={onTrigger}
      disabled={state.loading}
      aria-expanded={state.isOpen}
      aria-label="Soru yüklemini, doğru cevabı ve diğer şıkların neden olamayacağını göster"
      title="Soru yüklemi, doğru cevap ve diğer şıkların neden olamayacağını gör"
      className={`inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
        state.isOpen && state.explanation
          ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
          : state.loading
          ? 'border-teal-300 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200 opacity-85'
          : 'border-teal-700/35 dark:border-teal-500/40 bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-200 hover:bg-teal-50 dark:hover:bg-teal-950/60'
      }`}
    >
      {state.loading ? (
        <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
      ) : (
        <BookOpen className="w-3.5 h-3.5 shrink-0" />
      )}
      <span>
        {state.loading
          ? 'Çözümleniyor...'
          : state.isOpen && state.explanation
          ? 'Çözümlemeyi Gizle'
          : 'Şık Çözümlemesi'}
      </span>
    </button>
  );
}

interface PanelProps {
  question: QuizQuestion;
  state: QuestionExplainState;
  onRetry: () => void;
  onToggleOpen: () => void;
}

export function QuestionExplainPanel({
  question,
  state,
  onRetry,
  onToggleOpen,
}: PanelProps) {
  if (!state.isOpen && !state.loading && !state.error) {
    return null;
  }

  return (
    <div className="mt-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/45 p-3.5 sm:p-4 space-y-3 text-xs">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-700/70">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
          <span className="font-display text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
            Soru &amp; Şık Çözümlemesi
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleOpen}
          className="min-h-[30px] px-2 py-1 rounded-md text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 font-medium"
        >
          Gizle
        </button>
      </div>

      {state.loading && (
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 py-1">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-700 dark:text-teal-400 shrink-0" />
          <span>Soru yüklemi, doğru cevap ve diğer şıkların gerekçeleri hazırlanıyor...</span>
        </div>
      )}

      {state.error && (
        <div className="rounded-lg border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/35 px-3 py-2 text-rose-800 dark:text-rose-200 flex items-center justify-between gap-2">
          <span>{state.error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="px-2.5 py-1 rounded-md bg-rose-700 hover:bg-rose-800 text-white font-semibold shrink-0"
          >
            Tekrar Dene
          </button>
        </div>
      )}

      {state.explanation && (
        <div className="space-y-3 leading-relaxed">
          <div className="space-y-0.5">
            <p className="font-semibold text-amber-800 dark:text-amber-300">
              Soru Yüklemi: {state.explanation.predicate}
            </p>
            <p className="text-slate-700 dark:text-slate-200">
              {state.explanation.predicateFocus}
            </p>
          </div>

          <div className="space-y-0.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
            <p className="font-semibold text-emerald-800 dark:text-emerald-300">
              Doğru Cevap ({question.correctAnswer}) Neden Doğru?
            </p>
            <p className="text-slate-800 dark:text-slate-100">
              {state.explanation.correctReason}
            </p>
          </div>

          {state.explanation.distractors.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Diğer Şıklar Neden Olamaz?
              </p>
              <ul className="space-y-1.5">
                {state.explanation.distractors.map((d) => (
                  <li key={d.key} className="text-slate-700 dark:text-slate-300">
                    <span className="font-mono font-bold text-rose-700 dark:text-rose-300 mr-1.5">
                      {d.key})
                    </span>
                    <span>{d.reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
