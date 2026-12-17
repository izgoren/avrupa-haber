import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  MessageCircle,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from './Icons';
import { DR_MAC_SPEAKING_GUIDES } from '../data/drMacSpeakingTips';
import type { DrMacDeckVariant } from '../utils/drMacVectorStore';

type CoachSubTab = 'sesli' | 'ipuclari';

interface VoiceTurn {
  id: string;
  transcript: string;
  replyTarget: string;
  replyTurkish: string;
  tip: string;
  followUpQuestion: string;
  createdAt: number;
}

interface DrMacVoiceCoachProps {
  variant: DrMacDeckVariant;
  voiceSpeed: 'slow' | 'normal';
  onChangeVoiceSpeed: (speed: 'slow' | 'normal') => void;
  onUnlockAudio: () => void;
  onStopAudio: () => void;
  onSpeakText: (text: string, lang: 'target' | 'tr') => void;
  speakingLang: 'target' | 'tr' | null;
  loadingVoiceLang: 'target' | 'tr' | null;
}

const MAX_RECORD_SECONDS = 30;

function pickBestRecordingMime(): string {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // ignore unsupported check
    }
  }
  return '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Ses verisi okunamadı.'));
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.readAsDataURL(blob);
  });
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function DrMacVoiceCoach({
  variant,
  voiceSpeed,
  onChangeVoiceSpeed,
  onUnlockAudio,
  onStopAudio,
  onSpeakText,
  speakingLang,
  loadingVoiceLang,
}: DrMacVoiceCoachProps) {
  const isArabic = variant === 'dr-mac-2';
  const guide = useMemo(() => DR_MAC_SPEAKING_GUIDES[variant], [variant]);

  const [subTab, setSubTab] = useState<CoachSubTab>('sesli');
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [textInput, setTextInput] = useState('');
  const [autoSpeakReply, setAutoSpeakReply] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const cancelRecordingRef = useRef(false);
  const recordTimerRef = useRef<number | null>(null);
  const turnsEndRef = useRef<HTMLDivElement | null>(null);

  // Reset conversation when switching between Dr.Mac1 and Dr.Mac2
  useEffect(() => {
    setTurns([]);
    setErrorMsg(null);
    setTextInput('');
  }, [variant]);

  const cleanupMediaResources = useCallback(() => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    setIsRecording(false);
    setRecordSeconds(0);
  }, []);

  useEffect(() => {
    return () => {
      cancelRecordingRef.current = true;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      cleanupMediaResources();
    };
  }, [cleanupMediaResources]);

  const sendVoiceQuestion = useCallback(
    async (payload: { text?: string; audioBase64?: string; audioMimeType?: string }) => {
      setIsSending(true);
      setErrorMsg(null);
      try {
        const history = turns.slice(-3).flatMap((t) => [
          { role: 'user', text: t.transcript },
          { role: 'assistant', text: t.replyTarget },
        ]);

        const res = await fetch('/api/drmac/voice-qa', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lang: isArabic ? 'ar' : 'en',
            text: payload.text,
            audioBase64: payload.audioBase64,
            audioMimeType: payload.audioMimeType,
            history,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          transcript?: string;
          replyTarget?: string;
          replyTurkish?: string;
          tip?: string;
          followUpQuestion?: string;
        };

        if (!res.ok || !data.replyTarget) {
          throw new Error(data.error || 'Sesli yanıt alınamadı. Lütfen tekrar deneyin.');
        }

        const nextTurn: VoiceTurn = {
          id: `vt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          transcript: data.transcript || payload.text || 'Sesli soru',
          replyTarget: data.replyTarget,
          replyTurkish: data.replyTurkish || '',
          tip: data.tip || '',
          followUpQuestion: data.followUpQuestion || '',
          createdAt: Date.now(),
        };

        setTurns((prev) => [...prev, nextTurn]);

        if (autoSpeakReply) {
          onSpeakText(nextTurn.replyTarget, 'target');
        }

        window.setTimeout(() => {
          turnsEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }, 120);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Sesli soru gönderilemedi. Lütfen tekrar deneyin.';
        setErrorMsg(msg);
      } finally {
        setIsSending(false);
      }
    },
    [turns, isArabic, autoSpeakReply, onSpeakText]
  );

  const stopRecording = useCallback(
    (shouldCancel = false) => {
      cancelRecordingRef.current = shouldCancel;
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          cleanupMediaResources();
        }
      } else {
        cleanupMediaResources();
      }
    },
    [cleanupMediaResources]
  );

  const startRecording = useCallback(async () => {
    if (isSending || isRecording) return;
    onUnlockAudio();
    onStopAudio();
    setErrorMsg(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setErrorMsg(
        'Bu tarayıcı mikrofon kaydını desteklemiyor. Aşağıdaki kutudan yazarak sorup sesli cevap alabilirsiniz.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      mediaStreamRef.current = stream;
      chunksRef.current = [];
      cancelRecordingRef.current = false;

      const mimeType = pickBestRecordingMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onerror = () => {
        cleanupMediaResources();
        setErrorMsg('Mikrofon kaydı sırasında hata oluştu. Lütfen tekrar deneyin.');
      };

      recorder.onstop = async () => {
        const wasCancelled = cancelRecordingRef.current;
        const recordedType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: recordedType });
        chunksRef.current = [];
        cleanupMediaResources();

        if (wasCancelled) return;
        if (blob.size < 600) {
          setErrorMsg('Ses kaydı çok kısa kaldı. Mikrofona basıp cümlenizi netçe söyleyin.');
          return;
        }

        try {
          const base64 = await blobToBase64(blob);
          await sendVoiceQuestion({
            audioBase64: base64,
            audioMimeType: recordedType.split(';')[0] || 'audio/webm',
          });
        } catch {
          setErrorMsg('Ses kaydı işlenemedi. Lütfen tekrar deneyin.');
        }
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);

      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((prev) => {
          const next = prev + 1;
          if (next >= MAX_RECORD_SECONDS) {
            stopRecording(false);
          }
          return next;
        });
      }, 1000);
    } catch (err) {
      cleanupMediaResources();
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMsg(
          'Mikrofon izni verilmedi. Tarayıcı ayarlarından mikrofon izni açabilir veya yazarak sorup sesli cevap alabilirsiniz.'
        );
      } else if (name === 'NotFoundError') {
        setErrorMsg('Cihazda aktif mikrofon bulunamadı. Aşağıdan yazarak sorabilirsiniz.');
      } else {
        setErrorMsg('Mikrofon başlatılamadı. Lütfen tekrar deneyin veya yazarak sorun.');
      }
    }
  }, [
    isSending,
    isRecording,
    onUnlockAudio,
    onStopAudio,
    cleanupMediaResources,
    sendVoiceQuestion,
    stopRecording,
  ]);

  const handleTextSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const trimmed = textInput.trim();
      if (!trimmed || isSending || isRecording) return;
      onUnlockAudio();
      onStopAudio();
      setTextInput('');
      void sendVoiceQuestion({ text: trimmed });
    },
    [textInput, isSending, isRecording, onUnlockAudio, onStopAudio, sendVoiceQuestion]
  );

  const handleAskStarter = useCallback(
    (promptText: string) => {
      if (isSending || isRecording) return;
      onUnlockAudio();
      onStopAudio();
      setSubTab('sesli');
      void sendVoiceQuestion({ text: promptText });
    },
    [isSending, isRecording, onUnlockAudio, onStopAudio, sendVoiceQuestion]
  );

  const isAudioBusy = Boolean(speakingLang || loadingVoiceLang);

  return (
    <div className="w-full max-w-4xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4 pb-safe">
      {/* Header & Sub-Tabs */}
      <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider opacity-70">
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{isArabic ? 'Dr.Mac2 · Arapça' : 'Dr.Mac1 · İngilizce'} Konuşma Koçu</span>
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight">
              {guide.title}
            </h1>
            <p className="font-serif text-xs sm:text-sm opacity-80 leading-relaxed">
              {guide.subtitle}
            </p>
          </div>
        </div>

        {/* Sub-Tab Switcher + Speed & Auto-Voice Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSubTab('sesli')}
              className={`min-h-[38px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                subTab === 'sesli' ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              <Mic className="w-3.5 h-3.5 shrink-0" />
              <span>Sesli Sor &amp; Cevap Al</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('ipuclari')}
              className={`min-h-[38px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                subTab === 'ipuclari' ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Konuşma İpuçları ({guide.tips.length})</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeVoiceSpeed(voiceSpeed === 'slow' ? 'normal' : 'slow')}
              className="min-h-[34px] px-2.5 rounded-xl border kindle-btn-secondary text-xs font-semibold cursor-pointer"
              title="Sesli yanıt hızını değiştir"
            >
              Hız: {voiceSpeed === 'slow' ? 'Yavaş' : 'Normal'}
            </button>

            <button
              type="button"
              onClick={() => setAutoSpeakReply((v) => !v)}
              className={`min-h-[34px] px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                autoSpeakReply ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
              title="Cevap gelince otomatik sesli oku"
            >
              {autoSpeakReply ? (
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>Sesli Cevap</span>
            </button>
          </div>
        </div>
      </section>

      {/* SUB-TAB 1: SESLİ SOR & SESLİ CEVAP AL */}
      {subTab === 'sesli' && (
        <div className="space-y-3.5">
          {/* Primary Voice Control Card */}
          <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={() => void startRecording()}
                    disabled={isSending}
                    className="flex-1 sm:flex-initial min-h-[52px] px-5 rounded-2xl border kindle-btn-primary text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Mic className="w-5 h-5 shrink-0" />
                    <span>{isSending ? 'Yanıt Hazırlanıyor...' : 'Mikrofona Bas ve Sor'}</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => stopRecording(false)}
                      className="flex-1 sm:flex-initial min-h-[52px] px-5 rounded-2xl border border-rose-600 bg-rose-600 hover:bg-rose-700 text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Square className="w-4 h-4 shrink-0 fill-current" />
                      <span>Durdur ve Gönder ({formatSeconds(recordSeconds)})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => stopRecording(true)}
                      aria-label="Kaydı iptal et"
                      className="min-h-[52px] px-3.5 rounded-2xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <MicOff className="w-4 h-4 shrink-0" />
                      <span>İptal</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                {isAudioBusy && (
                  <button
                    type="button"
                    onClick={onStopAudio}
                    className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 shrink-0" />
                    <span>Sesi Durdur</span>
                  </button>
                )}

                {turns.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onStopAudio();
                      setTurns([]);
                      setErrorMsg(null);
                    }}
                    className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>Yeni Sohbet</span>
                  </button>
                )}
              </div>
            </div>

            {isRecording && (
              <div className="rounded-xl border border-rose-300/70 bg-rose-50/80 text-rose-900 px-3.5 py-2.5 text-xs sm:text-sm font-serif flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse shrink-0" />
                  Dinliyorum... Türkçe veya {guide.langName} sorunuzu söyleyin, bitince “Durdur ve
                  Gönder”e basın.
                </span>
                <span className="font-mono text-xs tabular-nums shrink-0">
                  {formatSeconds(recordSeconds)} / {formatSeconds(MAX_RECORD_SECONDS)}
                </span>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 text-rose-900 px-3.5 py-2.5 text-xs sm:text-sm font-serif">
                {errorMsg}
              </div>
            )}

            {/* Optional Text Ask Bar */}
            <form onSubmit={handleTextSubmit} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                disabled={isSending || isRecording}
                placeholder={`Veya yazarak sorun (Türkçe / ${guide.langName})...`}
                maxLength={350}
                className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 font-serif text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-600 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!textInput.trim() || isSending || isRecording}
                aria-label="Soruyu gönder"
                className="min-h-[42px] px-4 rounded-xl border kindle-btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Sor</span>
              </button>
            </form>

            {/* Quick Starter Prompts when conversation is empty */}
            {turns.length === 0 && (
              <div className="space-y-1.5 pt-1 border-t border-current/10">
                <p className="text-[11px] font-semibold uppercase tracking-wider opacity-65">
                  Hızlı Başlangıç Soruları (Dokun, Sesli Cevap Dinle)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {guide.starters.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      disabled={isSending || isRecording}
                      onClick={() => handleAskStarter(st.promptText)}
                      className="text-left rounded-xl border kindle-btn-secondary px-3 py-2.5 space-y-0.5 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <span className="block font-serif text-xs sm:text-sm font-bold leading-snug">
                        {st.label}
                      </span>
                      <span className="block text-[11px] opacity-70">{st.hintTurkish}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Conversation History */}
          {turns.length > 0 && (
            <div className="space-y-3">
              {turns.map((turn, idx) => (
                <article
                  key={turn.id}
                  className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3"
                >
                  {/* User Question */}
                  <div className="rounded-xl border border-current/12 px-3.5 py-2.5 space-y-1">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-60">
                      Sorunuz #{idx + 1}
                    </span>
                    <p className="font-serif text-sm font-semibold leading-relaxed">
                      {turn.transcript}
                    </p>
                  </div>

                  {/* Coach Spoken Reply */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider opacity-65">
                        Sesli Cevap ({guide.langName})
                      </span>
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onUnlockAudio();
                            onSpeakText(turn.replyTarget, 'target');
                          }}
                          className="min-h-[34px] px-3 rounded-xl border kindle-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{guide.langCode} Dinle</span>
                        </button>
                        {turn.replyTurkish && (
                          <button
                            type="button"
                            onClick={() => {
                              onUnlockAudio();
                              onSpeakText(turn.replyTurkish, 'tr');
                            }}
                            className="min-h-[34px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5 shrink-0" />
                            <span>TR Dinle</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <p
                      dir={guide.isRtl ? 'rtl' : 'ltr'}
                      className={`font-serif font-bold leading-relaxed ${
                        guide.isRtl ? 'text-xl sm:text-2xl text-right' : 'text-lg sm:text-xl'
                      }`}
                    >
                      {turn.replyTarget}
                    </p>

                    {turn.replyTurkish && (
                      <p className="font-serif text-xs sm:text-sm leading-relaxed opacity-85">
                        {turn.replyTurkish}
                      </p>
                    )}

                    {turn.tip && (
                      <div className="rounded-xl border border-amber-300/70 bg-amber-50/80 text-amber-950 px-3 py-2 text-xs font-serif leading-relaxed">
                        <strong className="font-bold">Konuşma İpucu:</strong> {turn.tip}
                      </div>
                    )}

                    {turn.followUpQuestion && (
                      <div className="pt-2 border-t border-current/10 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0 space-y-0.5">
                          <span className="block text-[11px] font-semibold uppercase tracking-wider opacity-60">
                            Devam Sorusu (Cevaplamak için mikrofona basın)
                          </span>
                          <p
                            dir={guide.isRtl ? 'rtl' : 'ltr'}
                            className={`font-serif font-semibold ${
                              guide.isRtl ? 'text-base sm:text-lg' : 'text-sm'
                            }`}
                          >
                            {turn.followUpQuestion}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onUnlockAudio();
                            onSpeakText(turn.followUpQuestion, 'target');
                          }}
                          className="min-h-[34px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Dinle</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
              <div ref={turnsEndRef} />
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: EN İYİ KONUŞMA İPUÇLARI */}
      {subTab === 'ipuclari' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {guide.tips.map((tip) => (
            <article
              key={tip.id}
              className="kindle-page rounded-2xl border p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-lg border border-current/15 text-[11px] font-bold">
                    {tip.tag}
                  </span>
                </div>
                <h2 className="font-serif text-base font-bold leading-snug">{tip.title}</h2>
                <p className="font-serif text-xs sm:text-sm leading-relaxed opacity-85">
                  {tip.summary}
                </p>
              </div>

              <div className="rounded-xl border border-current/12 p-3 space-y-2">
                <p
                  dir={guide.isRtl ? 'rtl' : 'ltr'}
                  className={`font-serif font-bold leading-snug ${
                    guide.isRtl ? 'text-lg text-right' : 'text-sm'
                  }`}
                >
                  {tip.exampleTarget}
                </p>
                <p className="font-serif text-xs opacity-75">{tip.exampleTurkish}</p>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onUnlockAudio();
                      onSpeakText(tip.exampleTarget, 'target');
                    }}
                    className="min-h-[32px] px-2.5 rounded-lg border kindle-btn-primary text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{guide.langCode} Dinle</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUnlockAudio();
                      onSpeakText(tip.exampleTurkish, 'tr');
                    }}
                    className="min-h-[32px] px-2.5 rounded-lg border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    <span>TR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleAskStarter(
                        `"${tip.exampleTarget}" kalıbıyla kısa bir konuşma pratiği yapalım.`
                      )
                    }
                    className="min-h-[32px] px-2.5 rounded-lg border kindle-btn-secondary text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ml-auto"
                  >
                    <Mic className="w-3.5 h-3.5 shrink-0" />
                    <span>Pratik Yap</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
