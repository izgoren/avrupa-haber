import { Pause, Play, RefreshCw, RotateCcw, Square, Volume2 } from './Icons';
import type { QuestionAudioState, TtsVoiceName } from '../hooks/useQuestionAudioExplain';
import type { QuizQuestion } from '../types';

interface TriggerProps {
  state: QuestionAudioState;
  onTrigger: () => void;
}

export function QuestionAudioExplainTrigger({ state, onTrigger }: TriggerProps) {
  const isBusy = state.loadingExplain || state.loadingAudio;

  return (
    <button
      type="button"
      onClick={onTrigger}
      disabled={isBusy}
      aria-label={
        state.isPlaying
          ? 'Sesli açıklamayı duraklat'
          : 'Soruyu analiz et, doğru cevabı ve diğer şıkların neden olamayacağını sesli dinle'
      }
      title="Soru yüklemini, doğru cevabı ve diğer şıkların neden olamayacağını doğal sesle dinle"
      className={`inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
        state.isPlaying
          ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
          : isBusy
          ? 'border-teal-300 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200 opacity-85'
          : 'border-teal-700/35 dark:border-teal-500/40 bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-200 hover:bg-teal-50 dark:hover:bg-teal-950/60'
      }`}
    >
      {isBusy ? (
        <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
      ) : state.isPlaying ? (
        <Pause className="w-3.5 h-3.5 shrink-0" />
      ) : state.isActiveAudio && state.hasAudio ? (
        <Play className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <Volume2 className="w-3.5 h-3.5 shrink-0" />
      )}
      <span>
        {state.loadingExplain
          ? 'Çözümleniyor...'
          : state.loadingAudio
          ? 'Sesleniyor...'
          : state.isPlaying
          ? 'Duraklat'
          : state.explanation
          ? 'Sesli Dinle'
          : 'Sesli Açıkla'}
      </span>
    </button>
  );
}

interface PanelProps {
  question: QuizQuestion;
  state: QuestionAudioState;
  onTrigger: () => void;
  onReplay: () => void;
  onStop: () => void;
  onToggleOpen: () => void;
  onChangeRate: (rate: 1 | 1.2) => void;
  onChangeVoice: (voice: TtsVoiceName) => void;
}

export function QuestionAudioExplainPanel({
  question,
  state,
  onTrigger,
  onReplay,
  onStop,
  onToggleOpen,
  onChangeRate,
  onChangeVoice,
}: PanelProps) {
  if (!state.isOpen && !state.loadingExplain && !state.error) {
    return null;
  }

  return (
    <div className="mt-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/45 p-3.5 sm:p-4 space-y-3 text-xs">
      {/* Header & Voice Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-700/70">
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
          <span className="font-display text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
            Sesli Soru &amp; Şık Çözümlemesi
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {state.explanation && (
            <>
              <button
                type="button"
                onClick={onTrigger}
                disabled={state.loadingAudio}
                className="min-h-[30px] px-2.5 py-1 rounded-md border border-teal-700/35 bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-200 hover:bg-teal-50 dark:hover:bg-teal-950/60 font-semibold inline-flex items-center gap-1 transition-colors"
              >
                {state.loadingAudio ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : state.isPlaying ? (
                  <Pause className="w-3 h-3" />
                ) : (
                  <Play className="w-3 h-3" />
                )}
                <span>{state.isPlaying ? 'Duraklat' : 'Dinle'}</span>
              </button>

              {state.isActiveAudio && (
                <button
                  type="button"
                  onClick={onStop}
                  aria-label="Sesi tamamen durdur"
                  className="min-h-[30px] px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold inline-flex items-center gap-1"
                >
                  <Square className="w-3 h-3" />
                  <span>Durdur</span>
                </button>
              )}

              <button
                type="button"
                onClick={onReplay}
                disabled={state.loadingAudio}
                title="Baştan dinle"
                className="min-h-[30px] px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Baştan</span>
              </button>

              <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
                {([1, 1.2] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onChangeRate(r)}
                    className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors ${
                      state.playbackRate === r
                        ? 'bg-teal-700 text-white dark:bg-teal-600'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {r === 1 ? '1x' : '1.2x'}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
                {(
                  [
                    { id: 'Kore', label: 'Kadın' },
                    { id: 'Charon', label: 'Erkek' },
                  ] as const
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onChangeVoice(v.id)}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                      state.voiceName === v.id
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </>
          )}

          <button
            type="button"
            onClick={onToggleOpen}
            className="min-h-[30px] px-2 py-1 rounded-md text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 font-medium"
          >
            Gizle
          </button>
        </div>
      </div>

      {state.loadingExplain && (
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
            onClick={onReplay}
            className="px-2.5 py-1 rounded-md bg-rose-700 hover:bg-rose-800 text-white font-semibold shrink-0"
          >
            Tekrar Dene
          </button>
        </div>
      )}

      {state.explanation && (
        <div className="space-y-3 leading-relaxed">
          {/* Soru Yüklemi */}
          <div className="space-y-0.5">
            <p className="font-semibold text-amber-800 dark:text-amber-300">
              Soru Yüklemi: {state.explanation.predicate}
            </p>
            <p className="text-slate-700 dark:text-slate-200">
              {state.explanation.predicateFocus}
            </p>
          </div>

          {/* Doğru Cevap */}
          <div className="space-y-0.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
            <p className="font-semibold text-emerald-800 dark:text-emerald-300">
              Doğru Cevap ({question.correctAnswer}) Neden Doğru?
            </p>
            <p className="text-slate-800 dark:text-slate-100">
              {state.explanation.correctReason}
            </p>
          </div>

          {/* Diğer Şıklar Neden Olamaz */}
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

          {state.loadingAudio && (
            <p className="text-[11px] text-teal-700 dark:text-teal-300 flex items-center gap-1.5 pt-1">
              <RefreshCw className="w-3 h-3 animate-spin shrink-0" />
              <span>Doğal seslendirme hazırlanıyor, birazdan otomatik çalacak...</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
