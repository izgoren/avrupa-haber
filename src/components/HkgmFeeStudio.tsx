import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calculator,
  Calendar,
  Car,
  Check,
  ChevronDown,
  ChevronLeft,
  Compass,
  Copy,
  Download,
  FileText,
  Info,
  Moon,
  RotateCcw,
  ScrollText,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from './Icons';
import { KINDLE_THEME_LABELS, type KindleTheme } from './DersTab';
import {
  DEFAULT_DISTRICT_NAME,
  DEFAULT_PROVINCE_NAME,
  TURKEY_TARIFF_PROVINCES,
  getDistrictCoefficient,
  getProvinceData,
} from '../data/hkmoRegionalCoefficients';
import {
  HKMO_2027_1_PDF_TITLE,
  HKMO_2027_1_PDF_URL,
  LIHKAB_OPERATIONS,
  LIHKAB_PERIOD_DOCS,
  LIHKAB_PERIOD_ORDER,
  LIHKAB_TARIFFS,
  ODA_POZ_LIST,
  calculateLihkabFee,
  calculateOdaFee,
  createZeroLihkabInputs,
  createZeroOdaInputs,
  formatNumTr,
  formatTL,
  type CalculatorMode,
  type FractionalRule,
  type IhaStage,
  type LidarKind,
  type LihkabInputs,
  type LihkabPeriod,
  type OdaInputs,
  type OdaPeriod,
  type PozISubType,
} from '../data/hkgmFeeCalculator';

interface HkgmFeeStudioProps {
  onLock: () => void;
  onExitDers?: () => void;
  kindleTheme: KindleTheme;
  onCycleKindleTheme: () => void;
}

interface PickerOption {
  value: string;
  code?: string;
  label: string;
  meta?: string;
}

function normalizeTrSearch(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .replace(/û/g, 'u')
    .trim();
}

function parseNumericInput(raw: string): number {
  const cleaned = raw.replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function resolveAssetUrl(assetPath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  return `${normalizedBase}${assetPath}`;
}

interface SearchPickerModalProps {
  open: boolean;
  title: string;
  placeholder: string;
  options: PickerOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

function SearchPickerModal({
  open,
  title,
  placeholder,
  options,
  selectedValue,
  onSelect,
  onClose,
}: SearchPickerModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const filtered = useMemo(() => {
    const q = normalizeTrSearch(query);
    if (!q) return options;
    return options.filter((opt) => {
      const hay = normalizeTrSearch(`${opt.code || ''} ${opt.label} ${opt.meta || ''}`);
      return hay.includes(q);
    });
  }, [options, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[82dvh] flex flex-col rounded-t-2xl sm:rounded-2xl border kindle-page shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200">
          <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-9 h-9 rounded-xl border kindle-btn-secondary inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="shrink-0 p-3 border-b border-slate-200">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="w-full min-h-[42px] pl-10 pr-9 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Aramayı temizle"
                className="w-7 h-7 rounded-lg absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center text-slate-500 hover:bg-slate-200/70 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-slate-200/70 pb-safe">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              Eşleşen kayıt bulunamadı.
            </div>
          ) : (
            filtered.map((opt) => {
              const active = opt.value === selectedValue;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onSelect(opt.value);
                    onClose();
                  }}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active ? 'bg-teal-50/80' : 'hover:bg-slate-100/70'
                  }`}
                >
                  <div className="min-w-0 flex items-baseline gap-2.5">
                    {opt.code && (
                      <span className="font-mono text-xs font-bold text-slate-500 w-10 shrink-0">
                        {opt.code}
                      </span>
                    )}
                    <div className="min-w-0">
                      <span className="block text-sm font-medium text-slate-900 leading-snug">
                        {opt.label}
                      </span>
                      {opt.meta && (
                        <span className="block text-[11px] font-mono text-slate-500 mt-0.5">
                          {opt.meta}
                        </span>
                      )}
                    </div>
                  </div>
                  {active && <Check className="w-4 h-4 shrink-0 text-teal-700" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

interface NumberInputFieldProps {
  id: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
  unitHint?: string;
  helperText?: string;
  integer?: boolean;
  showHaHint?: boolean;
}

function NumberInputField({
  id,
  label,
  value,
  onChange,
  unitHint,
  helperText,
  integer = false,
  showHaHint = false,
}: NumberInputFieldProps) {
  const [text, setText] = useState<string>(value > 0 ? String(value) : '');

  useEffect(() => {
    if (value === 0) {
      setText((prev) => (prev === '' || prev === '0' ? prev : ''));
    } else {
      const parsed = parseNumericInput(text);
      if (parsed !== value) {
        setText(String(value));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handleChange = (raw: string) => {
    const cleaned = integer
      ? raw.replace(/[^0-9]/g, '')
      : raw.replace(/[^0-9.,]/g, '');
    setText(cleaned);
    onChange(parseNumericInput(cleaned));
  };

  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-slate-700"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode={integer ? 'numeric' : 'decimal'}
          autoComplete="off"
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="0"
          className="w-full min-h-[46px] px-3.5 pr-12 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-mono tabular-nums text-base focus:outline-none focus:ring-2 focus:ring-teal-600"
        />
        {text && (
          <button
            type="button"
            onClick={() => {
              setText('');
              onChange(0);
            }}
            aria-label={`${label} temizle`}
            className="w-8 h-8 rounded-lg absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center text-slate-500 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {value > 0 && unitHint && (
        <p className="text-[11px] font-mono tabular-nums text-slate-500">
          Okunan: {formatNumTr(value)} {unitHint}
          {showHaHint ? ` (${formatNumTr(value / 10000, 4)} ha)` : ''}
        </p>
      )}
      {helperText && (
        <p className="text-[11px] text-slate-500 leading-snug">{helperText}</p>
      )}
    </div>
  );
}

interface SwitchRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function SwitchRow({ label, description, checked, onChange }: SwitchRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-3 py-2 text-left cursor-pointer group"
    >
      <div className="min-w-0">
        <span className="block text-sm font-semibold text-slate-900 leading-snug">
          {label}
        </span>
        {description && (
          <span className="block text-xs text-slate-500 mt-0.5 leading-snug">
            {description}
          </span>
        )}
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
          checked
            ? 'bg-teal-700 border-teal-700'
            : 'bg-slate-200 border-slate-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-5.5' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
}

export function HkgmFeeStudio({
  onLock,
  kindleTheme,
  onCycleKindleTheme,
}: HkgmFeeStudioProps) {
  const [mode, setMode] = useState<CalculatorMode>('oda');
  const [lihkab, setLihkab] = useState<LihkabInputs>(() =>
    createZeroLihkabInputs('aplikasyon', DEFAULT_PROVINCE_NAME, '2026-guncel', 'ceil', true)
  );
  const [oda, setOda] = useState<OdaInputs>(() =>
    createZeroOdaInputs(
      'Va',
      DEFAULT_PROVINCE_NAME,
      DEFAULT_DISTRICT_NAME,
      '2027/1',
      'proportional',
      20
    )
  );

  // Picker modals
  const [activePicker, setActivePicker] = useState<
    null | 'lihkab-op' | 'lihkab-province' | 'oda-poz' | 'oda-province' | 'oda-district'
  >(null);

  // Settings accordion & PDF viewer modal
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [pdfSource, setPdfSource] = useState<'oda' | 'lihkab'>('oda');
  const [pdfPage, setPdfPage] = useState<number>(1);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const selectedLihkabOp = useMemo(
    () =>
      LIHKAB_OPERATIONS.find((o) => o.id === lihkab.operationId) ||
      LIHKAB_OPERATIONS[0],
    [lihkab.operationId]
  );

  const activeLihkabDoc = LIHKAB_PERIOD_DOCS[lihkab.period] || LIHKAB_PERIOD_DOCS['2026-guncel'];
  const activeLihkabTariff = LIHKAB_TARIFFS[lihkab.period] || LIHKAB_TARIFFS['2026-guncel'];

  const selectedOdaPoz = useMemo(
    () => ODA_POZ_LIST.find((p) => p.id === oda.pozId) || ODA_POZ_LIST[6],
    [oda.pozId]
  );

  const odaProvinceData = useMemo(
    () => getProvinceData(oda.province),
    [oda.province]
  );

  const result = useMemo(
    () => (mode === 'lihkab' ? calculateLihkabFee(lihkab) : calculateOdaFee(oda)),
    [mode, lihkab, oda]
  );

  const odaPdfUrl = useMemo(() => resolveAssetUrl(HKMO_2027_1_PDF_URL), []);
  const lihkabPdfUrl = useMemo(
    () => resolveAssetUrl(activeLihkabDoc.pdfUrl),
    [activeLihkabDoc.pdfUrl]
  );

  const handleOpenOdaPdf = (targetPage?: number) => {
    setPdfSource('oda');
    setPdfPage(targetPage ?? selectedOdaPoz.pdfPage ?? 1);
    setPdfModalOpen(true);
  };

  const handleOpenLihkabPdf = (targetPage?: number) => {
    setPdfSource('lihkab');
    setPdfPage(targetPage ?? selectedLihkabOp.pdfPage ?? 1);
    setPdfModalOpen(true);
  };

  const handleResetAll = () => {
    if (mode === 'lihkab') {
      setLihkab((prev) =>
        createZeroLihkabInputs(
          prev.operationId,
          prev.province,
          prev.period,
          prev.fractionalRule,
          prev.applyMinFloor
        )
      );
    } else {
      setOda((prev) =>
        createZeroOdaInputs(
          prev.pozId,
          prev.province,
          prev.district,
          prev.period,
          prev.fractionalRule,
          prev.vatRate
        )
      );
    }
  };

  const handleSelectLihkabOp = (opId: string) => {
    setLihkab((prev) =>
      createZeroLihkabInputs(
        opId,
        prev.province,
        prev.period,
        prev.fractionalRule,
        prev.applyMinFloor
      )
    );
  };

  const handleSelectOdaPoz = (pozId: string) => {
    setOda((prev) =>
      createZeroOdaInputs(
        pozId,
        prev.province,
        prev.district,
        prev.period,
        prev.fractionalRule,
        prev.vatRate
      )
    );
  };

  const handleSelectOdaProvince = (provinceName: string) => {
    const prov = getProvinceData(provinceName);
    const defaultDist =
      prov.districts.find((d) => d.name === 'Merkez')?.name ||
      prov.districts[0]?.name ||
      '';
    setOda((prev) => ({
      ...prev,
      province: prov.name,
      district: defaultDist,
    }));
  };

  const handleCopySummary = async () => {
    const lines: string[] = [
      mode === 'lihkab'
        ? `LİSANSLI BÜRO (LİHKAB · ${activeLihkabDoc.shortLabel}) ÜCRET HESABI`
        : `HKMO ODA CETVELİ (${oda.period}) ÜCRET HESABI`,
      `İşlem: ${result.title}`,
      `Konum: ${result.locationLabel}`,
      '----------------------------------------',
    ];
    if (result.isZero) {
      lines.push('Ücretler toplamı: 0,00 TL (Ölçü değeri girilmedi)');
    } else {
      for (const item of result.tariffItems) {
        lines.push(`${item.label}: ${formatTL(item.amount)}`);
      }
      if (result.vatIncludedInTariff) {
        lines.push(`Toplam (KDV dâhil): ${formatTL(result.subtotalInclVat)}`);
      } else {
        lines.push(`Toplam (KDV hariç): ${formatTL(result.subtotalExclVat)}`);
        lines.push(`KDV (%${result.vatRate}): ${formatTL(result.vatAmount)}`);
        lines.push(`KDV dâhil: ${formatTL(result.subtotalInclVat)}`);
      }
      lines.push('Diğer ücretler (harç ve giderler):');
      for (const item of result.otherItems) {
        lines.push(`- ${item.label}: ${formatTL(item.amount)}`);
      }
      lines.push(`Diğer ücretler toplamı: ${formatTL(result.otherTotal)}`);
      lines.push(`ÜCRETLER TOPLAMI: ${formatTL(result.grandTotal)}`);
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      // clipboard fallback
    }
  };

  const lihkabOpOptions: PickerOption[] = useMemo(
    () =>
      LIHKAB_OPERATIONS.map((op) => ({
        value: op.id,
        label: op.title,
        meta: `${op.isMaktu ? 'Maktu ücret (il katsayısız)' : 'İl katsayılı'} · PDF s.${op.pdfPage}`,
      })),
    []
  );

  const provinceOptions: PickerOption[] = useMemo(
    () =>
      TURKEY_TARIFF_PROVINCES.map((prov) => ({
        value: prov.name,
        code: prov.plate,
        label: prov.name,
        meta:
          mode === 'lihkab'
            ? `İl katsayısı: ${prov.lihkabK.toFixed(2).replace('.', ',')}`
            : `A Sabiti: ${formatTL(prov.aConstant)} · ${prov.districts.length} ilçe`,
      })),
    [mode]
  );

  const odaPozOptions: PickerOption[] = useMemo(
    () =>
      ODA_POZ_LIST.map((poz) => ({
        value: poz.id,
        code: poz.code,
        label: poz.title,
        meta: `${poz.contractType}${poz.appliesRegionalK ? '' : ' · Yöresel katsayısız'} · PDF s.${poz.pdfPage}`,
      })),
    []
  );

  const odaDistrictOptions: PickerOption[] = useMemo(
    () =>
      odaProvinceData.districts.map((dist) => ({
        value: dist.name,
        label: dist.name,
        meta: `Yöresel katsayı: ${dist.k.toFixed(2).replace('.', ',')}`,
      })),
    [odaProvinceData]
  );

  const KindleThemeIcon =
    kindleTheme === 'paper' ? Sun : kindleTheme === 'sepia' ? ScrollText : Moon;

  const districtK = getDistrictCoefficient(oda.province, oda.district);

  const renderOdaMeasurementFields = () => {
    const id = oda.pozId;
    return (
      <div className="space-y-3.5">
        {/* Poz I: İmar Planı Uygulaması */}
        {id === 'I' && (
          <>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Uygulama türü (alt poz)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  [
                    ['a', 'a · 1 parsel 18. madde (×1,00)'],
                    ['b', 'b · Birden fazla parsel 18. madde (×1,25)'],
                    ['c', 'c · İmar adasında ayırma/birleştirme (×0,60)'],
                    ['d', 'd · 15. ve 16. madde (×0,75)'],
                    ['ei', 'e-i · Sadece geri dönüşüm (×0,25)'],
                    ['eii', 'e-ii · İmar + geri dönüşüm (×1,25)'],
                  ] as [PozISubType, string][]
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setOda((p) => ({ ...p, pozISubType: val }))}
                    className={`min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                      oda.pozISubType === val
                        ? 'kindle-btn-active'
                        : 'kindle-btn-secondary'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <NumberInputField
              id="oda-poz1-area"
              label="Uygulama / düzenleme alanı (m²)"
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
              showHaHint
              helperText={`İl A sabiti (${oda.province}): ${formatTL(odaProvinceData.aConstant)}`}
            />

            {(oda.pozISubType === 'a' ||
              oda.pozISubType === 'b' ||
              oda.pozISubType === 'd') && (
              <SwitchRow
                label="Yenilenebilir enerji alanı (HES, RES, GES)"
                description="100.000–500.000 m² için ×0,35; 500.000 m² üzeri için ×0,50 uygulanır."
                checked={oda.pozIRenewable}
                onChange={(c) => setOda((p) => ({ ...p, pozIRenewable: c }))}
              />
            )}

            {oda.pozISubType !== 'ei' && oda.pozISubType !== 'eii' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <NumberInputField
                  id="oda-poz1-disc1"
                  label="2001–5000 m² parseller toplamı (m²)"
                  value={oda.pozIArea2001to5000}
                  onChange={(v) => setOda((p) => ({ ...p, pozIArea2001to5000: v }))}
                  unitHint="m²"
                  helperText="İsteğe bağlı (×0,75 oranı)"
                />
                <NumberInputField
                  id="oda-poz1-disc2"
                  label="5001 m² ve üzeri parseller toplamı (m²)"
                  value={oda.pozIAreaOver5000}
                  onChange={(v) => setOda((p) => ({ ...p, pozIAreaOver5000: v }))}
                  unitHint="m²"
                  helperText="İsteğe bağlı (×0,50 oranı)"
                />
              </div>
            )}
          </>
        )}

        {/* Poz II a / II c: İmar planı dışında ifraz */}
        {(id === 'IIa' || id === 'IIc') && (
          <>
            <NumberInputField
              id="oda-ifraz-area"
              label={
                id === 'IIc'
                  ? 'Hazinenin devredeceği alan (m²)'
                  : 'İfraz edilecek alan (m²)'
              }
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
              showHaHint
            />
            <NumberInputField
              id="oda-ifraz-parcels"
              label="Oluşacak parsel sayısı"
              value={oda.resultingParcelCount}
              onChange={(v) => setOda((p) => ({ ...p, resultingParcelCount: v }))}
              integer
              helperText="2'den fazla oluşan her parsel için 13.040,00 TL eklenir."
            />
            {id === 'IIa' && (
              <NumberInputField
                id="oda-ifraz-merge"
                label="İfraz öncesi birleştirilecek parsel sayısı (II b)"
                value={oda.mergedParcelCount}
                onChange={(v) => setOda((p) => ({ ...p, mergedParcelCount: v }))}
                integer
                helperText="Yoksa boş / 0 bırakın. 2 parsel için 18.690 TL, fazlası için 2.015 TL eklenir."
              />
            )}
          </>
        )}

        {/* Poz III a / III b / IV / XII b / XII c: Parsel bazlı */}
        {(id === 'IIIa' ||
          id === 'IIIb' ||
          id === 'IV' ||
          id === 'XIIb' ||
          id === 'XIIc') && (
          <NumberInputField
            id="oda-parcel-count"
            label={
              id === 'IIIa' || id === 'IIIb'
                ? 'Birleştirilecek parsel sayısı'
                : id === 'IV'
                ? 'Oluşturulacak parsel sayısı'
                : 'Parsel sayısı'
            }
            value={oda.parcelCount}
            onChange={(v) => setOda((p) => ({ ...p, parcelCount: v }))}
            integer
            unitHint="parsel"
          />
        )}

        {/* Poz V a: Yapı aplikasyon projesi */}
        {id === 'Va' && (
          <>
            <NumberInputField
              id="oda-va-area"
              label="Yapı taban alanı (m²)"
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
              helperText="Birden fazla yapıda taban alanlarının ortalaması."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberInputField
                id="oda-va-floors"
                label="Kat sayısı (bodrum dâhil)"
                value={oda.floorCount}
                onChange={(v) => setOda((p) => ({ ...p, floorCount: v }))}
                integer
                helperText="Birden fazla yapıda katların toplamı."
              />
              <NumberInputField
                id="oda-va-buildings"
                label="Yapı sayısı"
                value={oda.buildingCount}
                onChange={(v) => setOda((p) => ({ ...p, buildingCount: v }))}
                integer
                helperText="Aynı parseldeki yapı adedi (2+ yapıda ilave uygulanır)."
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberInputField
                id="oda-va-pool"
                label="Havuz taban alanı toplamı (m²)"
                value={oda.poolAreaM2}
                onChange={(v) => setOda((p) => ({ ...p, poolAreaM2: v }))}
                unitHint="m²"
              />
              <NumberInputField
                id="oda-va-wall"
                label="İstinat duvarı yüzey alanı toplamı (m²)"
                value={oda.retainingWallAreaM2}
                onChange={(v) => setOda((p) => ({ ...p, retainingWallAreaM2: v }))}
                unitHint="m²"
              />
            </div>
            <SwitchRow
              label="Kat ilavesiyle ruhsat"
              description="Sözleşme proje bedelinin %70'i uygulanır."
              checked={oda.katIlavesiRuhsat}
              onChange={(c) => setOda((p) => ({ ...p, katIlavesiRuhsat: c }))}
            />
          </>
        )}

        {/* Poz V b: 3B sayısal yapı modeli */}
        {id === 'Vb' && (
          <>
            <NumberInputField
              id="oda-vb-area"
              label="Toplam inşaat alanı (m²)"
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
            />
            <NumberInputField
              id="oda-vb-units"
              label="Bağımsız bölüm sayısı"
              value={oda.independentUnitCount}
              onChange={(v) => setOda((p) => ({ ...p, independentUnitCount: v }))}
              integer
              helperText="2. bağımsız bölümden itibaren kademeli eklenir."
            />
            <SwitchRow
              label="Kat ilavesiyle ruhsat"
              description="Sözleşme proje bedelinin %70'i uygulanır."
              checked={oda.katIlavesiRuhsat}
              onChange={(c) => setOda((p) => ({ ...p, katIlavesiRuhsat: c }))}
            />
          </>
        )}

        {/* Poz VI: Fenni mesuliyet */}
        {id === 'VI' && (
          <>
            <NumberInputField
              id="oda-vi-area"
              label="Yapı taban alanı toplamı (m²)"
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
              helperText="Birden fazla yapıda yapı taban alanlarının toplamı."
            />
            <NumberInputField
              id="oda-vi-floors"
              label="Kat sayısı (bodrum dâhil)"
              value={oda.floorCount}
              onChange={(v) => setOda((p) => ({ ...p, floorCount: v }))}
              integer
            />
            <SwitchRow
              label="Kanal kotu isteniyor"
              description="Fiyata 7.135,00 TL eklenir."
              checked={oda.kanalKotu}
              onChange={(c) => setOda((p) => ({ ...p, kanalKotu: c }))}
            />
            <SwitchRow
              label="Kat ilavesiyle ruhsat"
              description="Sözleşme proje bedelinin %70'i uygulanır."
              checked={oda.katIlavesiRuhsat}
              onChange={(c) => setOda((p) => ({ ...p, katIlavesiRuhsat: c }))}
            />
          </>
        )}

        {/* Poz VII a / c / d / XI / XX: Alan (m²) */}
        {(id === 'VIIa' || id === 'VIIc' || id === 'VIId' || id === 'XI' || id === 'XX') && (
          <>
            <NumberInputField
              id="oda-area-ha"
              label="Proje / ölçüm alanı (m²)"
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
              showHaHint
              helperText="1 hektar = 10.000 m²"
            />
            {id === 'XX' && (
              <SwitchRow
                label="Vektör veri formatında hâlihazır harita (b alt pozu)"
                description="a alt pozunda hesaplanan tutarın %20'si eklenir."
                checked={oda.includeVectorMap}
                onChange={(c) => setOda((p) => ({ ...p, includeVectorMap: c }))}
              />
            )}
          </>
        )}

        {/* Poz VII b / X a: Güzergâh (km) */}
        {(id === 'VIIb' || id === 'Xa') && (
          <NumberInputField
            id="oda-km"
            label="Güzergâh uzunluğu (km)"
            value={oda.lengthM}
            onChange={(v) => setOda((p) => ({ ...p, lengthM: v }))}
            unitHint="km"
          />
        )}

        {/* Poz VIII: Hafriyat yönetim projesi */}
        {id === 'VIII' && (
          <>
            <NumberInputField
              id="oda-viii-area"
              label="Çalışma alanı (m²)"
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
            />
            <NumberInputField
              id="oda-viii-buildings"
              label="Proje alanındaki yapı sayısı"
              value={oda.buildingCount}
              onChange={(v) => setOda((p) => ({ ...p, buildingCount: v }))}
              integer
              helperText="Birden fazla her yapı için 6.270,00 TL eklenir."
            />
          </>
        )}

        {/* Poz IX: Plankote ve kübaj */}
        {id === 'IX' && (
          <>
            <NumberInputField
              id="oda-ix-area"
              label="Plankote alanı (m²)"
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
            />
            <SwitchRow
              label="Kübaj hesabı dâhil"
              description="Plankote yapım bedeline %25 eklenir."
              checked={oda.includeKubaj}
              onChange={(c) => setOda((p) => ({ ...p, includeKubaj: c }))}
            />
          </>
        )}

        {/* Poz X b: Kamulaştırma parsel bazında */}
        {id === 'Xb' && (
          <>
            <NumberInputField
              id="oda-xb-area"
              label="Kamulaştırma alanı (m²)"
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
              showHaHint
            />
            <NumberInputField
              id="oda-xb-parcels"
              label="Parsel sayısı"
              value={oda.parcelCount}
              onChange={(v) => setOda((p) => ({ ...p, parcelCount: v }))}
              integer
              helperText="Her fazla parsel için 10.170,00 TL eklenir."
            />
          </>
        )}

        {/* Poz XII a: Nokta sayısı */}
        {id === 'XIIa' && (
          <NumberInputField
            id="oda-xiia-pts"
            label="Nokta sayısı (adet)"
            value={oda.pointCount}
            onChange={(v) => setOda((p) => ({ ...p, pointCount: v }))}
            integer
            unitHint="nokta"
          />
        )}

        {/* Poz XIII: Vaziyet + bağımsız bölüm planı */}
        {id === 'XIII' && (
          <>
            <NumberInputField
              id="oda-xiii-area"
              label="Parsel alanı (m²)"
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <NumberInputField
                id="oda-xiii-buildings"
                label="Yapı sayısı"
                value={oda.buildingCount}
                onChange={(v) => setOda((p) => ({ ...p, buildingCount: v }))}
                integer
              />
              <NumberInputField
                id="oda-xiii-floors"
                label="Toplam kat sayısı"
                value={oda.floorCount}
                onChange={(v) => setOda((p) => ({ ...p, floorCount: v }))}
                integer
              />
              <NumberInputField
                id="oda-xiii-units"
                label="Bağımsız bölüm"
                value={oda.independentUnitCount}
                onChange={(v) => setOda((p) => ({ ...p, independentUnitCount: v }))}
                integer
              />
            </div>
          </>
        )}

        {/* Poz XIV: Röperli kroki */}
        {id === 'XIV' && (
          <>
            <NumberInputField
              id="oda-xiv-area"
              label="Parsel alanı (m²)"
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
            />
            <NumberInputField
              id="oda-xiv-buildings"
              label="Yapı sayısı"
              value={oda.buildingCount}
              onChange={(v) => setOda((p) => ({ ...p, buildingCount: v }))}
              integer
              helperText="Aynı parselde her fazla yapı için 3.765,00 TL eklenir."
            />
          </>
        )}

        {/* Poz XV: Yol profili */}
        {id === 'XV' && (
          <NumberInputField
            id="oda-xv-dist"
            label="Yol mesafesi (m)"
            value={oda.lengthM}
            onChange={(v) => setOda((p) => ({ ...p, lengthM: v }))}
            unitHint="m"
          />
        )}

        {/* Poz XVI a / XVI b: İmar Barışı */}
        {id === 'XVIa' && (
          <NumberInputField
            id="oda-xvia-b"
            label="Bina sayısı (adet)"
            value={oda.buildingCount}
            onChange={(v) => setOda((p) => ({ ...p, buildingCount: v }))}
            integer
            unitHint="bina"
          />
        )}
        {id === 'XVIb' && (
          <>
            <NumberInputField
              id="oda-xvib-area"
              label="Bina taban alanı (m²)"
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
            />
            <NumberInputField
              id="oda-xvib-b"
              label="Bina sayısı"
              value={oda.buildingCount}
              onChange={(v) => setOda((p) => ({ ...p, buildingCount: v }))}
              integer
              helperText="Birden fazla bina varsa toplam bina adedini girin."
            />
          </>
        )}

        {/* Poz XVII a / b: Danışmanlık */}
        {id === 'XVIIa' && (
          <NumberInputField
            id="oda-xviia-hrs"
            label="Danışma süresi (saat)"
            value={oda.hours}
            onChange={(v) => setOda((p) => ({ ...p, hours: v }))}
            unitHint="saat"
          />
        )}
        {id === 'XVIIb' && (
          <NumberInputField
            id="oda-xviib-ref"
            label="Tip sözleşme proje bedeli (TL)"
            value={oda.referenceProjectAmount}
            onChange={(v) => setOda((p) => ({ ...p, referenceProjectAmount: v }))}
            unitHint="TL"
            helperText="Kontrol / müşavirlik bedeli proje bedelinin %30'udur."
          />
        )}

        {/* Poz XVIII: İHA */}
        {id === 'XVIII' && (
          <>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Üretim kapsamı (ardışık alt pozlar otomatik toplanır)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  [
                    ['a', 'a · Hava fotoğrafı alımı'],
                    ['b', 'a+b · Ortofoto, DSM, Nokta Bulutu'],
                    ['c', 'a+b+c · Sayısal Arazi Modeli (DTM)'],
                    ['d', 'a+b+c+d · Sayısal Hâlihazır Harita'],
                  ] as [IhaStage, string][]
                ).map(([st, lbl]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOda((p) => ({ ...p, ihaStage: st }))}
                    className={`min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                      oda.ihaStage === st ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberInputField
                id="oda-iha-gayri"
                label="Gayrimeskûn alan (hektar)"
                value={oda.ihaGayrimeskunHa}
                onChange={(v) => setOda((p) => ({ ...p, ihaGayrimeskunHa: v }))}
                unitHint="ha"
              />
              <NumberInputField
                id="oda-iha-meskun"
                label="Meskûn alan (hektar)"
                value={oda.ihaMeskunHa}
                onChange={(v) => setOda((p) => ({ ...p, ihaMeskunHa: v }))}
                unitHint="ha"
                helperText="Meskûn alan payı 1,50 katsayısı ile çarpılır."
              />
            </div>
            <SwitchRow
              label="TrueOrto / Termal / Multispektral üretim"
              description="a ve b alt pozlarına 1,20 katsayısı uygulanır."
              checked={oda.ihaSpecialPurpose}
              onChange={(c) => setOda((p) => ({ ...p, ihaSpecialPurpose: c }))}
            />
          </>
        )}

        {/* Poz XIX: Otopark kullanım planı */}
        {id === 'XIX' && (
          <NumberInputField
            id="oda-xix-area"
            label="İrtifak hakkına konu toplam alan (m²)"
            value={oda.areaM2}
            onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
            unitHint="m²"
          />
        )}

        {/* Poz XXI: LİDAR */}
        {id === 'XXI' && (
          <>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['hava', 'Hava LİDAR'],
                  ['yersel', 'Yersel LİDAR'],
                  ['mobil', 'Mobil LİDAR'],
                ] as [LidarKind, string][]
              ).map(([kind, lbl]) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setOda((p) => ({ ...p, lidarKind: kind, areaM2: 0 }))}
                  className={`min-h-[40px] px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    oda.lidarKind === kind ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <NumberInputField
              id="oda-lidar-area"
              label={
                oda.lidarKind === 'hava'
                  ? 'Çalışma alanı (m²)'
                  : 'Toplam 3B yüzey alanı (m²)'
              }
              value={oda.areaM2}
              onChange={(v) => setOda((p) => ({ ...p, areaM2: v }))}
              unitHint="m²"
              showHaHint={oda.lidarKind === 'hava'}
            />
            {oda.lidarKind === 'hava' ? (
              <>
                <SwitchRow
                  label="Sınıflandırılmış DTM üretimi (a-ii)"
                  description="a-i tutarının %20'si eklenir."
                  checked={oda.lidarIncludeDtm || oda.lidarIncludeVector}
                  onChange={(c) =>
                    setOda((p) => ({
                      ...p,
                      lidarIncludeDtm: c,
                      lidarIncludeVector: c ? p.lidarIncludeVector : false,
                    }))
                  }
                />
                <SwitchRow
                  label="Vektör hâlihazır harita üretimi (a-iii)"
                  description="a-ii tutarının %20'si eklenir (a-i + a-ii + a-iii)."
                  checked={oda.lidarIncludeVector}
                  onChange={(c) =>
                    setOda((p) => ({
                      ...p,
                      lidarIncludeVector: c,
                      lidarIncludeDtm: c ? true : p.lidarIncludeDtm,
                    }))
                  }
                />
              </>
            ) : (
              <>
                <SwitchRow
                  label="Vektör veri formatında harita üretimi"
                  description="İlk kalem tutarının %20'si eklenir."
                  checked={oda.lidarIncludeVector}
                  onChange={(c) => setOda((p) => ({ ...p, lidarIncludeVector: c }))}
                />
                <SwitchRow
                  label="Yersel jeodezik dengeleme ile mutlak doğruluk"
                  description="En az ücretler 1,20 katsayısı ile çarpılır."
                  checked={oda.lidarHighAccuracy}
                  onChange={(c) => setOda((p) => ({ ...p, lidarHighAccuracy: c }))}
                />
              </>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div
      className="kindle-reader h-full w-full overflow-hidden flex flex-col"
      data-kindle-theme={kindleTheme}
    >
      {/* Top Bar */}
      <header className="shrink-0 kindle-bar pt-safe border-b px-3 sm:px-5 min-h-14 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onLock}
          aria-label="Dersler ekranına dön"
          className="min-h-[40px] px-3 rounded-xl border kindle-btn-secondary text-sm font-semibold inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Dersler</span>
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <Calculator className="w-4 h-4 shrink-0 opacity-80" />
          <h1 className="font-display text-base sm:text-lg font-bold tracking-tight truncate">
            Ücret Hesabı
          </h1>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleResetAll}
            title="Hesaplama alanlarını sıfırla"
            aria-label="Hesaplama alanlarını sıfırla"
            className="min-h-[40px] px-2.5 sm:px-3 rounded-xl border kindle-btn-secondary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Sıfırla</span>
          </button>
          <button
            type="button"
            onClick={onCycleKindleTheme}
            title="Okuma temasını değiştir (Beyaz · Sepya · Gece)"
            aria-label="Temayı değiştir"
            className="min-h-[40px] w-10 sm:w-auto sm:px-3 rounded-xl border kindle-btn-secondary text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <KindleThemeIcon className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">{KINDLE_THEME_LABELS[kindleTheme]}</span>
          </button>
        </div>
      </header>

      {/* Scrollable Calculator Workspace */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-safe">
        <div className="max-w-3xl mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-4 sm:space-y-5">
          {/* 1. Mode Switcher (Matches Video: Lisanslı büro | Oda cetveli) */}
          <section className="space-y-2.5">
            <p className="text-xs sm:text-sm font-semibold text-slate-600">
              Hangi ücreti hesaplıyorsunuz?
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
              {/* Lisanslı büro */}
              <button
                type="button"
                onClick={() => setMode('lihkab')}
                aria-pressed={mode === 'lihkab'}
                className={`rounded-2xl border p-3.5 sm:p-4 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                  mode === 'lihkab'
                    ? 'border-2 border-teal-600 bg-teal-50/75 shadow-sm'
                    : 'kindle-page border hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 ${
                      mode === 'lihkab'
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    <Building2 className="w-5 h-5" />
                  </span>
                  <span
                    className={`w-6 h-6 rounded-full border inline-flex items-center justify-center shrink-0 ${
                      mode === 'lihkab'
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'border-slate-300'
                    }`}
                  >
                    {mode === 'lihkab' && <Check className="w-3.5 h-3.5" />}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="font-display text-sm sm:text-base font-bold text-slate-900 leading-tight">
                    Lisanslı büro
                  </p>
                  <p className="text-[11px] sm:text-xs font-semibold text-slate-700 leading-snug">
                    Lisanslı Büro Hizmet Ücretleri
                  </p>
                  <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                    Aplikasyon, cins değişikliği, birleştirme, plan örneği...
                  </p>
                </div>
                <p className="text-[11px] font-mono font-semibold text-slate-600">
                  KDV dâhil
                </p>
              </button>

              {/* Oda cetveli */}
              <button
                type="button"
                onClick={() => setMode('oda')}
                aria-pressed={mode === 'oda'}
                className={`rounded-2xl border p-3.5 sm:p-4 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                  mode === 'oda'
                    ? 'border-2 border-teal-600 bg-teal-50/75 shadow-sm'
                    : 'kindle-page border hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 ${
                      mode === 'oda'
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    <Compass className="w-5 h-5" />
                  </span>
                  <span
                    className={`w-6 h-6 rounded-full border inline-flex items-center justify-center shrink-0 ${
                      mode === 'oda'
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'border-slate-300'
                    }`}
                  >
                    {mode === 'oda' && <Check className="w-3.5 h-3.5" />}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="font-display text-sm sm:text-base font-bold text-slate-900 leading-tight">
                    Oda cetveli
                  </p>
                  <p className="text-[11px] sm:text-xs font-semibold text-slate-700 leading-snug">
                    Mühendislik Hizmetleri Ücret Cetveli
                  </p>
                  <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                    İmar uygulaması, ifraz, hâlihazır harita, kübaj...
                  </p>
                </div>
                <p className="text-[11px] font-mono font-semibold text-slate-600">
                  KDV hariç
                </p>
              </button>
            </div>

            {/* Period selector & Official 2027/1 PDF Attachment Bar */}
            {mode === 'oda' ? (
              <div className="pt-1 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600">Dönem</span>
                    <div className="inline-flex items-center gap-1 p-1 rounded-xl border kindle-surface">
                      {(['2026/2', '2027/1'] as OdaPeriod[]).map((per) => {
                        const active = oda.period === per;
                        return (
                          <button
                            key={per}
                            type="button"
                            onClick={() => setOda((p) => ({ ...p, period: per }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                              active ? 'kindle-btn-active' : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                            <span>{per}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-mono text-slate-600">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {oda.period === '2027/1'
                        ? '2027/1 · 01.01.2027 – 30.06.2027'
                        : '2026/2 · 01.07.2026 – 31.12.2026'}
                    </span>
                  </div>
                </div>

                {/* Official HKMO 2027/1 PDF Resource Bar (embedded directly in the relevant tariff section) */}
                <div className="kindle-page rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 inline-flex items-center justify-center shrink-0 text-slate-700">
                      <FileText className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                        HKMO 2027/1 Resmî Ücret Cetveli &amp; Yöresel Katsayılar (PDF)
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        20 sayfa · Seçili poz ({selectedOdaPoz.code}) PDF Sayfa {selectedOdaPoz.pdfPage} · Yöresel Katsayılar s.13–19
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenOdaPdf(selectedOdaPoz.pdfPage)}
                      className="min-h-[38px] px-3 rounded-lg border kindle-btn-primary text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>PDF Görüntüle</span>
                    </button>
                    <a
                      href={odaPdfUrl}
                      download="HKMO-2027-1-Ucret-Cetveli-ve-Yoresel-Katsayilar.pdf"
                      className="min-h-[38px] px-3 rounded-lg border kindle-btn-secondary text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>İndir</span>
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="pt-1 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600">Tarife dönemi</span>
                    <div className="inline-flex items-center gap-1 p-1 rounded-xl border kindle-surface">
                      {LIHKAB_PERIOD_ORDER.map((per) => {
                        const active = lihkab.period === per;
                        const doc = LIHKAB_PERIOD_DOCS[per];
                        return (
                          <button
                            key={per}
                            type="button"
                            onClick={() => setLihkab((p) => ({ ...p, period: per }))}
                            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-mono font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                              active ? 'kindle-btn-active' : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                            <span>{doc.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-mono text-slate-600">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>{activeLihkabDoc.subtitle}</span>
                  </div>
                </div>

                {/* Official TKGM LİHKAB PDF Resource Bar (2026 Güncel / 2026/1 / 2025) */}
                <div className="kindle-page rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 inline-flex items-center justify-center shrink-0 text-slate-700">
                      <FileText className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                        {activeLihkabDoc.title} (PDF)
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        4 sayfa · Seçili işlem PDF Sayfa {selectedLihkabOp.pdfPage} · İl Katsayıları s.3 · Açıklamalar s.4
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenLihkabPdf(selectedLihkabOp.pdfPage)}
                      className="min-h-[38px] px-3 rounded-lg border kindle-btn-primary text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>PDF Görüntüle</span>
                    </button>
                    <a
                      href={lihkabPdfUrl}
                      download={activeLihkabDoc.downloadName}
                      className="min-h-[38px] px-3 rounded-lg border kindle-btn-secondary text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>İndir</span>
                    </a>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 2. İşlem ve yer Section */}
          <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-600 shrink-0" />
              <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
                İşlem ve yer
              </h2>
            </div>

            {mode === 'lihkab' ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <span className="block text-xs font-semibold text-slate-600">İşlem</span>
                  <button
                    type="button"
                    onClick={() => setActivePicker('lihkab-op')}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-left flex items-center justify-between gap-2 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                      {selectedLihkabOp.title}
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  </button>
                </div>

                <div className="space-y-1">
                  <span className="block text-xs font-semibold text-slate-600">İl</span>
                  <button
                    type="button"
                    onClick={() => setActivePicker('lihkab-province')}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-left flex items-center justify-between gap-2 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                      {lihkab.province}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono text-slate-500">
                        K: {getProvinceData(lihkab.province).lihkabK.toFixed(2).replace('.', ',')}
                      </span>
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    </div>
                  </button>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  Lisanslı büro tarifesinde katsayı il genelinde aynıdır; ilçe katsayısı yoktur. İlçe katsayısı Oda cetvelinde uygulanır.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1">
                  <span className="block text-xs font-semibold text-slate-600">İş (poz)</span>
                  <button
                    type="button"
                    onClick={() => setActivePicker('oda-poz')}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-left flex items-center justify-between gap-2 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                      {selectedOdaPoz.code} — {selectedOdaPoz.title}
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <div className="space-y-1">
                    <span className="block text-xs font-semibold text-slate-600">İl</span>
                    <button
                      type="button"
                      onClick={() => setActivePicker('oda-province')}
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-left flex items-center justify-between gap-2 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {oda.province}
                      </span>
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-xs font-semibold text-slate-600">İlçe</span>
                    <button
                      type="button"
                      onClick={() => setActivePicker('oda-district')}
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-left flex items-center justify-between gap-2 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {oda.district}
                      </span>
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 pt-0.5">
                  <span>
                    Yöresel katsayı ({oda.district}):{' '}
                    <strong className="text-slate-900">
                      {selectedOdaPoz.appliesRegionalK
                        ? districtK.toFixed(2).replace('.', ',')
                        : 'Uygulanmaz (1,00)'}
                    </strong>
                  </span>
                  <span>
                    Sözleşme: <strong className="text-slate-900">{selectedOdaPoz.contractType}</strong>
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* 3. Ölçüler ve durum Section */}
          <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-slate-600 shrink-0" />
                <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
                  Ölçüler ve durum
                </h2>
              </div>
              <button
                type="button"
                onClick={handleResetAll}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 underline underline-offset-2 cursor-pointer"
              >
                Değerleri sıfırla
              </button>
            </div>

            {mode === 'lihkab' ? (
              <div className="space-y-3.5">
                <NumberInputField
                  id="lihkab-primary"
                  label={selectedLihkabOp.primaryLabel}
                  value={lihkab.primaryValue}
                  onChange={(v) => setLihkab((p) => ({ ...p, primaryValue: v }))}
                  unitHint={selectedLihkabOp.primaryUnit}
                  helperText={selectedLihkabOp.primaryHelper}
                  integer={
                    selectedLihkabOp.primaryField === 'pointCount' ||
                    selectedLihkabOp.primaryField === 'parcelCount' ||
                    selectedLihkabOp.primaryField === 'unitCount'
                  }
                  showHaHint={selectedLihkabOp.primaryUnit === 'm²'}
                />

                {selectedLihkabOp.showExtraSketch && (
                  <NumberInputField
                    id="lihkab-extra-sketch"
                    label="İlave aplikasyon krokisi (adet)"
                    value={lihkab.extraSketchCount}
                    onChange={(v) => setLihkab((p) => ({ ...p, extraSketchCount: v }))}
                    integer
                    helperText={`Aynı yere ait talepte her ilave kroki ${formatTL(activeLihkabTariff.aplikasyonExtraSketchMaktu)} (maktu*); yoksa boş bırakın.`}
                  />
                )}

                {selectedLihkabOp.showBuildingCount && (
                  <NumberInputField
                    id="lihkab-building-count"
                    label={selectedLihkabOp.buildingCountLabel || 'Yapı / bina sayısı (adet)'}
                    value={lihkab.buildingCount}
                    onChange={(v) => setLihkab((p) => ({ ...p, buildingCount: v }))}
                    integer
                    helperText={selectedLihkabOp.buildingCountHelper}
                  />
                )}

                {selectedLihkabOp.showFieldVisitToggle && (
                  <SwitchRow
                    label="Araziye gidilmesi gerekli"
                    description={`Her parsel için ilave ${formatTL(activeLihkabTariff.vasifFieldVisitExtraMaktu)} (maktu*) eklenir.`}
                    checked={lihkab.needsFieldVisit}
                    onChange={(c) => setLihkab((p) => ({ ...p, needsFieldVisit: c }))}
                  />
                )}

                {selectedLihkabOp.showSameOwnerToggle && (
                  <SwitchRow
                    label={selectedLihkabOp.sameOwnerLabel || 'Aynı malike ait bitişik/aynı parsel'}
                    description={
                      selectedLihkabOp.sameOwnerDesc
                        ? `${selectedLihkabOp.sameOwnerDesc} (İlk: ${formatTL(activeLihkabTariff.yerGostermeMaktu)}, ilave: ${formatTL(activeLihkabTariff.yerGostermeSameOwnerExtraMaktu)})`
                        : undefined
                    }
                    checked={lihkab.sameOwnerAdjacent}
                    onChange={(c) => setLihkab((p) => ({ ...p, sameOwnerAdjacent: c }))}
                  />
                )}

                {selectedLihkabOp.showCadastreToggle && (
                  <SwitchRow
                    label="Kadastro parseli"
                    description="İmar parseli için hesaplanan bedelin 2/3'ü tahsil edilir (Diğer Hususlar a)."
                    checked={lihkab.isCadastreParcel}
                    onChange={(c) => setLihkab((p) => ({ ...p, isCadastreParcel: c }))}
                  />
                )}
              </div>
            ) : (
              renderOdaMeasurementFields()
            )}
          </section>

          {/* 4. Ulaşım gideri (Lisanslı büro only, matching official PDF formula 0,15 × km × yakıt) */}
          {mode === 'lihkab' && (
            <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3">
              <div className="flex items-start gap-2">
                <Car className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
                    Ulaşım gideri
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedLihkabOp.noTravelFee
                      ? 'Plan örneği işleminden ayrıca yol ücreti alınmaz (Açıklamalar Madde 9).'
                      : 'İsteğe bağlı. Resmî formül: 0,15 × km × yakıt litre fiyatı. İşveren aracı temin ederse alınmaz.'}
                  </p>
                </div>
              </div>
              {!selectedLihkabOp.noTravelFee && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <NumberInputField
                    id="lihkab-travel-km"
                    label="Ulaşım (km)"
                    value={lihkab.travelKm}
                    onChange={(v) => setLihkab((p) => ({ ...p, travelKm: v }))}
                    unitHint="km"
                  />
                  <NumberInputField
                    id="lihkab-fuel-price"
                    label="Yakıt litre fiyatı (TL)"
                    value={lihkab.fuelPricePerLiter}
                    onChange={(v) => setLihkab((p) => ({ ...p, fuelPricePerLiter: v }))}
                    unitHint="TL/L"
                  />
                </div>
              )}
            </section>
          )}

          {/* 5. Summary Result Card & Itemized Breakdown */}
          <section className="kindle-page rounded-2xl border overflow-hidden">
            {/* Hero Total Banner */}
            <div className="kindle-btn-primary p-4 sm:p-5 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold leading-snug opacity-95">
                    {result.title}
                  </p>
                  <p className="text-xs opacity-75 mt-0.5">{result.locationLabel}</p>
                </div>
                <span className="w-9 h-9 rounded-xl bg-white/15 inline-flex items-center justify-center shrink-0">
                  <Calculator className="w-4 h-4" />
                </span>
              </div>

              <div className="pt-1">
                <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold tracking-tight">
                  {formatTL(result.grandTotal)}
                </p>
                <p className="text-xs opacity-80 mt-0.5">
                  {result.isZero
                    ? 'Varsayılan değer: 0,00 TL · Hesaplama için yukarıdan ölçü girin'
                    : 'Ücretler toplamı · tarife + harç ve giderler'}
                </p>
              </div>
            </div>

            {/* Detailed Breakdown Rows */}
            <div className="p-4 sm:p-5 space-y-4">
              {result.isZero ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center space-y-1">
                  <p className="text-sm font-semibold text-slate-800">
                    Hesaplama tutarı: 0,00 TL
                  </p>
                  <p className="text-xs text-slate-500">
                    Tarife bedeli, KDV, damga vergisi ve sözleşme giderleri ölçü değeri girildiğinde otomatik hesaplanır.
                  </p>
                </div>
              ) : (
                <>
                  {/* TARİFE BEDELİ */}
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      Tarife Bedeli
                    </p>
                    <div className="space-y-2">
                      {result.tariffItems.map((item, idx) => (
                        <div
                          key={`${item.label}-${idx}`}
                          className="flex items-start justify-between gap-3 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-slate-800 leading-snug">
                              {item.label}
                            </p>
                            {item.detail && (
                              <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
                            )}
                          </div>
                          <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap shrink-0">
                            {formatTL(item.amount)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2.5 border-t border-slate-200 space-y-1.5">
                      {result.vatIncludedInTariff ? (
                        <div className="flex items-center justify-between gap-3 text-sm font-bold text-slate-900">
                          <span>Toplam (KDV dâhil)</span>
                          <span className="font-mono tabular-nums">
                            {formatTL(result.subtotalInclVat)}
                          </span>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-3 text-sm font-bold text-slate-900">
                            <span>Toplam (KDV hariç)</span>
                            <span className="font-mono tabular-nums">
                              {formatTL(result.subtotalExclVat)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-3 text-sm text-slate-700">
                            <span>KDV (%{result.vatRate})</span>
                            <span className="font-mono tabular-nums font-medium">
                              {formatTL(result.vatAmount)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-3 text-sm font-bold text-slate-900">
                            <span>KDV dâhil</span>
                            <span className="font-mono tabular-nums">
                              {formatTL(result.subtotalInclVat)}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Diğer ücretler (harç ve giderler) */}
                  <div className="pt-3 border-t border-slate-200 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-500">
                      Diğer ücretler (harç ve giderler)
                    </p>
                    <div className="space-y-2">
                      {result.otherItems.map((item, idx) => (
                        <div
                          key={`${item.label}-${idx}`}
                          className="flex items-start justify-between gap-3 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-slate-800 leading-snug">
                              {item.label}
                            </p>
                            {item.detail && (
                              <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
                            )}
                          </div>
                          <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap shrink-0">
                            {formatTL(item.amount)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-3 text-sm font-bold text-slate-900">
                      <span>Diğer ücretler toplamı</span>
                      <span className="font-mono tabular-nums">
                        {formatTL(result.otherTotal)}
                      </span>
                    </div>
                  </div>

                  {/* Grand Total Row */}
                  <div className="pt-3 border-t-2 border-slate-300 flex items-center justify-between gap-3 text-base font-bold text-slate-900">
                    <span>Ücretler toplamı</span>
                    <span className="font-mono tabular-nums">
                      {formatTL(result.grandTotal)}
                    </span>
                  </div>
                </>
              )}

              {/* Hesap notları */}
              {result.notes.length > 0 && (
                <div className="pt-3 border-t border-slate-200 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    <span>Hesap notları</span>
                  </div>
                  <ul className="space-y-1 text-xs text-slate-600 leading-relaxed pl-1">
                    {result.notes.map((note, idx) => (
                      <li key={idx}>• {note}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Hesabı kopyala button */}
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopySummary()}
                  className="flex-1 min-h-[44px] px-4 rounded-xl border kindle-btn-secondary text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {copiedNotice ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-700" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Hesabı kopyala</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* 6. Hesap ayarları Accordion */}
          <section className="kindle-page rounded-2xl border overflow-hidden">
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-expanded={settingsOpen}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-100/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <SlidersHorizontal className="w-4 h-4 text-slate-600 shrink-0" />
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-slate-900">
                    Hesap ayarları
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {mode === 'lihkab'
                      ? 'Artış kuralı, alt sınır'
                      : 'Artış kuralı, alt sınır, KDV oranı'}
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                  settingsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {settingsOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-slate-200 space-y-4">
                <div className="space-y-2">
                  <p className="text-xs text-slate-600">
                    &ldquo;Her 100 m² için ... eklenir&rdquo; gibi artışlarda kesirli kısım:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        ['proportional', 'Orantılı'],
                        ['ceil', 'Başlanan birim tam'],
                      ] as [FractionalRule, string][]
                    ).map(([val, lbl]) => {
                      const active =
                        mode === 'lihkab'
                          ? lihkab.fractionalRule === val
                          : oda.fractionalRule === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => {
                            if (mode === 'lihkab') {
                              setLihkab((p) => ({ ...p, fractionalRule: val }));
                            } else {
                              setOda((p) => ({ ...p, fractionalRule: val }));
                            }
                          }}
                          className={`min-h-[42px] px-3 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            active ? 'kindle-btn-active' : 'kindle-btn-secondary'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                          <span>{lbl}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {mode === 'lihkab' ? (
                  <SwitchRow
                    label={`Maktu hariç alt sınırı uygula (${formatTL(activeLihkabTariff.minFloor)})`}
                    description="Açıklamalar Madde 5: maktu ücretler hariç hesaplanan bedel alt sınırın altında kalamaz."
                    checked={lihkab.applyMinFloor}
                    onChange={(c) => setLihkab((p) => ({ ...p, applyMinFloor: c }))}
                  />
                ) : (
                  <>
                    <div className="space-y-1">
                      <label
                        htmlFor="oda-vat-rate"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        KDV oranı (%)
                      </label>
                      <input
                        id="oda-vat-rate"
                        type="number"
                        min={0}
                        max={100}
                        value={oda.vatRate}
                        onChange={(e) =>
                          setOda((p) => ({
                            ...p,
                            vatRate: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                          }))
                        }
                        className="w-32 min-h-[42px] px-3 rounded-xl border border-slate-300 bg-slate-50 font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <SwitchRow
                      label="İmar uygulaması alt sınırını uygula (67.500 TL)"
                      description="Poz I için hesaplanan bedel alt sınırın altında kalırsa 67.500 TL alınır."
                      checked={oda.applyMinFloor}
                      onChange={(c) => setOda((p) => ({ ...p, applyMinFloor: c }))}
                    />
                  </>
                )}
              </div>
            )}
          </section>

          {/* Disclaimer Footer */}
          <p className="text-[11px] text-slate-500 text-center leading-relaxed px-2 pb-4">
            Bu hesap bilgilendirme amaçlıdır; resmî tarife metni esastır. Rakamlar TMMOB Harita ve Kadastro Mühendisleri Odası 2027/1 ücret cetveli ile TKGM 2025, 2026/1 ve 2026 Güncel Lisanslı Büro Hizmet Ücretleri PDF tarifelerinden alınmıştır.
          </p>
        </div>
      </div>

      {/* Searchable Picker Modals */}
      <SearchPickerModal
        open={activePicker === 'lihkab-op'}
        title="İşlem seçin"
        placeholder="İşlem ara..."
        options={lihkabOpOptions}
        selectedValue={lihkab.operationId}
        onSelect={handleSelectLihkabOp}
        onClose={() => setActivePicker(null)}
      />
      <SearchPickerModal
        open={activePicker === 'lihkab-province'}
        title="İl seçin"
        placeholder="İl ara..."
        options={provinceOptions}
        selectedValue={lihkab.province}
        onSelect={(prov) => setLihkab((p) => ({ ...p, province: prov }))}
        onClose={() => setActivePicker(null)}
      />
      <SearchPickerModal
        open={activePicker === 'oda-poz'}
        title="İş (poz) seçin"
        placeholder="İş (poz) ara..."
        options={odaPozOptions}
        selectedValue={oda.pozId}
        onSelect={handleSelectOdaPoz}
        onClose={() => setActivePicker(null)}
      />
      <SearchPickerModal
        open={activePicker === 'oda-province'}
        title="İl seçin"
        placeholder="İl ara..."
        options={provinceOptions}
        selectedValue={oda.province}
        onSelect={handleSelectOdaProvince}
        onClose={() => setActivePicker(null)}
      />
      <SearchPickerModal
        open={activePicker === 'oda-district'}
        title={`${oda.province} · İlçe seçin`}
        placeholder="İlçe ara..."
        options={odaDistrictOptions}
        selectedValue={oda.district}
        onSelect={(dist) => setOda((p) => ({ ...p, district: dist }))}
        onClose={() => setActivePicker(null)}
      />

      {/* In-App Official PDF Viewer Modal (Oda Cetveli 2027/1 & TKGM LİHKAB 2025/2026-1/2026-Güncel) */}
      {pdfModalOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={pdfSource === 'oda' ? HKMO_2027_1_PDF_TITLE : activeLihkabDoc.title}
        >
          <div className="shrink-0 kindle-bar pt-safe border-b px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                {pdfSource === 'oda'
                  ? 'HKMO 2027/1 Ücret Cetveli & Yöresel Katsayılar'
                  : activeLihkabDoc.title}
              </h2>
              <p className="text-[11px] font-mono text-slate-500">
                {pdfSource === 'oda'
                  ? `01.01.2027 – 30.06.2027 · Sayfa ${pdfPage} / 20`
                  : `${activeLihkabDoc.subtitle} · Sayfa ${pdfPage} / 4`}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={pdfSource === 'oda' ? odaPdfUrl : lihkabPdfUrl}
                download={
                  pdfSource === 'oda'
                    ? 'HKMO-2027-1-Ucret-Cetveli-ve-Yoresel-Katsayilar.pdf'
                    : activeLihkabDoc.downloadName
                }
                className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">İndir</span>
              </a>
              <button
                type="button"
                onClick={() => setPdfModalOpen(false)}
                aria-label="PDF görünümünü kapat"
                className="min-h-[38px] px-3 rounded-xl border kindle-btn-primary text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Kapat</span>
              </button>
            </div>
          </div>

          {/* Quick Jump & Period Switch Bar inside PDF Viewer */}
          <div className="shrink-0 kindle-surface border-b px-3 sm:px-5 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {pdfSource === 'lihkab' && (
              <>
                {LIHKAB_PERIOD_ORDER.map((per) => {
                  const active = lihkab.period === per;
                  return (
                    <button
                      key={`pdf-per-${per}`}
                      type="button"
                      onClick={() => setLihkab((p) => ({ ...p, period: per }))}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                      }`}
                    >
                      {LIHKAB_PERIOD_DOCS[per].shortLabel}
                    </button>
                  );
                })}
                <span className="h-5 w-px bg-slate-300 mx-1 shrink-0" aria-hidden="true" />
                {[
                  { label: `Seçili İşlem (s.${selectedLihkabOp.pdfPage})`, page: selectedLihkabOp.pdfPage },
                  { label: 's.1 · Aplikasyon & Cins', page: 1 },
                  { label: 's.2 · Birleştirme & Yer Gösterme', page: 2 },
                  { label: 's.3 · İl Katsayıları & ZTT', page: 3 },
                  { label: 's.4 · Açıklamalar & Röperli', page: 4 },
                ].map((jump) => (
                  <button
                    key={`${jump.label}-${jump.page}`}
                    type="button"
                    onClick={() => setPdfPage(jump.page)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      pdfPage === jump.page ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    {jump.label}
                  </button>
                ))}
              </>
            )}

            {pdfSource === 'oda' &&
              [
                { label: `Seçili Poz (${selectedOdaPoz.code})`, page: selectedOdaPoz.pdfPage },
                { label: 'Kapak', page: 1 },
                { label: 'Sunuş (%13)', page: 3 },
                { label: 'Poz I–II', page: 4 },
                { label: 'Poz V (Yapı Apl.)', page: 6 },
                { label: 'Poz VI–VIII', page: 7 },
                { label: 'Poz IX–XII', page: 8 },
                { label: 'Poz XIII–XVI', page: 9 },
                { label: 'Poz XVII–XIX', page: 10 },
                { label: 'Yöresel Katsayılar', page: 13 },
                { label: 'A Sabiti Tablosu', page: 19 },
                { label: 'Genel Hükümler', page: 20 },
              ].map((jump) => (
                <button
                  key={`${jump.label}-${jump.page}`}
                  type="button"
                  onClick={() => setPdfPage(jump.page)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    pdfPage === jump.page ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  {jump.label}
                </button>
              ))}
          </div>

          <div className="flex-1 min-h-0 bg-slate-900">
            <iframe
              key={`${pdfSource}-${pdfSource === 'lihkab' ? lihkab.period : '2027/1'}-${pdfPage}`}
              title={pdfSource === 'oda' ? HKMO_2027_1_PDF_TITLE : activeLihkabDoc.title}
              src={`${pdfSource === 'oda' ? odaPdfUrl : lihkabPdfUrl}#page=${pdfPage}`}
              className="w-full h-full border-0 bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
