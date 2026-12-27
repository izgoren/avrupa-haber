import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  MessageCircle,
  Pause,
  Play,
  Trash2,
  Volume2,
  X,
} from './Icons';
import {
  DR_MAC_BUILTIN_DIALOGUES,
  formatDialogueText,
  loadCustomDialogues,
  loadDialogueNames,
  loadDoneDialogues,
  saveCustomDialogues,
  saveDialogueNames,
  saveDoneDialogues,
  type DrMacDialogue,
  type DrMacDialogueLine,
} from '../data/drMacDialogues';
import {
  DR_MAC_ARABIC_BUILTIN_DIALOGUES,
  formatArabicDialogueText,
  loadArabicDialogueNames,
  loadCustomArabicDialogues,
  loadDoneArabicDialogues,
  saveArabicDialogueNames,
  saveCustomArabicDialogues,
  saveDoneArabicDialogues,
  type DrMacArabicDialogue,
} from '../data/drMacArabicDialogues';
import type { DrMacDeckVariant } from '../utils/drMacVectorStore';

type PracticeRole = 'all' | 'A' | 'B';

interface DrMacDialoguesTabProps {
  variant?: DrMacDeckVariant;
}

type UnifiedDialogue = DrMacDialogue | DrMacArabicDialogue;

export function DrMacDialoguesTab({ variant = 'dr-mac' }: DrMacDialoguesTabProps) {
  const isArabic = variant === 'dr-mac-2';
  const builtinDialogues: UnifiedDialogue[] = isArabic
    ? DR_MAC_ARABIC_BUILTIN_DIALOGUES
    : DR_MAC_BUILTIN_DIALOGUES;

  const initialNames = useMemo(
    () => (isArabic ? loadArabicDialogueNames() : loadDialogueNames()),
    [isArabic]
  );
  const [customDialogues, setCustomDialogues] = useState<UnifiedDialogue[]>(() =>
    isArabic ? loadCustomArabicDialogues() : loadCustomDialogues()
  );
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>(() =>
    isArabic ? loadDoneArabicDialogues() : loadDoneDialogues()
  );
  const [selectedId, setSelectedId] = useState<string>(builtinDialogues[0].id);
  const [nameA, setNameA] = useState<string>(initialNames.nameA);
  const [nameB, setNameB] = useState<string>(initialNames.nameB);
  const [hideTurkish, setHideTurkish] = useState<boolean>(false);
  const [practiceRole, setPracticeRole] = useState<PracticeRole>('all');
  const [revealedRoleLines, setRevealedRoleLines] = useState<Record<number, boolean>>({});
  const [speechRate, setSpeechRate] = useState<0.65 | 1>(1);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [readingAll, setReadingAll] = useState<boolean>(false);
  const [addFormOpen, setAddFormOpen] = useState<boolean>(false);

  // Add-dialogue form state
  const [formWeek, setFormWeek] = useState<string>('4');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formLines, setFormLines] = useState<string>('');

  const cancelReadingRef = useRef<boolean>(false);

  useEffect(() => {
    const names = isArabic ? loadArabicDialogueNames() : loadDialogueNames();
    setNameA(names.nameA);
    setNameB(names.nameB);
    setCustomDialogues(isArabic ? loadCustomArabicDialogues() : loadCustomDialogues());
    setDoneMap(isArabic ? loadDoneArabicDialogues() : loadDoneDialogues());
    setSelectedId(
      (isArabic ? DR_MAC_ARABIC_BUILTIN_DIALOGUES : DR_MAC_BUILTIN_DIALOGUES)[0].id
    );
    setRevealedRoleLines({});
  }, [isArabic]);

  const allDialogues = useMemo<UnifiedDialogue[]>(
    () => [...builtinDialogues, ...customDialogues],
    [builtinDialogues, customDialogues]
  );

  const weeklyDialogues = useMemo(
    () =>
      builtinDialogues
        .filter((d) => d.group === 'haftalik')
        .sort((a, b) => a.week - b.week),
    [builtinDialogues]
  );

  const cumulativeDialogues = useMemo(
    () => builtinDialogues.filter((d) => d.group === 'kumulatif'),
    [builtinDialogues]
  );

  const activeDialogue = useMemo<UnifiedDialogue>(
    () => allDialogues.find((d) => d.id === selectedId) || allDialogues[0],
    [allDialogues, selectedId]
  );

  const resolvedLines = useMemo(
    () =>
      activeDialogue.lines.map((line) => {
        const fmt = isArabic ? formatArabicDialogueText : formatDialogueText;
        const translitRaw = 'translit' in line ? line.translit : undefined;
        return {
          speaker: line.speaker,
          en: fmt(line.en, nameA, nameB),
          translit: translitRaw ? fmt(translitRaw, nameA, nameB) : undefined,
          tr: fmt(line.tr, nameA, nameB),
        };
      }),
    [activeDialogue, nameA, nameB, isArabic]
  );

  useEffect(() => {
    if (isArabic) saveArabicDialogueNames(nameA, nameB);
    else saveDialogueNames(nameA, nameB);
  }, [nameA, nameB, isArabic]);

  const stopSpeech = () => {
    cancelReadingRef.current = true;
    setReadingAll(false);
    setActiveLineIdx(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakSingleLine = (text: string, lineIndex: number) => {
    stopSpeech();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    cancelReadingRef.current = false;
    setActiveLineIdx(lineIndex);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = isArabic ? 'ar-SA' : 'en-US';
    u.rate = speechRate;
    u.onend = () => setActiveLineIdx(null);
    u.onerror = () => setActiveLineIdx(null);
    window.speechSynthesis.speak(u);
  };

  const speakAllLines = () => {
    if (readingAll) {
      stopSpeech();
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    stopSpeech();
    cancelReadingRef.current = false;
    setReadingAll(true);

    const lines = resolvedLines;
    const playAt = (idx: number) => {
      if (cancelReadingRef.current || idx >= lines.length) {
        setReadingAll(false);
        setActiveLineIdx(null);
        return;
      }
      setActiveLineIdx(idx);
      const u = new SpeechSynthesisUtterance(lines[idx].en);
      u.lang = isArabic ? 'ar-SA' : 'en-US';
      u.rate = speechRate;
      u.onend = () => {
        if (!cancelReadingRef.current) {
          window.setTimeout(() => playAt(idx + 1), 420);
        }
      };
      u.onerror = () => {
        setReadingAll(false);
        setActiveLineIdx(null);
      };
      window.speechSynthesis.speak(u);
    };

    playAt(0);
  };

  const toggleDone = (id: string) => {
    setDoneMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (isArabic) saveDoneArabicDialogues(next);
      else saveDoneDialogues(next);
      return next;
    });
  };

  const handleSelectDialogue = (id: string) => {
    stopSpeech();
    setSelectedId(id);
    setRevealedRoleLines({});
  };

  const handleAddDialogue = () => {
    const title = formTitle.trim();
    if (!title) return;

    const parsedLines: DrMacDialogueLine[] = formLines
      .split('\n')
      .map((row) => row.trim())
      .filter(Boolean)
      .map((row, idx) => {
        let speaker: 'A' | 'B' = idx % 2 === 0 ? 'A' : 'B';
        let clean = row;
        if (/^[Aa]\s*:/.test(clean)) {
          speaker = 'A';
          clean = clean.replace(/^[Aa]\s*:\s*/, '');
        } else if (/^[Bb]\s*:/.test(clean)) {
          speaker = 'B';
          clean = clean.replace(/^[Bb]\s*:\s*/, '');
        }
        const [enPart, ...trParts] = clean.split('|');
        return {
          speaker,
          en: (enPart || '').trim(),
          tr: trParts.join('|').trim(),
        };
      })
      .filter((l) => l.en.length > 0);

    if (parsedLines.length === 0) return;

    const weekNum = Math.max(1, Math.min(50, Number(formWeek) || 4));
    const newDialogue: DrMacDialogue = {
      id: `dialogue-custom-${Date.now()}`,
      week: weekNum,
      group: 'ozel',
      badge: `${weekNum}. Hafta · Eklenen`,
      title,
      subtitle: `${weekNum}. Hafta özel telefon diyalogu`,
      lines: parsedLines,
      isCustom: true,
    };

    const next = [...customDialogues, newDialogue];
    setCustomDialogues(next);
    if (isArabic) saveCustomArabicDialogues(next as DrMacArabicDialogue[]);
    else saveCustomDialogues(next as DrMacDialogue[]);
    handleSelectDialogue(newDialogue.id);
    setAddFormOpen(false);
    setFormTitle('');
    setFormLines('');
    setFormWeek(String(Math.min(50, weekNum + 1)));
  };

  const handleDeleteCustomDialogue = (id: string) => {
    stopSpeech();
    const next = customDialogues.filter((d) => d.id !== id);
    setCustomDialogues(next);
    if (isArabic) saveCustomArabicDialogues(next as DrMacArabicDialogue[]);
    else saveCustomDialogues(next as DrMacDialogue[]);
    if (selectedId === id) {
      setSelectedId(builtinDialogues[0].id);
    }
  };

  const doneCount = allDialogues.filter((d) => doneMap[d.id]).length;
  const isDone = Boolean(doneMap[activeDialogue.id]);
  const displayNameA = nameA.trim() || (isArabic ? 'Ahmed' : 'Fatma');
  const displayNameB = nameB.trim() || (isArabic ? 'Hüseyin' : 'Seher');

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 pb-safe">
      {/* Top Bar: Grouped Dialogue Selector + Add Button */}
      <section className="kindle-page rounded-2xl border p-3.5 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <MessageCircle className="w-5 h-5 text-teal-700 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-serif text-base sm:text-lg font-bold leading-tight truncate">
                Haftalık Telefon Diyalogları
              </h2>
              <p className="text-[11px] sm:text-xs opacity-65 tabular-nums">
                {allDialogues.length} diyalog · {doneCount} ezberlendi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <select
              aria-label="Diyalog seç"
              value={activeDialogue.id}
              onChange={(e) => handleSelectDialogue(e.target.value)}
              className="kindle-btn-secondary h-9 px-2.5 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-700 max-w-[240px] sm:max-w-[300px]"
            >
              <optgroup label="Kümülatif Diyalog">
                {cumulativeDialogues.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.badge} — {d.title}
                    {doneMap[d.id] ? ' ✓' : ''}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Haftalık Diyaloglar">
                {weeklyDialogues.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.week}. Hafta — {d.title}
                    {doneMap[d.id] ? ' ✓' : ''}
                  </option>
                ))}
              </optgroup>
              {customDialogues.length > 0 && (
                <optgroup label="Eklediklerim">
                  {customDialogues.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.week}. Hafta — {d.title}
                      {doneMap[d.id] ? ' ✓' : ''}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>

            <button
              type="button"
              onClick={() => setAddFormOpen((prev) => !prev)}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                addFormOpen ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              {addFormOpen ? 'Kapat' : '+ Diyalog Ekle'}
            </button>
          </div>
        </div>

        {/* Add Custom Dialogue Form */}
        {addFormOpen && (
          <div className="rounded-xl border border-current/15 bg-current/[0.02] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-serif text-sm font-bold">Yeni Hafta Diyalogu Ekle</span>
              <button
                type="button"
                onClick={() => setAddFormOpen(false)}
                aria-label="Formu kapat"
                className="w-7 h-7 rounded-lg flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <label className="space-y-1">
                <span className="block text-[11px] font-mono font-bold opacity-70">Hafta</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={formWeek}
                  onChange={(e) => setFormWeek(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-semibold"
                />
              </label>
              <label className="space-y-1 sm:col-span-3">
                <span className="block text-[11px] font-mono font-bold opacity-70">Diyalog Başlığı</span>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Örn: 4. Hafta — Nerelisin? Diyalogu"
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-semibold"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="block text-[11px] font-mono font-bold opacity-70">
                Satırlar (her satıra &quot;A: İngilizce | Türkçe&quot; veya &quot;B: İngilizce | Türkçe&quot;)
              </span>
              <textarea
                rows={4}
                value={formLines}
                onChange={(e) => setFormLines(e.target.value)}
                placeholder={'A: Where are you from? | Nerelisin?\nB: I am from Bursa. And you? | Bursalıyım. Ya sen?'}
                className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-mono leading-relaxed"
              />
            </label>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddDialogue}
                disabled={!formTitle.trim() || !formLines.trim()}
                className="kindle-btn-primary h-9 px-4 rounded-xl text-xs font-bold disabled:opacity-45 cursor-pointer"
              >
                Diyalogu Kaydet
              </button>
            </div>
          </div>
        )}

        {/* Editable Participant Names + Role Rehearsal Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="block text-[11px] font-mono font-bold opacity-70">A Kişisi Adı</span>
              <input
                type="text"
                value={nameA}
                onChange={(e) => setNameA(e.target.value)}
                placeholder={isArabic ? 'Ahmed' : 'Fatma'}
                className="w-full h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-mono font-bold opacity-70">B Kişisi Adı</span>
              <input
                type="text"
                value={nameB}
                onChange={(e) => setNameB(e.target.value)}
                placeholder={isArabic ? 'Hüseyin' : 'Seher'}
                className="w-full h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </label>
          </div>

          <div className="space-y-1">
            <span className="block text-[11px] font-mono font-bold opacity-70">
              Rol Pratiği (Kendi satırlarını gizle ve ezberden söyle)
            </span>
            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl border border-current/15 bg-current/[0.03] h-9">
              {(
                [
                  { id: 'all' as const, label: 'Tümü Açık' },
                  { id: 'A' as const, label: `Ben: ${displayNameA}` },
                  { id: 'B' as const, label: `Ben: ${displayNameB}` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPracticeRole(item.id);
                    setRevealedRoleLines({});
                  }}
                  className={`rounded-lg text-[11px] font-bold transition-colors truncate px-1.5 cursor-pointer ${
                    practiceRole === item.id ? 'kindle-btn-active' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Active Dialogue Card */}
      <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
              {activeDialogue.badge}
            </span>
            <h3 className="font-serif text-lg sm:text-2xl font-bold leading-snug">
              {activeDialogue.title}
            </h3>
            <p className="text-xs sm:text-sm opacity-75">{activeDialogue.subtitle}</p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => toggleDone(activeDialogue.id)}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isDone
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'kindle-btn-secondary'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{isDone ? 'Ezberlendi' : 'Ezberledim'}</span>
            </button>

            {activeDialogue.isCustom && (
              <button
                type="button"
                onClick={() => handleDeleteCustomDialogue(activeDialogue.id)}
                aria-label="Eklenen diyalogu sil"
                title="Eklenen diyalogu sil"
                className="h-9 w-9 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {activeDialogue.note && (
          <p className="rounded-xl border border-current/10 bg-current/[0.03] px-3.5 py-2.5 font-serif text-xs sm:text-sm leading-relaxed opacity-85">
            {activeDialogue.note}
          </p>
        )}

        {/* Audio & Visibility Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={speakAllLines}
              className={`h-9 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                readingAll ? 'kindle-btn-active' : 'kindle-btn-primary'
              }`}
            >
              {readingAll ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{readingAll ? 'Durdur' : 'Tümünü Dinle'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSpeechRate((r) => (r === 1 ? 0.65 : 1))}
              className="kindle-btn-secondary h-9 px-2.5 rounded-xl border text-xs font-semibold tabular-nums cursor-pointer"
              title="Seslendirme hızını değiştir"
            >
              {speechRate === 0.65 ? '0.65x Yavaş' : '1x Normal'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setHideTurkish((v) => !v)}
            className="kindle-btn-secondary h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {hideTurkish ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{hideTurkish ? 'Türkçeyi Göster' : 'Türkçeyi Gizle'}</span>
          </button>
        </div>

        {/* Conversation Lines */}
        <div className="space-y-2">
          {resolvedLines.map((line, idx) => {
            const isActive = activeLineIdx === idx;
            const isA = line.speaker === 'A';
            const speakerLabel = isA ? displayNameA : displayNameB;
            const isMaskedForRole =
              practiceRole !== 'all' &&
              practiceRole === line.speaker &&
              !revealedRoleLines[idx];

            return (
              <div
                key={`${activeDialogue.id}-${idx}`}
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                  isActive
                    ? 'border-teal-600 bg-teal-50/70'
                    : isA
                    ? 'border-current/12 bg-current/[0.02]'
                    : 'border-current/15 bg-current/[0.045]'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span
                    title={speakerLabel}
                    className={`w-6 h-6 mt-0.5 rounded-full text-[11px] font-mono font-bold flex items-center justify-center shrink-0 ${
                      isA ? 'bg-teal-700 text-white' : 'bg-slate-700 text-white'
                    }`}
                  >
                    {line.speaker}
                  </span>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-[10.5px] font-mono font-semibold opacity-60">
                      {idx + 1}. {speakerLabel}
                    </div>
                    {isMaskedForRole ? (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedRoleLines((prev) => ({ ...prev, [idx]: true }))
                        }
                        className="mt-0.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-dashed border-teal-600/60 bg-teal-50/60 text-teal-900 text-xs font-semibold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isArabic
                            ? 'Sıra sende — Arapçasını görmek için dokun'
                            : 'Sıra sende — İngilizcesini görmek için dokun'}
                        </span>
                      </button>
                    ) : (
                      <>
                        <div
                          dir={isArabic ? 'rtl' : undefined}
                          lang={isArabic ? 'ar' : undefined}
                          className={`font-serif font-bold leading-snug ${
                            isArabic ? 'text-lg sm:text-xl text-right' : 'text-sm sm:text-base'
                          }`}
                        >
                          {line.en}
                        </div>
                        {isArabic && line.translit && (
                          <div className="font-mono text-[11px] opacity-65 leading-snug">
                            {line.translit}
                          </div>
                        )}
                      </>
                    )}
                    {!hideTurkish && line.tr && (
                      <div className="font-serif text-xs sm:text-sm opacity-75 leading-snug">
                        {line.tr}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => speakSingleLine(line.en, idx)}
                  aria-label={`Dinle: ${line.en}`}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                    isActive ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
