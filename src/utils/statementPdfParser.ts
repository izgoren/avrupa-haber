import type {
  ExpenseCategory,
  StatementCardSummary,
  StatementTransaction,
  TxType,
} from '../data/ozelStatementsData';
import {
  classifyInvoiceProjectCategory,
  type AccountingPayment,
  type BusinessIncomeEntry,
  type BusinessInvoice,
} from '../data/izgorenHaritaData';

export interface ParsedStatementResult {
  card: StatementCardSummary;
  transactions: StatementTransaction[];
  matchedExistingId?: string;
  reconciliationDiff: number;
  warnings: string[];
}

interface PdfCell {
  x: number;
  str: string;
}

interface PdfRow {
  page: number;
  y: number;
  cells: PdfCell[];
  text: string;
}

const TR_MONTH_MAP: Record<string, string> = {
  ocak: '01',
  oca: '01',
  subat: '02',
  şubat: '02',
  sub: '02',
  şub: '02',
  mart: '03',
  mar: '03',
  nisan: '04',
  nis: '04',
  mayis: '05',
  mayıs: '05',
  may: '05',
  haziran: '06',
  haz: '06',
  temmuz: '07',
  tem: '07',
  agustos: '08',
  ağustos: '08',
  agu: '08',
  ağu: '08',
  eylul: '09',
  eylül: '09',
  eyl: '09',
  ekim: '10',
  eki: '10',
  kasim: '11',
  kasım: '11',
  kas: '11',
  aralik: '12',
  aralık: '12',
  ara: '12',
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function parseTrNumber(raw: string | undefined | null): number | null {
  if (!raw) return null;
  let s = raw.trim();
  if (!s) return null;
  // Strip currency labels, leading asterisks (*.312,28 TL), spaces
  s = s.replace(/\s*TL\b/gi, '').replace(/\*/g, '').replace(/\s+/g, '');
  let trailingPlus = false;
  let leadingPlus = false;
  let negative = false;
  if (s.endsWith('+')) {
    trailingPlus = true;
    s = s.slice(0, -1);
  }
  if (s.startsWith('+')) {
    leadingPlus = true;
    s = s.slice(1);
  }
  if (s.startsWith('-')) {
    negative = true;
    s = s.slice(1);
  }
  if (!/^\d[\d.,]*$/.test(s)) return null;

  // Determine decimal vs thousand separator
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  let normalized = s;
  if (lastComma > -1 && lastDot > -1) {
    if (lastComma > lastDot) {
      // Turkish: 1.234,56
      normalized = s.replace(/\./g, '').replace(',', '.');
    } else {
      // English: 1,471.00
      normalized = s.replace(/,/g, '');
    }
  } else if (lastComma > -1) {
    const after = s.length - lastComma - 1;
    if (after === 2 || after === 1) {
      normalized = s.replace(',', '.');
    } else {
      normalized = s.replace(/,/g, '');
    }
  } else if (lastDot > -1) {
    const after = s.length - lastDot - 1;
    if (after === 3) {
      // Thousand separator like 275.000
      normalized = s.replace(/\./g, '');
    } else {
      normalized = s;
    }
  }

  const val = Number.parseFloat(normalized);
  if (!Number.isFinite(val)) return null;
  const signed = negative ? -val : val;
  void trailingPlus;
  void leadingPlus;
  return round2(signed);
}

function parseTrDate(raw: string | undefined | null): { date: string; dateIso: string } | null {
  if (!raw) return null;
  const s = raw.trim();
  const numMatch = s.match(/(\d{2})[./-](\d{2})[./-](\d{4})/);
  if (numMatch) {
    const [, dd, mm, yyyy] = numMatch;
    return { date: `${dd}.${mm}.${yyyy}`, dateIso: `${yyyy}-${mm}-${dd}` };
  }
  const wordMatch = s.match(/(\d{1,2})\s+([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+(\d{4})/);
  if (wordMatch) {
    const dd = wordMatch[1].padStart(2, '0');
    const monKey = wordMatch[2].toLocaleLowerCase('tr-TR');
    const mm = TR_MONTH_MAP[monKey];
    if (mm) {
      const yyyy = wordMatch[3];
      return { date: `${dd}.${mm}.${yyyy}`, dateIso: `${yyyy}-${mm}-${dd}` };
    }
  }
  return null;
}

function slugifyBank(bank: string): string {
  const lower = bank.toLocaleLowerCase('tr-TR');
  if (lower.includes('vakıf') || lower.includes('vakif')) return 'vakif';
  if (lower.includes('enpara')) return 'enpara';
  if (lower.includes('garanti')) return 'garanti';
  if (lower.includes('kuveyt')) return 'kuveyt';
  if (lower.includes('iş bank') || lower.includes('isbank') || lower.includes('maximum')) return 'isbank';
  if (lower.includes('yapı kredi') || lower.includes('yapi kredi')) return 'yapikredi';
  if (lower.includes('akbank')) return 'akbank';
  if (lower.includes('ziraat')) return 'ziraat';
  if (lower.includes('qnb') || lower.includes('finans')) return 'qnb';
  if (lower.includes('halk')) return 'halkbank';
  if (lower.includes('deniz')) return 'denizbank';
  if (lower.includes('teb')) return 'teb';
  if (lower.includes('ing')) return 'ing';
  return lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'kart';
}

function extractLast4(masked: string): string {
  const m = masked.match(/(\d{4})\s*$/);
  if (m) return m[1];
  const digits = masked.replace(/\D/g, '');
  return digits.slice(-4) || '0000';
}

function titleCaseName(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((w) =>
      w.length > 0
        ? w[0].toLocaleUpperCase('tr-TR') + w.slice(1).toLocaleLowerCase('tr-TR')
        : ''
    )
    .join(' ');
}

export function categorizeMerchant(
  rawMerchant: string,
  txType: TxType
): { category: ExpenseCategory; merchantGroup: string } {
  if (txType === 'faiz') {
    return { category: 'Faiz & Vergi', merchantGroup: rawMerchant.includes('Garanti') ? 'Garanti BBVA Faiz' : rawMerchant.includes('Vakıf') ? 'VakıfBank Faiz' : 'Faiz & Vergi' };
  }
  if (txType === 'iade') {
    const clean = rawMerchant.replace(/^İADE\s*\/?\s*/i, '').trim();
    const base = categorizeMerchant(clean, 'pesin');
    return { category: 'İade & Düzeltme', merchantGroup: base.merchantGroup };
  }

  const u = rawMerchant.toLocaleUpperCase('tr-TR');

  // Sağlık
  if (/(HASTANE|DORUK|ECZANE|SIHHAT|KLİNİK|KLINIK|TIP MERKEZ|DOKTOR|DİŞ|DIS |MEDİKAL|MEDIKAL|OPTİK|OPTIK|FEYZA VURAT|SAGLIK|SAĞLIK|ACIBADEM|MEMORIAL|MEDICANA)/i.test(u)) {
    if (u.includes('DORUK')) return { category: 'Sağlık', merchantGroup: 'Özel Doruk Nilüfer Hastanesi' };
    if (u.includes('FEYZA VURAT')) return { category: 'Sağlık', merchantGroup: 'Feyza Vurat Aktaş' };
    if (u.includes('SIHHAT')) return { category: 'Sağlık', merchantGroup: 'Sıhhat Eczanesi' };
    return { category: 'Sağlık', merchantGroup: cleanMerchantGroup(rawMerchant) };
  }

  // Vergi & Resmi
  if (/(VERGİ|VERGI|SETBAŞI VER|SETBASI VER|VERASET VD|GİB|GIB|MALİYE|MALIYE|BELEDİYE|BELEDIYE|NOTER|TAPU|HARÇ|HARC|SGK|E-DEVLET|NÜFUS)/i.test(u)) {
    if (u.includes('SETBAŞI') || u.includes('SETBASI')) return { category: 'Vergi & Resmi', merchantGroup: 'Setbaşı Vergi Dairesi' };
    if (u.includes('VERASET')) return { category: 'Vergi & Resmi', merchantGroup: 'Bursa Veraset VD' };
    return { category: 'Vergi & Resmi', merchantGroup: cleanMerchantGroup(rawMerchant) };
  }

  // Sigorta & BES
  if (/(SİGORTA|SIGORTA|SIGO|SIG\/|ALLIANZ|MAPFRE|AXA|HDİ|HDI|SOMPO|NEOVA|ANADOLU HAYAT|BES KATKI|EMEKLİLİK|EMEKLILIK|ZURICH|RAY SİG|UNICO|ETHICA)/i.test(u)) {
    if (u.includes('MAPFRE')) return { category: 'Sigorta & BES', merchantGroup: 'Mapfre Sigorta' };
    if (u.includes('ALLIANZ')) return { category: 'Sigorta & BES', merchantGroup: 'Allianz' };
    if (u.includes('SOMPO')) return { category: 'Sigorta & BES', merchantGroup: 'Sompo Sigorta' };
    if (u.includes('AXA')) return { category: 'Sigorta & BES', merchantGroup: 'Axa Sigorta' };
    if (u.includes('HDİ') || u.includes('HDI')) return { category: 'Sigorta & BES', merchantGroup: 'HDİ Sigorta' };
    if (u.includes('TÜRKİYE SİG') || u.includes('TURKIYE SIG')) return { category: 'Sigorta & BES', merchantGroup: 'Türkiye Sigorta' };
    if (u.includes('NEOVA')) return { category: 'Sigorta & BES', merchantGroup: 'Neova Sigorta' };
    return { category: 'Sigorta & BES', merchantGroup: cleanMerchantGroup(rawMerchant) };
  }

  // Market
  if (/(BİM|BIM[\s\-A./]|CARREFOUR|PAYFOUR|A101|ŞOK |SOK MARKET|MİGROS|MIGROS|ONUR MARKET|YUNUSEMRE MARKET|MARKET|SÜPERMARKET|SUPERMARKET|FİLE |FILE MARKET|MACRO|METRO GROSS|HAKMAR|ÇAĞDAŞ|TARIM KREDİ)/i.test(u)) {
    if (u.includes('BİM') || /BIM[\s\-A./]/.test(u) || u === 'BIM') return { category: 'Market', merchantGroup: 'BİM' };
    if (u.includes('CARREFOUR') || u.includes('PAYFOUR')) return { category: 'Market', merchantGroup: 'Payfour CarrefourSA' };
    if (u.includes('A101')) return { category: 'Market', merchantGroup: 'A101' };
    if (u.includes('MİGROS') || u.includes('MIGROS')) return { category: 'Market', merchantGroup: 'Migros' };
    if (u.includes('ONUR MARKET')) return { category: 'Market', merchantGroup: 'Onur Market' };
    if (u.includes('YUNUSEMRE')) return { category: 'Market', merchantGroup: 'Yunusemre Market' };
    return { category: 'Market', merchantGroup: cleanMerchantGroup(rawMerchant) };
  }

  // Giyim
  if (/(LCWAIKIKI|LC WAIKIKI|SUPERSTEP|NIKE|ADIDAS|PUMA|U\.S\. POLO|US POLO|ZARA|MANGO|H&M|DEFACTO|KOTON|MAVİ|MAVI |BOYNER|FLO |AYAKKABI|GİYİM|GIYIM|TEKSTİL|TEKSTIL|DECATHLON|KORAY SPOR|PULL&BEAR|BERSHKA|STRADIVARIUS|NETWORK|BEYMEN|ALTINYILDIZ|KİĞILI|SARAR)/i.test(u)) {
    if (u.includes('LCWAIKIKI') || u.includes('LC WAIKIKI')) return { category: 'Giyim', merchantGroup: 'LC Waikiki' };
    if (u.includes('SUPERSTEP')) return { category: 'Giyim', merchantGroup: 'SuperStep' };
    if (u.includes('NIKE')) return { category: 'Giyim', merchantGroup: 'Nike Koray Spor' };
    if (u.includes('POLO')) return { category: 'Giyim', merchantGroup: 'U.S. Polo' };
    return { category: 'Giyim', merchantGroup: cleanMerchantGroup(rawMerchant) };
  }

  // Akaryakıt
  if (/(TOTAL|OPET|SHELL|PETROL|AKARYAKIT|BP |AYTEMİZ|AYTEMIZ|LUKOIL|TP PETROL|ALPET|SİMPET|SIMPET|TERCİH NAKLİYAT|TERCIH NAKLIYAT|YAKIT)/i.test(u)) {
    if (u.includes('TOTAL') || u.includes('SİMPET') || u.includes('SIMPET')) return { category: 'Akaryakıt', merchantGroup: 'Total Simpet' };
    if (u.includes('TERCIH') || u.includes('TERCİH')) return { category: 'Akaryakıt', merchantGroup: 'Tercih Nakliyat Akaryakıt' };
    if (u.includes('OPET')) return { category: 'Akaryakıt', merchantGroup: 'Opet Yıldırım' };
    return { category: 'Akaryakıt', merchantGroup: cleanMerchantGroup(rawMerchant) };
  }

  // Araç & Bakım
  if (/(OTOMOTİV|OTOMOTIV|AKO |LASTİK|LASTIK|OTO |SERVİS|SERVIS|KARAYOLLARI|OGS|HGS|OTOPARK|TÜVTÜRK|TUVTURK|YIKAMA|BAKIM|MİCHELİN|BRİDGESTONE|PETLAS)/i.test(u)) {
    if (u.includes('DAVET')) return { category: 'Araç & Bakım', merchantGroup: 'Davet Otomotiv' };
    if (u.includes('AKO')) return { category: 'Araç & Bakım', merchantGroup: 'AKO Çankaya' };
    if (u.includes('KARAYOLLARI') || u.includes('HGS') || u.includes('OGS')) return { category: 'Araç & Bakım', merchantGroup: 'Karayolları HGS' };
    return { category: 'Araç & Bakım', merchantGroup: cleanMerchantGroup(rawMerchant) };
  }

  // Fatura & İletişim
  if (/(ELEKTRİK|ELEKTRIK|BURSA SU|BUSKİ|İSKİ|ASKİ|DOĞALGAZ|DOGALGAZ|BURSAGAZ|İGDAŞ|TTNET|TÜRK TELEKOM|TURK TELEKOM|TURKCELL|VODAFONE|SUPERONLINE|TURKNET|FATURA)/i.test(u)) {
    if (u.includes('ULUDAG') || u.includes('ULUDAĞ')) return { category: 'Fatura & İletişim', merchantGroup: 'Uludağ Elektrik' };
    if (u.includes('BURSA SU')) return { category: 'Fatura & İletişim', merchantGroup: 'Bursa Su' };
    if (u.includes('TTNET')) return { category: 'Fatura & İletişim', merchantGroup: 'TTNET' };
    if (u.includes('TURKCELL')) return { category: 'Fatura & İletişim', merchantGroup: 'Turkcell' };
    return { category: 'Fatura & İletişim', merchantGroup: cleanMerchantGroup(rawMerchant) };
  }

  // Dijital Abonelik
  if (/(APPLE\.COM|GOOGLE ONE|GOOGLE \*|NETFLIX|SPOTIFY|YOUTUBE|CHATBOTGPT|OPENAI|CLAUDE|ANTHROPIC|ICLOUD|DISNEY|EXXEN|BLUTV|GAIN|AMAZON PRIME|MICROSOFT|ADOBE|CANVA|HONG KONG|PATREON|STEAM|PLAYSTATION)/i.test(u)) {
    if (u.includes('APPLE')) return { category: 'Dijital Abonelik', merchantGroup: 'Apple' };
    if (u.includes('GOOGLE ONE')) return { category: 'Dijital Abonelik', merchantGroup: 'Google One' };
    if (u.includes('CHATBOTGPT')) return { category: 'Dijital Abonelik', merchantGroup: 'Chatbotgpt.app' };
    return { category: 'Dijital Abonelik', merchantGroup: cleanMerchantGroup(rawMerchant) };
  }

  // Yeme-İçme & Sosyal
  if (/(KÖFTECİ|KOFTECI|KOMAGENE|ÇİĞKÖFTE|CIGKOFTE|RESTORAN|LOKANTA|CAFE|KAFE|KAHVE|STARBUCKS|BURGER|PİZZA|PIZZA|DÖNER|DONER|KEBAP|PASTANE|SUSAM SOKAĞI|SUSAM SOKAGI|BİLETİNİAL|BILETINIAL|SİNEMA|SINEMA|TİYATRO|OYUN|ZEPLINX|ŞUBADAP|SUBADAP|AQUA |OTEL|HOTEL|NİLÜFER ATA|NILUFER ATA|YEMEKSEPETİ|GETİRYEMEK|TRENDYOL YEMEK|MADO|SİMİT)/i.test(u)) {
    if (u.includes('KOFTECI YUSUF') || u.includes('KÖFTECİ YUSUF')) return { category: 'Yeme-İçme & Sosyal', merchantGroup: 'Köfteci Yusuf' };
    if (u.includes('KOMAGENE')) return { category: 'Yeme-İçme & Sosyal', merchantGroup: 'Komagene' };
    if (u.includes('BILETINIAL') || u.includes('BİLETİNİAL')) return { category: 'Yeme-İçme & Sosyal', merchantGroup: 'Biletinial' };
    if (u.includes('AQUA MER')) return { category: 'Yeme-İçme & Sosyal', merchantGroup: 'Aqua Merinos' };
    if (u.includes('NİLÜFER ATA') || u.includes('NILUFER ATA')) return { category: 'Yeme-İçme & Sosyal', merchantGroup: 'Bursa Nilüfer Ata' };
    if (u.includes('SUSAM SOK')) return { category: 'Yeme-İçme & Sosyal', merchantGroup: 'Susam Sokağı' };
    if (u.includes('ŞUBADAP') || u.includes('SUBADAP')) return { category: 'Yeme-İçme & Sosyal', merchantGroup: 'Şubadap' };
    if (u.includes('ZEPLINX')) return { category: 'Yeme-İçme & Sosyal', merchantGroup: 'Zeplinx Oyun' };
    return { category: 'Yeme-İçme & Sosyal', merchantGroup: cleanMerchantGroup(rawMerchant) };
  }

  // E-Ticaret & Mağaza
  if (u.includes('HEPSIBURADA') || u.includes('HEPSIPAY') || u.includes('HEPSIBU')) {
    return { category: 'E-Ticaret & Mağaza', merchantGroup: 'Hepsiburada' };
  }
  if (u.includes('AMAZON')) return { category: 'E-Ticaret & Mağaza', merchantGroup: 'Amazon Türkiye' };
  if (u.includes('TRENDYOL')) return { category: 'E-Ticaret & Mağaza', merchantGroup: 'Trendyol' };
  if (u.includes('CIFTCILER') || u.includes('ÇİFTÇİLER')) return { category: 'E-Ticaret & Mağaza', merchantGroup: 'Çiftçiler Birlik' };
  if (u.includes('GAMA MAĞAZ') || u.includes('GAMA MAGAZ')) return { category: 'E-Ticaret & Mağaza', merchantGroup: 'Gama Mağazacılık' };
  if (u.includes('YILDIRIM TICA')) return { category: 'E-Ticaret & Mağaza', merchantGroup: 'Yıldırım Ticaret' };

  return { category: 'E-Ticaret & Mağaza', merchantGroup: cleanMerchantGroup(rawMerchant) };
}

function cleanMerchantGroup(raw: string): string {
  const cleaned = raw
    .replace(/\b(BURSA|ISTANBUL|İSTANBUL|ANKARA|YALOVA|DENİZLİ|DENIZLI|TR|TUR|A\.Ş\.|A\.S\.|LTD|STI|ŞTİ|TIC|TİC)\b/gi, '')
    .replace(/\d+\.\s*Taksit.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 32);
  return cleaned ? titleCaseName(cleaned) : raw.trim().slice(0, 32);
}

async function extractPdfRows(data: Uint8Array): Promise<PdfRow[]> {
  const { getDocumentProxy } = await import('unpdf');
  const pdf = await getDocumentProxy(data);
  const allRows: PdfRow[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const tc = await page.getTextContent();
    const pageRows: { y: number; cells: PdfCell[] }[] = [];

    for (const item of tc.items) {
      if (!('str' in item)) continue;
      const str = item.str.trim();
      if (!str) continue;
      const x = Array.isArray(item.transform) ? Number(item.transform[4]) || 0 : 0;
      const y = Array.isArray(item.transform) ? Number(item.transform[5]) || 0 : 0;

      let row = pageRows.find((r) => Math.abs(r.y - y) <= 2.8);
      if (!row) {
        row = { y, cells: [] };
        pageRows.push(row);
      }
      row.cells.push({ x, str });
    }

    pageRows.sort((a, b) => b.y - a.y);
    for (const r of pageRows) {
      r.cells.sort((a, b) => a.x - b.x);
      allRows.push({
        page: p,
        y: r.y,
        cells: r.cells,
        text: r.cells.map((c) => c.str).join(' | '),
      });
    }
  }

  return allRows;
}

function detectBank(fullText: string): string {
  const u = fullText.toLocaleUpperCase('tr-TR');
  if (u.includes('VAKIFBANK') || u.includes('WORLDPUAN') || u.includes('VB MÜŞTERİ NO')) return 'VakıfBank';
  if (u.includes('ENPARA')) return 'Enpara Bank';
  if (u.includes('GARANTİ BANKASI') || u.includes('GARANTI BANKASI') || u.includes('SHOP&FLY') || u.includes('BONUSFLAŞ')) return 'Garanti BBVA';
  if (u.includes('KUVEYT TÜRK') || u.includes('KUVEYTTURK') || u.includes('SAĞLAM KART') || u.includes('ALTIN PUAN')) return 'Kuveyt Türk';
  if (u.includes('ISBANK.COM.TR') || u.includes('MAXIMUM.COM.TR') || u.includes('MAXIPUAN')) return 'İş Bankası';
  if (u.includes('YAPI KREDİ') || u.includes('YAPI KREDI')) return 'Yapı Kredi';
  if (u.includes('AKBANK') || u.includes('AXESS')) return 'Akbank';
  if (u.includes('ZİRAAT') || u.includes('BANKKART')) return 'Ziraat Bankası';
  if (u.includes('QNB') || u.includes('FİNANSBANK')) return 'QNB';
  if (u.includes('HALKBANK') || u.includes('PARAF')) return 'Halkbank';
  if (u.includes('DENİZBANK') || u.includes('DENIZBANK')) return 'DenizBank';
  if (u.includes('TEB ')) return 'TEB';
  return 'Kredi Kartı';
}

function findValueByLabel(rows: PdfRow[], labelRegex: RegExp): string | null {
  for (const row of rows) {
    for (let i = 0; i < row.cells.length; i++) {
      if (labelRegex.test(row.cells[i].str)) {
        // Look at remaining cells on the same row
        for (let j = i + 1; j < row.cells.length; j++) {
          const val = row.cells[j].str.trim();
          if (val && val !== ':' && val !== '/') {
            return val;
          }
        }
        // Check inline colon in same cell
        const inline = row.cells[i].str.split(':').slice(1).join(':').trim();
        if (inline) return inline;
      }
    }
  }
  return null;
}

function findAmountByLabel(rows: PdfRow[], labelRegex: RegExp): number | null {
  for (const row of rows) {
    for (let i = 0; i < row.cells.length; i++) {
      if (labelRegex.test(row.cells[i].str)) {
        for (let j = i + 1; j < row.cells.length; j++) {
          const parsed = parseTrNumber(row.cells[j].str);
          if (parsed !== null) return parsed;
        }
        const m = row.cells[i].str.match(/([+-]?\s*\*?[\d.]+,\d{2})/);
        if (m) {
          const parsed = parseTrNumber(m[1]);
          if (parsed !== null) return parsed;
        }
      }
    }
  }
  return null;
}

function markZeroNetRefundPairs(txs: StatementTransaction[]): void {
  const refundIndices = txs
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t.amount < 0);

  for (const { t: refTx } of refundIndices) {
    const absAmt = round2(Math.abs(refTx.amount));
    const match = txs.find(
      (cand) =>
        cand.id !== refTx.id &&
        cand.amount > 0 &&
        round2(cand.amount) === absAmt &&
        cand.type !== 'iade' &&
        (cand.merchantGroup === refTx.merchantGroup ||
          cand.merchant.toLocaleUpperCase('tr-TR').slice(0, 6) ===
            refTx.merchant.replace(/^İADE\s*\/?\s*/i, '').toLocaleUpperCase('tr-TR').slice(0, 6))
    );
    if (match) {
      match.type = 'iade';
      match.category = 'İade & Düzeltme';
      match.remainingInstallments = undefined;
      match.remainingUnitAmount = undefined;
      match.note = `${refTx.date} tarihli iade ile birebir mahsuplaştı (net 0 TL).`;
    }
  }
}

function parseVakifBank(
  rows: PdfRow[],
  fullText: string,
  fileName: string
): { card: StatementCardSummary; transactions: StatementTransaction[]; warnings: string[] } {
  const warnings: string[] = [];
  const rawCardNo = findValueByLabel(rows, /^Kart No$/i) || '4799********0000';
  const last4 = extractLast4(rawCardNo);
  const maskedNo = rawCardNo.replace(/(\d{4})(\*+)(\d{4})/, '$1 **** **** $3');
  const cardId = `vakif-${last4}`;

  const currentDebt = findAmountByLabel(rows, /^Dönem Borcunuz$/i) ?? 0;
  const minPayment = findAmountByLabel(rows, /^Asgari Ödeme Tutarı$/i) ?? 0;
  const cardLimit = findAmountByLabel(rows, /^Limitiniz$/i) ?? 0;
  const previousBalance =
    findAmountByLabel(rows, /^Önceki Hesap Bakiyesi$/i) ??
    findAmountByLabel(rows, /ÖNCEKİ DÖNEM HESAP ÖZETİ/i) ??
    0;
  const paymentsRaw = findAmountByLabel(rows, /^Ödemeler$/i) ?? 0;
  const paymentsMade = Math.abs(paymentsRaw);
  const interestAndFees = findAmountByLabel(rows, /^Toplam Faiz ve Ücretler$/i) ?? 0;

  const stmtDate = parseTrDate(findValueByLabel(rows, /^Hesap Kesim Tarihi$/i)) ?? {
    date: '05.12.2026',
    dateIso: '2026-12-05',
  };
  const dueDate = parseTrDate(findValueByLabel(rows, /^Son Ödeme Tarihi$/i)) ?? stmtDate;
  const nextStmt = parseTrDate(findValueByLabel(rows, /^Bir Sonraki Hesap Kesim Tarihi$/i));
  const nextDue = parseTrDate(findValueByLabel(rows, /^Bir Sonraki Son Ödeme Tarihi$/i));

  let monthlyInterestRate = 3.58;
  let monthlyDelayRate = 3.88;
  const akdiRow = rows.find((r) => /Akdi Faiz Oranı/i.test(r.text));
  if (akdiRow) {
    const m = akdiRow.text.match(/%(\d+,\d+)/);
    if (m) monthlyInterestRate = parseTrNumber(m[1]) ?? monthlyInterestRate;
  }
  const gecikmeRow = rows.find((r) => /Gecikme Faiz Oranı/i.test(r.text));
  if (gecikmeRow) {
    const m = gecikmeRow.text.match(/%(\d+,\d+)/);
    if (m) monthlyDelayRate = parseTrNumber(m[1]) ?? monthlyDelayRate;
  }

  // Worldpuan table
  let rewardBalance = 0;
  let rewardEarned = 0;
  const wpHeaderIdx = rows.findIndex((r) => /Worldpuan\(TL\)/i.test(r.text) && /Devreden/i.test(r.text));
  if (wpHeaderIdx >= 0 && rows[wpHeaderIdx + 1]) {
    const nums = rows[wpHeaderIdx + 1].cells
      .map((c) => parseTrNumber(c.str))
      .filter((v): v is number => v !== null);
    if (nums.length >= 4) {
      rewardEarned = nums[1];
      rewardBalance = nums[3];
    }
  }

  let cardHolder: string | undefined;
  const holderMatch = fullText.match(/Sayın\s+([A-ZÇĞİÖŞÜ\s]{4,35})/);
  if (holderMatch) {
    const candidate = titleCaseName(holderMatch[1].split('\n')[0]);
    if (candidate && !/serdar yılmaz/i.test(candidate)) cardHolder = candidate;
  }

  const transactions: StatementTransaction[] = [];
  let currentSubCard: string | undefined;
  let inTable = false;
  let txIdx = 1;

  for (const row of rows) {
    if (/İŞLEM TARİHİ/i.test(row.text) && /AÇIKLAMA/i.test(row.text)) {
      inTable = true;
      continue;
    }
    if (/^HESAP ÖZETİ$/i.test(row.text.trim()) || /FAİZ ORANLARI/i.test(row.text)) {
      inTable = false;
      continue;
    }
    if (!inTable) continue;

    const firstCell = row.cells[0]?.str.trim() || '';
    // Subcard headers
    const subCardMatch = row.text.match(/^(\d{4}\*+\d{4})\s+/);
    if (subCardMatch && !/Toplam Harcama/i.test(row.text)) {
      currentSubCard = subCardMatch[1];
      continue;
    }
    if (/^Mobil Ödeme\b/i.test(firstCell) && !/Toplam Harcama/i.test(row.text)) {
      currentSubCard = 'Mobil Ödeme';
      continue;
    }
    if (/Toplam Harcama Tutarı/i.test(row.text)) {
      continue;
    }

    const parsedDate = parseTrDate(firstCell);
    if (!parsedDate) continue;

    const restCells = row.cells.slice(1);
    if (restCells.length === 0) continue;

    const joinedDesc = restCells.map((c) => c.str).join(' ');
    if (/ÖNCEKİ DÖNEM/i.test(joinedDesc) || /ÖDEMENİZ İÇİN TEŞEKKÜR/i.test(joinedDesc)) {
      continue;
    }
    // Continuation payment line like "16.11.2026 | +33.918,22"
    if (restCells.length === 1 && /^\+[\d.,]+$/.test(restCells[0].str.trim())) {
      continue;
    }
    // Campaign Worldpuan bonus lines (amount sits in far-right Worldpuan column, not TUTAR)
    if (/Kampanyası/i.test(joinedDesc)) {
      continue;
    }

    // Locate the TUTAR cell: first numeric cell with Turkish 2-decimal format
    let amountCellIdx = -1;
    let rawAmountStr = '';
    for (let i = 0; i < restCells.length; i++) {
      const cellStr = restCells[i].str.trim();
      if (/^[+-]?[\d.]+,\d{2}$/.test(cellStr)) {
        amountCellIdx = i;
        rawAmountStr = cellStr;
        break;
      }
    }
    if (amountCellIdx === -1) continue;

    const rawVal = parseTrNumber(rawAmountStr);
    if (rawVal === null || rawVal === 0) continue;

    const isRefund = rawAmountStr.startsWith('+');
    const amount = isRefund ? -Math.abs(rawVal) : Math.abs(rawVal);

    const descParts = restCells.slice(0, amountCellIdx).map((c) => c.str.trim());
    const afterParts = restCells.slice(amountCellIdx + 1).map((c) => c.str.trim());
    const rawDesc = descParts.join(' ').replace(/\s+/g, ' ').trim();
    if (!rawDesc) continue;

    let txType: TxType = isRefund ? 'iade' : 'pesin';
    let installmentLabel: string | undefined;
    let remainingInstallments: number | undefined;
    let remainingUnitAmount: number | undefined;

    if (!isRefund && /(FAİZ|FAIZ|BSMV|KKDF)/i.test(rawDesc)) {
      txType = 'faiz';
    } else if (!isRefund) {
      const instInDesc = rawDesc.match(/(\d+)\.\s*Taksit/i);
      const afterJoined = afterParts.join(' ');
      const remMatch = afterJoined.match(/(\d+)\s*[xX]\s*([\d.]+,\d{2})/);
      const isLast = /Son\s*Taksit/i.test(afterJoined);

      if (instInDesc || remMatch || isLast) {
        txType = 'taksit';
        const curNum = instInDesc ? Number(instInDesc[1]) : 1;
        if (isLast) {
          remainingInstallments = 0;
          remainingUnitAmount = 0;
          installmentLabel = `Son Taksit (${curNum}/${curNum})`;
        } else if (remMatch) {
          remainingInstallments = Number(remMatch[1]);
          remainingUnitAmount = parseTrNumber(remMatch[2]) ?? amount;
          const totalInst = curNum + remainingInstallments;
          installmentLabel = `${curNum}/${totalInst} Taksit`;
        } else {
          installmentLabel = `${curNum}. Taksit`;
          remainingInstallments = 0;
          remainingUnitAmount = 0;
        }
      }
    } else {
      const iadeInst = rawDesc.match(/(\d+)\.\s*İade/i);
      if (iadeInst) installmentLabel = `${iadeInst[1]}. İade`;
    }

    const cleanMerchant = rawDesc.replace(/\s+\d+\.\s*Taksit\s*$/i, '').trim();
    const { category, merchantGroup } = categorizeMerchant(cleanMerchant, txType);

    transactions.push({
      id: `${cardId}-pdf-${String(txIdx++).padStart(2, '0')}`,
      cardId,
      subCard: currentSubCard,
      date: parsedDate.date,
      dateIso: parsedDate.dateIso,
      merchant: cleanMerchant,
      merchantGroup,
      category,
      amount,
      type: txType,
      installmentLabel,
      remainingInstallments,
      remainingUnitAmount,
    });
  }

  markZeroNetRefundPairs(transactions);

  const minPct = currentDebt > 0 ? Math.round((minPayment / currentDebt) * 100) : 40;
  const card: StatementCardSummary = {
    id: cardId,
    bank: 'VakıfBank',
    cardName: `World (${last4})`,
    cardHolder,
    maskedNo,
    statementDate: stmtDate.date,
    dueDate: dueDate.date,
    dueDateIso: dueDate.dateIso,
    nextStatementDate: nextStmt?.date || '',
    nextDueDate: nextDue?.date || '',
    previousBalance,
    paymentsMade,
    currentDebt,
    minPayment,
    minPaymentRatePct: minPct,
    cardLimit,
    sharedLimitNote: cardLimit === 400000 ? 'VakıfBank ortak 400.000 TL limit' : undefined,
    interestAndFees,
    monthlyInterestRate,
    monthlyDelayRate,
    rewardName: 'Worldpuan',
    rewardBalance,
    rewardEarnedThisCycle: rewardEarned,
    sourceFileName: fileName,
    updatedAtIso: new Date().toISOString(),
    statusNote:
      interestAndFees > 0
        ? `PDF’den güncellendi · ${interestAndFees.toFixed(2).replace('.', ',')} TL faiz/ücret oluştu`
        : `PDF’den güncellendi · 0 TL faiz · ${rewardBalance.toFixed(2).replace('.', ',')} TL Worldpuan`,
  };

  return { card, transactions, warnings };
}

function parseEnpara(
  rows: PdfRow[],
  fullText: string,
  fileName: string
): { card: StatementCardSummary; transactions: StatementTransaction[]; warnings: string[] } {
  const warnings: string[] = [];
  const rawCardNo = findValueByLabel(rows, /Kredi kartı numarası/i) || '5478 00** **** 0000';
  const last4 = extractLast4(rawCardNo);
  const cardId = `enpara-${last4}`;

  const currentDebt = findAmountByLabel(rows, /^Ekstre borcu$/i) ?? 0;
  const minPayment = findAmountByLabel(rows, /^Minimum ödeme tutarı$/i) ?? 0;
  const cardLimit = findAmountByLabel(rows, /^Kart limiti$/i) ?? 0;
  const availableLimit = findAmountByLabel(rows, /^Kullanılabilir kart limiti$/i) ?? undefined;
  const previousBalance =
    findAmountByLabel(rows, /Bir önceki ekstre bakiyeniz/i) ?? 0;

  const stmtDate = parseTrDate(findValueByLabel(rows, /^Ekstre tarihi$/i)) ?? {
    date: '26.12.2026',
    dateIso: '2026-12-26',
  };
  const dueDate = parseTrDate(findValueByLabel(rows, /^Son ödeme tarihi$/i)) ?? stmtDate;

  let nextStatementDate = '';
  let nextDueDate = '';
  const nextMatch = fullText.match(
    /Bir sonraki ekstrenizin tarihi\s+(\d{2}\/\d{2}\/\d{4}),\s*son ödeme tarihi ise\s+(\d{2}\/\d{2}\/\d{4})/i
  );
  if (nextMatch) {
    nextStatementDate = parseTrDate(nextMatch[1])?.date || '';
    nextDueDate = parseTrDate(nextMatch[2])?.date || '';
  }

  let monthlyInterestRate = 4.08;
  let monthlyDelayRate = 4.38;
  const rateRow = rows.find((r) => /^Aylık/i.test(r.cells[0]?.str || ''));
  if (rateRow) {
    const pcts = rateRow.text.match(/%(\d+,\d+)/g);
    if (pcts && pcts.length >= 4) {
      monthlyInterestRate = parseTrNumber(pcts[0].slice(1)) ?? monthlyInterestRate;
      monthlyDelayRate = parseTrNumber(pcts[3].slice(1)) ?? monthlyDelayRate;
    }
  }

  let paymentsMade = 0;
  let interestAndFees = 0;
  const transactions: StatementTransaction[] = [];
  let currentSubCard: string | undefined;
  let txIdx = 1;

  for (const row of rows) {
    const subMatch = row.text.match(/(\d{4}\s*\d{2}\*+\s*\*+\s*(\d{4}))\s+numaralı\s+(sanal\s+)?kredi kart/i);
    if (subMatch) {
      currentSubCard = subMatch[3] ? `Sanal ${subMatch[2]}` : `5478***${subMatch[2]}`;
      continue;
    }

    const firstCell = row.cells[0]?.str.trim() || '';
    const parsedDate = parseTrDate(firstCell);
    if (!parsedDate) continue;

    const restCells = row.cells.slice(1);
    if (restCells.length < 2) continue;

    const lastCellStr = restCells[restCells.length - 1].str.trim();
    const val = parseTrNumber(lastCellStr);
    if (val === null || val === 0) continue;

    const desc = restCells
      .slice(0, -1)
      .map((c) => c.str.trim())
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (/^Ödeme\s*-/i.test(desc) || (/Ödeme/i.test(desc) && val < 0)) {
      paymentsMade = round2(paymentsMade + Math.abs(val));
      continue;
    }

    let txType: TxType = val < 0 ? 'iade' : 'pesin';
    if (val > 0 && /(FAİZ|FAIZ|BSMV|KKDF)/i.test(desc)) {
      txType = 'faiz';
      interestAndFees = round2(interestAndFees + val);
    }

    let installmentLabel: string | undefined;
    let remainingInstallments: number | undefined;
    let remainingUnitAmount: number | undefined;
    const instMatch = desc.match(/(\d+)\s*\/\s*(\d+)\s*Taksit/i);
    if (instMatch && txType === 'pesin') {
      txType = 'taksit';
      const cur = Number(instMatch[1]);
      const tot = Number(instMatch[2]);
      remainingInstallments = Math.max(0, tot - cur);
      remainingUnitAmount = remainingInstallments > 0 ? val : 0;
      installmentLabel = remainingInstallments === 0 ? `Son Taksit (${cur}/${tot})` : `${cur}/${tot} Taksit`;
    }

    const { category, merchantGroup } = categorizeMerchant(desc, txType);
    transactions.push({
      id: `${cardId}-pdf-${String(txIdx++).padStart(2, '0')}`,
      cardId,
      subCard: currentSubCard,
      date: parsedDate.date,
      dateIso: parsedDate.dateIso,
      merchant: desc,
      merchantGroup,
      category,
      amount: val,
      type: txType,
      installmentLabel,
      remainingInstallments,
      remainingUnitAmount,
    });
  }

  const isCompany = /Şirketim|İş yeri unvanı/i.test(fullText);
  const minPct = currentDebt > 0 ? Math.round((minPayment / currentDebt) * 100) : 10;

  const card: StatementCardSummary = {
    id: cardId,
    bank: 'Enpara Bank',
    cardName: isCompany ? `Şirketim Kredi Kartı (${last4})` : `Enpara Kart (${last4})`,
    maskedNo: rawCardNo,
    statementDate: stmtDate.date,
    dueDate: dueDate.date,
    dueDateIso: dueDate.dateIso,
    nextStatementDate,
    nextDueDate,
    previousBalance,
    paymentsMade,
    currentDebt,
    minPayment,
    minPaymentRatePct: minPct,
    cardLimit,
    availableLimit,
    interestAndFees,
    monthlyInterestRate,
    monthlyDelayRate,
    rewardName: 'Puan Yok',
    rewardBalance: 0,
    rewardEarnedThisCycle: 0,
    sourceFileName: fileName,
    updatedAtIso: new Date().toISOString(),
    statusNote: `PDF’den güncellendi · Aylık %${monthlyInterestRate.toFixed(2).replace('.', ',')} faiz · Son ödeme ${dueDate.date}`,
  };

  return { card, transactions, warnings };
}

function parseGaranti(
  rows: PdfRow[],
  fullText: string,
  fileName: string
): { card: StatementCardSummary; transactions: StatementTransaction[]; warnings: string[] } {
  const warnings: string[] = [];
  const rawCardNo = findValueByLabel(rows, /^Kart No$/i) || '5499 97** **** 0000';
  const last4 = extractLast4(rawCardNo);
  const cardId = `garanti-${last4}`;

  const previousBalance = findAmountByLabel(rows, /^Bir Önceki Ekstre Tutarı$/i) ?? 0;
  const interestAndFees = findAmountByLabel(rows, /^Faiz ve Ücretler$/i) ?? 0;
  const paymentsRaw = findAmountByLabel(rows, /^Ödemeleriniz$/i) ?? 0;
  const paymentsMade = Math.abs(paymentsRaw);
  const currentDebt = findAmountByLabel(rows, /^Toplam Ekstre Borcunuz$/i) ?? 0;
  const minPayment = findAmountByLabel(rows, /^Minimum Ödeme Tutarı$/i) ?? 0;
  const cardLimit = findAmountByLabel(rows, /^Kart Limiti$/i) ?? 0;
  const availableLimit = findAmountByLabel(rows, /^Kullanılabilir Kart Limiti/i) ?? undefined;

  const stmtDate = parseTrDate(findValueByLabel(rows, /^Hesap Kesim Tarihi$/i)) ?? {
    date: '14.12.2026',
    dateIso: '2026-12-14',
  };
  const dueDate = parseTrDate(findValueByLabel(rows, /^Son Ödeme Tarihi$/i)) ?? stmtDate;
  const nextStmt = parseTrDate(findValueByLabel(rows, /^Bir sonraki hesap kesim tarihi$/i));
  const nextDue = parseTrDate(findValueByLabel(rows, /^Bir sonraki son ödeme tarihi$/i));

  const rewardMiles = Math.round(findAmountByLabel(rows, /^Kullanılabilir Mil$/i) ?? 0);
  const rewardEarned = Math.round(findAmountByLabel(rows, /^Bu Dönem Kazanılan Mil$/i) ?? 0);

  let cardHolder: string | undefined;
  const holderRow = rows.find((r) => /Sayın\s+/i.test(r.text));
  if (holderRow) {
    const m = holderRow.text.match(/Sayın\s+([A-ZÇĞİÖŞÜ\s]{4,35}?)(?:\s*\||$)/i);
    if (m) cardHolder = titleCaseName(m[1]);
  }

  let monthlyInterestRate = 3.08;
  let monthlyDelayRate = 3.38;
  const akdiRow = rows.find((r) => /^Akdi Faiz/i.test(r.cells[0]?.str || ''));
  if (akdiRow) {
    const m = akdiRow.text.match(/%(\d+,\d+)/);
    if (m) monthlyInterestRate = parseTrNumber(m[1]) ?? monthlyInterestRate;
  }
  const gecikmeRow = rows.find((r) => /^Gecikme Faizi/i.test(r.cells[0]?.str || ''));
  if (gecikmeRow) {
    const m = gecikmeRow.text.match(/%(\d+,\d+)/);
    if (m) monthlyDelayRate = parseTrNumber(m[1]) ?? monthlyDelayRate;
  }

  const isShopAndFly = /Shop&Fly|S&F/i.test(fullText);
  const isPlatinum = /Platinum/i.test(fullText);

  const transactions: StatementTransaction[] = [];
  let currentSubCard: string | undefined;
  let inTable = false;
  let txIdx = 1;

  for (const row of rows) {
    if (row.page > 1) break;
    if (/İşlem Tarihi/i.test(row.text) && /Tutar \(TL\)/i.test(row.text)) {
      inTable = true;
      continue;
    }
    if (/^KAMPANYALAR/i.test(row.cells[0]?.str || '') || /^GENEL TOPLAM/i.test(row.cells[0]?.str || '')) {
      inTable = false;
      continue;
    }
    if (!inTable) continue;

    const cleanCells = row.cells.filter((c) => c.str.trim().toLowerCase() !== 'bosluk');
    if (cleanCells.length === 0) continue;
    const first = cleanCells[0]?.str.trim() || '';
    if (!first) continue;

    // Subcard section header
    const secMatch = row.text.match(/(MASTERCARD|AMERICAN EXPRESS|VISA).*?(\d{3,4})\s*$/i);
    if (secMatch && !/TOPLAM/i.test(row.text)) {
      const kind = /AMERICAN EXPRESS/i.test(secMatch[1]) ? 'Amex' : 'MC';
      currentSubCard = `${kind} ***${secMatch[2]}`;
      continue;
    }
    if (/TOPLAM$/i.test(first) || /TOPLAM/i.test(cleanCells[0]?.str || '')) continue;
    if (/ÖNCEKİ DÖNEMDEN DEVİR/i.test(first)) continue;

    // Non-dated interest rows: DÖNEM FAİZİ | 22,85 and KKDF + BSMV | 6,86
    if (/^(DÖNEM FAİZİ|KKDF\s*\+\s*BSMV|BSMV|KKDF)/i.test(first)) {
      const amt = parseTrNumber(cleanCells[cleanCells.length - 1]?.str);
      if (amt !== null && amt !== 0) {
        transactions.push({
          id: `${cardId}-pdf-${String(txIdx++).padStart(2, '0')}`,
          cardId,
          date: stmtDate.date,
          dateIso: stmtDate.dateIso,
          merchant: `${first} (Garanti BBVA)`,
          merchantGroup: 'Garanti BBVA Faiz',
          category: 'Faiz & Vergi',
          amount: amt,
          type: 'faiz',
        });
      }
      continue;
    }

    const parsedDate = parseTrDate(first);
    if (!parsedDate) continue;

    const restCells = cleanCells.slice(1);
    if (restCells.length < 2) continue;

    const desc = restCells[0].str.trim();
    if (/ÖDEMENİZ İÇİN TEŞEKKÜR/i.test(desc)) continue;

    const amountCellStr = restCells[restCells.length - 1].str.trim();
    if (amountCellStr.endsWith('+')) {
      // Credit / payment line
      if (/ÖDEME/i.test(desc)) continue;
    }
    const rawVal = parseTrNumber(amountCellStr);
    if (rawVal === null || rawVal === 0) continue;

    const isRefund = amountCellStr.endsWith('+');
    const amount = isRefund ? -Math.abs(rawVal) : Math.abs(rawVal);

    let txType: TxType = isRefund ? 'iade' : 'pesin';
    let installmentLabel: string | undefined;
    let remainingInstallments: number | undefined;
    let remainingUnitAmount: number | undefined;
    let note: string | undefined;

    const middleText = restCells
      .slice(1, -1)
      .map((c) => c.str.trim())
      .join(' ');
    // Pattern: 1.649,75x4=6.599,00 1.Taksit  OR  333,32x6=1.999,95 6.Taksit
    const instMatch = middleText.match(/([\d.]+,\d{2})x(\d+)=([\d.]+,\d{2})\s*(\d+)\.\s*Taksit/i);
    if (instMatch && !isRefund) {
      txType = 'taksit';
      const unit = parseTrNumber(instMatch[1]) ?? amount;
      const tot = Number(instMatch[2]);
      const cur = Number(instMatch[4]);
      remainingInstallments = Math.max(0, tot - cur);
      remainingUnitAmount = remainingInstallments > 0 ? unit : 0;
      installmentLabel =
        remainingInstallments === 0 ? `Son Taksit (${cur}/${tot})` : `${cur}/${tot} Taksit`;
      note = `Toplam ${instMatch[3]} TL işlemin ${cur}. taksiti`;
    }

    const { category, merchantGroup } = categorizeMerchant(desc, txType);
    transactions.push({
      id: `${cardId}-pdf-${String(txIdx++).padStart(2, '0')}`,
      cardId,
      subCard: currentSubCard,
      date: parsedDate.date,
      dateIso: parsedDate.dateIso,
      merchant: desc,
      merchantGroup,
      category,
      amount,
      type: txType,
      installmentLabel,
      remainingInstallments,
      remainingUnitAmount,
      note,
    });
  }

  let annualFeeAmount: number | undefined;
  let annualFeeNote: string | undefined;
  if (isShopAndFly && isPlatinum) {
    annualFeeAmount = 3269;
    annualFeeNote = 'Shop&Fly Platinum MC 2.136 TL + Amex 1.133 TL';
  }

  const minPct = currentDebt > 0 ? Math.round((minPayment / currentDebt) * 100) : 40;
  const overpayment = round2(paymentsMade - previousBalance);

  const card: StatementCardSummary = {
    id: cardId,
    bank: 'Garanti BBVA',
    cardName: isShopAndFly
      ? `Shop&Fly ${isPlatinum ? 'Platinum ' : ''}(${last4})`
      : `Bonus Kart (${last4})`,
    cardHolder,
    maskedNo: rawCardNo,
    statementDate: stmtDate.date,
    dueDate: dueDate.date,
    dueDateIso: dueDate.dateIso,
    nextStatementDate: nextStmt?.date || '',
    nextDueDate: nextDue?.date || '',
    previousBalance,
    paymentsMade,
    currentDebt,
    minPayment,
    minPaymentRatePct: minPct,
    cardLimit,
    availableLimit,
    interestAndFees,
    monthlyInterestRate,
    monthlyDelayRate,
    rewardName: isShopAndFly ? 'Shop&Fly Mil' : 'Bonus',
    rewardBalance: 0,
    rewardMiles: isShopAndFly ? rewardMiles : undefined,
    rewardEarnedThisCycle: rewardEarned,
    annualFeeAmount,
    annualFeeNote,
    sourceFileName: fileName,
    updatedAtIso: new Date().toISOString(),
    statusNote: [
      cardHolder,
      overpayment > 1 ? `${overpayment.toFixed(2).replace('.', ',')} TL fazla ödeme mahsup` : null,
      interestAndFees > 0 ? `${interestAndFees.toFixed(2).replace('.', ',')} TL faiz` : null,
      rewardMiles > 0 ? `${rewardMiles.toLocaleString('tr-TR')} Mil` : null,
    ]
      .filter(Boolean)
      .join(' · '),
  };

  return { card, transactions, warnings };
}

function parseIsBank(
  rows: PdfRow[],
  fullText: string,
  fileName: string
): { card: StatementCardSummary; transactions: StatementTransaction[]; warnings: string[] } {
  const warnings: string[] = [];
  const rawCardNo = findValueByLabel(rows, /^Kart Numarası:?$/i) || '6501********0000';
  const last4 = extractLast4(rawCardNo);
  const maskedNo = rawCardNo.replace(/(\d{4})(\*+)(\d{4})/, '$1 **** **** $3');
  const cardId = `isbank-${last4}`;

  const currentDebt = findAmountByLabel(rows, /^Hesap Özeti Borcu:?$/i) ?? 0;
  const minPayment = findAmountByLabel(rows, /^Ödenmesi Gereken Asgari Tutar:?$/i) ?? 0;
  const rewardBalance = findAmountByLabel(rows, /^Toplam MaxiPuan:?$/i) ?? 0;
  const cardLimit = findAmountByLabel(rows, /^Toplam Kart Limiti:?$/i) ?? 0;
  const availableLimit = findAmountByLabel(rows, /^Toplam Kullanılabilir Kart Limiti:?$/i) ?? undefined;

  const stmtDate = parseTrDate(findValueByLabel(rows, /^Hesap Kesim Tarihi:?$/i)) ?? {
    date: '04.12.2026',
    dateIso: '2026-12-04',
  };
  const dueDate = parseTrDate(findValueByLabel(rows, /^Son Ödeme Tarihi:?$/i)) ?? stmtDate;
  const nextStmt = parseTrDate(findValueByLabel(rows, /^Bir Sonraki Hesap Kesim Tarihi:?$/i));
  const nextDue = parseTrDate(findValueByLabel(rows, /^Bir Sonraki Son Ödeme Tarihi:?$/i));

  let previousBalance = 0;
  const prevRow = rows.find((r) => /BİR ÖNCEKİ HESAP ÖZETİ BAKİYENİZ/i.test(r.text));
  if (prevRow) {
    const lastStr = prevRow.cells[prevRow.cells.length - 1]?.str.trim() || '';
    const v = parseTrNumber(lastStr);
    if (v !== null) previousBalance = lastStr.startsWith('+') ? -Math.abs(v) : v;
  }

  let monthlyInterestRate = 3.08;
  let monthlyDelayRate = 3.38;
  const rateRow = rows.find((r) => /^Aylık/i.test(r.cells[0]?.str || ''));
  if (rateRow) {
    const pcts = rateRow.text.match(/%(\d+,\d+)/g);
    if (pcts && pcts.length >= 3) {
      monthlyInterestRate = parseTrNumber(pcts[0].slice(1)) ?? monthlyInterestRate;
      monthlyDelayRate = parseTrNumber(pcts[2].slice(1)) ?? monthlyDelayRate;
    }
  }

  let annualFeeAmount: number | undefined;
  let annualFeeNote: string | undefined;
  const feeMatch = fullText.match(/Yıllık Ücreti Asıl Kart için\s+([\d.,]+)\s*TL/i);
  if (feeMatch) {
    annualFeeAmount = parseTrNumber(feeMatch[1]) ?? undefined;
    if (annualFeeAmount) {
      annualFeeNote = `Yıllık kart ücreti ${annualFeeAmount.toFixed(0)} TL bildirimi`;
    }
  }

  const transactions: StatementTransaction[] = [];
  let currentSubCard: string | undefined;
  let paymentsMade = 0;
  let txIdx = 1;

  for (const row of rows) {
    const subMatch = row.text.match(/SANAL KART NO:\s*[\d*\s]+(\d{4})/i);
    if (subMatch) {
      currentSubCard = `Sanal ${subMatch[1]}`;
      continue;
    }

    const firstCell = row.cells[0]?.str.trim() || '';
    const dateMatch = firstCell.match(/^(\d{2}\/\d{2}\/\d{4})\s+(.+)$/);
    const standaloneDate = parseTrDate(firstCell);

    let parsedDate: { date: string; dateIso: string } | null = null;
    let desc = '';
    let restCells: PdfCell[] = [];

    if (dateMatch) {
      parsedDate = parseTrDate(dateMatch[1]);
      desc = dateMatch[2].trim();
      restCells = row.cells.slice(1);
    } else if (standaloneDate && row.cells.length >= 3) {
      parsedDate = standaloneDate;
      desc = row.cells[1].str.trim();
      restCells = row.cells.slice(2);
    }

    if (!parsedDate || !desc || restCells.length === 0) continue;

    const amtStr = restCells[0].str.trim();
    const val = parseTrNumber(amtStr);
    if (val === null || val === 0) continue;

    if (/ÖDEME/i.test(desc) && amtStr.startsWith('+')) {
      paymentsMade = round2(paymentsMade + Math.abs(val));
      continue;
    }

    const isRefund = amtStr.startsWith('+');
    const amount = isRefund ? -Math.abs(val) : Math.abs(val);
    let txType: TxType = isRefund ? 'iade' : 'pesin';
    let installmentLabel: string | undefined;
    let remainingInstallments: number | undefined;
    let remainingUnitAmount: number | undefined;
    let note: string | undefined;

    const instText = restCells.slice(1).map((c) => c.str).join(' ');
    const instMatch = instText.match(/(\d+)\s*\/\s*(\d+)\s*taksid/i);
    if (instMatch && !isRefund) {
      txType = 'taksit';
      const cur = Number(instMatch[1]);
      const tot = Number(instMatch[2]);
      remainingInstallments = Math.max(0, tot - cur);
      remainingUnitAmount = remainingInstallments > 0 ? amount : 0;
      installmentLabel =
        remainingInstallments === 0 ? `Son Taksit (${cur}/${tot})` : `${cur}/${tot} Taksit`;
      note = instText.trim();
    }

    const { category, merchantGroup } = categorizeMerchant(desc, txType);
    transactions.push({
      id: `${cardId}-pdf-${String(txIdx++).padStart(2, '0')}`,
      cardId,
      subCard: currentSubCard,
      date: parsedDate.date,
      dateIso: parsedDate.dateIso,
      merchant: desc,
      merchantGroup,
      category,
      amount,
      type: txType,
      installmentLabel,
      remainingInstallments,
      remainingUnitAmount,
      note,
    });
  }

  const minPct = currentDebt > 0 ? Math.round((minPayment / currentDebt) * 100) : 20;

  const card: StatementCardSummary = {
    id: cardId,
    bank: 'İş Bankası',
    cardName: /TROY/i.test(fullText) ? `Maximum TROY Klasik (${last4})` : `Maximum (${last4})`,
    maskedNo,
    statementDate: stmtDate.date,
    dueDate: dueDate.date,
    dueDateIso: dueDate.dateIso,
    nextStatementDate: nextStmt?.date || '',
    nextDueDate: nextDue?.date || '',
    previousBalance,
    paymentsMade,
    currentDebt,
    minPayment,
    minPaymentRatePct: minPct,
    cardLimit,
    availableLimit,
    interestAndFees: 0,
    monthlyInterestRate,
    monthlyDelayRate,
    rewardName: 'MaxiPuan',
    rewardBalance,
    rewardEarnedThisCycle: 0,
    annualFeeAmount,
    annualFeeNote,
    sourceFileName: fileName,
    updatedAtIso: new Date().toISOString(),
    statusNote: `PDF’den güncellendi · ${rewardBalance.toFixed(2).replace('.', ',')} TL MaxiPuan${annualFeeAmount ? ` · ${annualFeeAmount.toFixed(0)} TL yıllık aidat uyarısı` : ''}`,
  };

  return { card, transactions, warnings };
}

function parseKuveytTurk(
  rows: PdfRow[],
  fullText: string,
  fileName: string
): { card: StatementCardSummary; transactions: StatementTransaction[]; warnings: string[] } {
  const warnings: string[] = [];
  const cardNoMatch = fullText.match(/Card Number\s*\|\s*(\d{6}\*+\d{4})|(\d{6}\*{4,8}\d{4})/);
  const rawCardNo = cardNoMatch?.[1] || cardNoMatch?.[2] || '518896******0000';
  const last4 = extractLast4(rawCardNo);
  const maskedNo = rawCardNo.replace(/(\d{4})(\d{2})(\*+)(\d{4})/, '$1 $2** **** $4');
  const cardId = `kuveyt-${last4}`;

  const currentDebt = findAmountByLabel(rows, /Your Current Debt|Dönem Borcunuz/i) ?? 0;
  const minPayment = findAmountByLabel(rows, /Minimum Payment Amount|Asgari Ödeme Tutarı/i) ?? 0;
  const cardLimit = findAmountByLabel(rows, /Card Limit|Kart Limiti/i) ?? 0;
  const availableLimit = findAmountByLabel(rows, /Available Limit|Kullanılabilir Limit/i) ?? undefined;

  const stmtDate = parseTrDate(findValueByLabel(rows, /Statement Issue Date/i)) ?? {
    date: '23.12.2026',
    dateIso: '2026-12-23',
  };
  const dueDate = parseTrDate(findValueByLabel(rows, /Due Date for Payment/i)) ?? stmtDate;
  const nextStmt = parseTrDate(findValueByLabel(rows, /Next Statement Date/i));
  const nextDue = parseTrDate(findValueByLabel(rows, /Next Due Date for Payment/i));

  let monthlyInterestRate = 3.08;
  let monthlyDelayRate = 3.38;
  const rateRow = rows.find((r) => /Profit Share Rate/i.test(r.text));
  if (rateRow) {
    const m = rateRow.text.match(/(\d+[.,]\d+)%/);
    if (m) monthlyInterestRate = parseTrNumber(m[1]) ?? monthlyInterestRate;
  }
  const delayRow = rows.find((r) => /Delay Rate/i.test(r.text));
  if (delayRow) {
    const m = delayRow.text.match(/(\d+[.,]\d+)%/);
    if (m) monthlyDelayRate = parseTrNumber(m[1]) ?? monthlyDelayRate;
  }

  let previousBalance = 0;
  let paymentsMade = 0;
  const sumIdx = rows.findIndex((r) => /Devreden Bakiye/i.test(r.text) && /Dönem Harcamaları/i.test(r.text));
  if (sumIdx >= 0 && rows[sumIdx + 1]) {
    const nums = rows[sumIdx + 1].cells
      .map((c) => parseTrNumber(c.str))
      .filter((v): v is number => v !== null);
    if (nums.length >= 3) {
      previousBalance = nums[0];
      paymentsMade = nums[2];
    }
  }

  const transactions: StatementTransaction[] = [];
  let currentSubCard: string | undefined;
  let txIdx = 1;

  for (const row of rows) {
    const subMatch = row.text.match(/(\d{6}\*+(\d{4}))\s+ile yapılan işlemler/i);
    if (subMatch) {
      currentSubCard = subMatch[2] === last4 ? undefined : `Sanal ${subMatch[2]}`;
      continue;
    }

    const firstCell = row.cells[0]?.str.trim() || '';
    const parsedDate = parseTrDate(firstCell);
    if (!parsedDate || row.cells.length < 3) continue;

    // Kuveyt Türk rows end with: ... | 429,00 TL | 0.00 (Altın Puan)
    let amountIdx = -1;
    let amountVal: number | null = null;
    for (let i = row.cells.length - 1; i >= 1; i--) {
      if (/\bTL\b/i.test(row.cells[i].str)) {
        const v = parseTrNumber(row.cells[i].str);
        if (v !== null) {
          amountIdx = i;
          amountVal = v;
          break;
        }
      }
    }
    if (amountIdx === -1 || amountVal === null || amountVal === 0) continue;

    const middleCells = row.cells.slice(1, amountIdx).map((c) => c.str.trim());
    const fullDesc = middleCells.join(' ');
    if (/Kredi Kartı Borç Ödeme/i.test(fullDesc)) {
      if (paymentsMade === 0) paymentsMade = Math.abs(amountVal);
      continue;
    }

    let txType: TxType = amountVal < 0 ? 'iade' : 'pesin';
    let installmentLabel: string | undefined;
    let remainingInstallments: number | undefined;
    let remainingUnitAmount: number | undefined;
    let note: string | undefined;

    const instMatch = fullDesc.match(/([\d.]+,\d{2})\s*TL\s*İşlemin\s*(\d+)\s*\/\s*(\d+)\s*Taksid/i);
    let cleanDesc = fullDesc;
    if (instMatch && amountVal > 0) {
      txType = 'taksit';
      const cur = Number(instMatch[2]);
      const tot = Number(instMatch[3]);
      remainingInstallments = Math.max(0, tot - cur);
      remainingUnitAmount = remainingInstallments > 0 ? amountVal : 0;
      installmentLabel =
        remainingInstallments === 0 ? `Son Taksit (${cur}/${tot})` : `${cur}/${tot} Taksit`;
      cleanDesc = fullDesc.replace(instMatch[0], '').trim();
    } else {
      cleanDesc = fullDesc.replace(/\d+[.,]\d{2}\s*Türk Lirası/i, '').trim();
    }

    if (/chatbotgpt/i.test(cleanDesc)) {
      note = 'Resmi OpenAI değildir — Hong Kong kaynaklı abonelik, aktif kullanılmıyorsa iptal edilmeli';
    }

    const { category, merchantGroup } = categorizeMerchant(cleanDesc, txType);
    transactions.push({
      id: `${cardId}-pdf-${String(txIdx++).padStart(2, '0')}`,
      cardId,
      subCard: currentSubCard,
      date: parsedDate.date,
      dateIso: parsedDate.dateIso,
      merchant: cleanDesc,
      merchantGroup,
      category,
      amount: amountVal,
      type: txType,
      installmentLabel,
      remainingInstallments,
      remainingUnitAmount,
      note,
    });
  }

  const minPct = currentDebt > 0 ? Math.round((minPayment / currentDebt) * 100) : 100;

  const card: StatementCardSummary = {
    id: cardId,
    bank: 'Kuveyt Türk',
    cardName: `Sağlam Kart (${last4})`,
    maskedNo,
    statementDate: stmtDate.date,
    dueDate: dueDate.date,
    dueDateIso: dueDate.dateIso,
    nextStatementDate: nextStmt?.date || '',
    nextDueDate: nextDue?.date || '',
    previousBalance,
    paymentsMade,
    currentDebt,
    minPayment,
    minPaymentRatePct: minPct,
    cardLimit,
    availableLimit,
    interestAndFees: 0,
    monthlyInterestRate,
    monthlyDelayRate,
    rewardName: 'Altın Puan',
    rewardBalance: 0,
    rewardEarnedThisCycle: 0,
    sourceFileName: fileName,
    updatedAtIso: new Date().toISOString(),
    statusNote: `PDF’den güncellendi · Asgari ödeme %${minPct}`,
  };

  return { card, transactions, warnings };
}

function parseGenericBank(
  rows: PdfRow[],
  fullText: string,
  bank: string,
  fileName: string
): { card: StatementCardSummary; transactions: StatementTransaction[]; warnings: string[] } {
  const warnings: string[] = [];
  const cardMatch = fullText.match(/(\d{4}[\s*]+\d{4})|(\d{4}\*{4,8}\d{4})/);
  const rawCardNo = cardMatch ? cardMatch[0].trim() : `**** **** **** 0000`;
  const last4 = extractLast4(rawCardNo);
  const cardId = `${slugifyBank(bank)}-${last4}`;

  const currentDebt =
    findAmountByLabel(rows, /Dönem Borcu|Ekstre Borcu|Hesap Özeti Borcu|Toplam Borç/i) ?? 0;
  const minPayment =
    findAmountByLabel(rows, /Asgari Ödeme|Minimum Ödeme/i) ?? round2(currentDebt * 0.4);
  const cardLimit = findAmountByLabel(rows, /Kart Limiti|Limitiniz|Toplam Limit/i) ?? 0;
  const previousBalance =
    findAmountByLabel(rows, /Önceki Dönem|Önceki Ekstre|Devreden Bakiye/i) ?? 0;
  const interestAndFees =
    findAmountByLabel(rows, /Toplam Faiz|Faiz ve Ücret/i) ?? 0;

  const stmtDate = parseTrDate(findValueByLabel(rows, /Hesap Kesim Tarihi|Ekstre Tarihi/i)) ?? {
    date: new Date().toLocaleDateString('tr-TR'),
    dateIso: new Date().toISOString().slice(0, 10),
  };
  const dueDate = parseTrDate(findValueByLabel(rows, /Son Ödeme Tarihi/i)) ?? stmtDate;

  const transactions: StatementTransaction[] = [];
  let txIdx = 1;

  for (const row of rows) {
    const first = row.cells[0]?.str.trim() || '';
    const parsedDate = parseTrDate(first);
    if (!parsedDate || row.cells.length < 2) continue;

    // Find rightmost monetary value
    let amtIdx = -1;
    let amtVal: number | null = null;
    for (let i = row.cells.length - 1; i >= 1; i--) {
      if (/[+-]?\s*[\d.]+,\d{2}/.test(row.cells[i].str)) {
        const v = parseTrNumber(row.cells[i].str);
        if (v !== null && v !== 0) {
          amtIdx = i;
          amtVal = v;
          break;
        }
      }
    }
    if (amtIdx === -1 || amtVal === null) continue;

    const desc = row.cells
      .slice(1, amtIdx)
      .map((c) => c.str.trim())
      .join(' ')
      .trim();
    if (!desc || /ÖDEMENİZ|BORÇ ÖDEME|ÖNCEKİ DÖNEM/i.test(desc)) continue;

    const isRefund = amtVal < 0 || row.cells[amtIdx].str.trim().startsWith('+');
    const amount = isRefund ? -Math.abs(amtVal) : Math.abs(amtVal);
    let txType: TxType = isRefund ? 'iade' : /(FAİZ|FAIZ|BSMV|KKDF)/i.test(desc) ? 'faiz' : 'pesin';
    let installmentLabel: string | undefined;
    let remainingInstallments: number | undefined;
    let remainingUnitAmount: number | undefined;

    const instMatch = row.text.match(/(\d+)\s*\/\s*(\d+)\s*Taksit/i);
    if (instMatch && txType === 'pesin') {
      txType = 'taksit';
      const cur = Number(instMatch[1]);
      const tot = Number(instMatch[2]);
      remainingInstallments = Math.max(0, tot - cur);
      remainingUnitAmount = remainingInstallments > 0 ? amount : 0;
      installmentLabel =
        remainingInstallments === 0 ? `Son Taksit (${cur}/${tot})` : `${cur}/${tot} Taksit`;
    }

    const { category, merchantGroup } = categorizeMerchant(desc, txType);
    transactions.push({
      id: `${cardId}-pdf-${String(txIdx++).padStart(2, '0')}`,
      cardId,
      date: parsedDate.date,
      dateIso: parsedDate.dateIso,
      merchant: desc,
      merchantGroup,
      category,
      amount,
      type: txType,
      installmentLabel,
      remainingInstallments,
      remainingUnitAmount,
    });
  }

  const finalDebt =
    currentDebt > 0
      ? currentDebt
      : round2(transactions.reduce((s, t) => s + t.amount, 0));

  if (transactions.length === 0) {
    warnings.push('PDF içinden tarihli işlem satırı otomatik ayrıştırılamadı (görüntü/taranmış PDF olabilir).');
  }

  const card: StatementCardSummary = {
    id: cardId,
    bank,
    cardName: `Kredi Kartı (${last4})`,
    maskedNo: rawCardNo,
    statementDate: stmtDate.date,
    dueDate: dueDate.date,
    dueDateIso: dueDate.dateIso,
    nextStatementDate: '',
    nextDueDate: '',
    previousBalance,
    paymentsMade: previousBalance,
    currentDebt: finalDebt,
    minPayment,
    minPaymentRatePct: finalDebt > 0 ? Math.round((minPayment / finalDebt) * 100) : 40,
    cardLimit,
    interestAndFees,
    monthlyInterestRate: 3.58,
    monthlyDelayRate: 3.88,
    rewardName: 'Puan',
    rewardBalance: 0,
    rewardEarnedThisCycle: 0,
    sourceFileName: fileName,
    updatedAtIso: new Date().toISOString(),
    statusNote: `PDF’den yüklendi · ${transactions.length} hareket`,
  };

  return { card, transactions, warnings };
}

export async function parseStatementPdf(
  fileOrBytes: File | Uint8Array,
  existingCards: StatementCardSummary[] = [],
  explicitFileName?: string
): Promise<ParsedStatementResult> {
  const bytes =
    fileOrBytes instanceof Uint8Array
      ? fileOrBytes
      : new Uint8Array(await fileOrBytes.arrayBuffer());
  const fileName =
    explicitFileName || (fileOrBytes instanceof Uint8Array ? 'ekstre.pdf' : fileOrBytes.name);

  const rows = await extractPdfRows(bytes);
  if (rows.length === 0) {
    throw new Error('PDF içeriğinden metin okunamadı. Taranmış/görsel PDF yerine bankanın dijital ekstresini yükleyin.');
  }

  const fullText = rows.map((r) => r.text).join('\n');
  const bank = detectBank(fullText);

  let parsed: {
    card: StatementCardSummary;
    transactions: StatementTransaction[];
    warnings: string[];
  };

  if (bank === 'VakıfBank') {
    parsed = parseVakifBank(rows, fullText, fileName);
  } else if (bank === 'Enpara Bank') {
    parsed = parseEnpara(rows, fullText, fileName);
  } else if (bank === 'Garanti BBVA') {
    parsed = parseGaranti(rows, fullText, fileName);
  } else if (bank === 'İş Bankası') {
    parsed = parseIsBank(rows, fullText, fileName);
  } else if (bank === 'Kuveyt Türk') {
    parsed = parseKuveytTurk(rows, fullText, fileName);
  } else {
    parsed = parseGenericBank(rows, fullText, bank, fileName);
  }

  // Match against existing cards by ID or (bank + last 4 digits)
  const parsedLast4 = extractLast4(parsed.card.maskedNo);
  const matched = existingCards.find(
    (c) =>
      c.id === parsed.card.id ||
      (c.bank === parsed.card.bank && extractLast4(c.maskedNo) === parsedLast4)
  );

  if (matched) {
    parsed.card.id = matched.id;
    // Preserve nice human cardName if bank + last4 matched and parsed used a generic name
    if (matched.cardName && !parsed.card.cardName.includes('Sigorta') && matched.cardName.includes('Sigorta')) {
      parsed.card.cardName = matched.cardName;
    }
    if (matched.sharedLimitNote && !parsed.card.sharedLimitNote) {
      parsed.card.sharedLimitNote = matched.sharedLimitNote;
    }
    for (const tx of parsed.transactions) {
      tx.cardId = matched.id;
    }
  }

  // Verify reconciliation: previousBalance - paymentsMade + sum(txs) vs currentDebt
  const txSum = round2(parsed.transactions.reduce((s, t) => s + t.amount, 0));
  const expectedDebt = round2(parsed.card.previousBalance - parsed.card.paymentsMade + txSum);
  const reconciliationDiff = round2(expectedDebt - parsed.card.currentDebt);

  if (Math.abs(reconciliationDiff) > 0.05) {
    parsed.warnings.push(
      `Ekstre borcu (${parsed.card.currentDebt.toFixed(2)} TL) ile ayrıştırılan hareket toplamı arasında ${reconciliationDiff.toFixed(2)} TL fark görüldü.`
    );
  }

  return {
    card: parsed.card,
    transactions: parsed.transactions,
    matchedExistingId: matched?.id,
    reconciliationDiff,
    warnings: parsed.warnings,
  };
}

export interface ParsedIzgorenBankPdfResult {
  bank: string;
  iban?: string;
  mode: 'muhasebe' | 'gelir';
  accountingPayments: AccountingPayment[];
  incomeEntries: BusinessIncomeEntry[];
  warnings: string[];
}

const AMOUNT_TL_TOKEN_RE = /[+-]?\d{1,3}(?:\.\d{3})*,\d{2}\s*TL|[+-]?\d+,\d{2}\s*TL/gi;

function extractFastQueryNo(desc: string): string | undefined {
  const m = desc.match(/sorgu\s*no[:\s]*(\d{6,})/i) || desc.match(/ref(?:erans)?[:\s]*(\d{6,})/i);
  return m?.[1];
}

function extractNoticeNo(desc: string): string | undefined {
  const m = desc.match(/\b(\d{2,5})\s*nolu\b/i) || desc.match(/bildirim\s*no[:\s]*(\d{2,5})/i);
  return m?.[1];
}

function extractTransferCounterparty(desc: string, fallback: string): string {
  const beforeComma = desc.split(',')[0]?.trim() || '';
  if (beforeComma.length >= 3 && beforeComma.length <= 64 && !/^\d+$/.test(beforeComma)) {
    return beforeComma;
  }
  const beforeDash = desc.split(/\s+[-–]\s+/)[0]?.trim() || '';
  if (beforeDash.length >= 3 && beforeDash.length <= 64) {
    return beforeDash;
  }
  return fallback;
}

/**
 * Parses Turkish bank account movement PDFs (e.g. Enpara Bank Vadesiz TL hesap hareketleri)
 * for either accounting payments (Murat Alp / Mali Müşavir) or incoming business revenues.
 */
export async function parseIzgorenBankPdf(
  fileOrBytes: File | Uint8Array,
  mode: 'muhasebe' | 'gelir',
  explicitFileName?: string
): Promise<ParsedIzgorenBankPdfResult> {
  const bytes =
    fileOrBytes instanceof Uint8Array
      ? fileOrBytes
      : new Uint8Array(await fileOrBytes.arrayBuffer());
  const fileName =
    explicitFileName || (fileOrBytes instanceof Uint8Array ? 'hesap-hareketleri.pdf' : fileOrBytes.name);

  const rows = await extractPdfRows(bytes);
  if (rows.length === 0) {
    throw new Error('PDF içeriğinden metin okunamadı. Dijital banka hesap hareketi PDF dosyası yükleyin.');
  }

  const fullText = rows.map((r) => r.text).join('\n');
  const bank = detectBank(fullText);
  const ibanMatch = fullText.match(/\bTR\d{2}(?:\s*\d{4}){5}\s*\d{2}\b/);
  const iban = ibanMatch ? ibanMatch[0].replace(/\s+/g, ' ').trim() : undefined;

  const accountingPayments: AccountingPayment[] = [];
  const incomeEntries: BusinessIncomeEntry[] = [];
  const warnings: string[] = [];

  const isOrphanDescRow = (candidate: PdfRow | undefined, anchor: PdfRow): boolean => {
    if (!candidate || candidate.page !== anchor.page) return false;
    if (Math.abs(candidate.y - anchor.y) > 8) return false;
    const t = candidate.text.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim();
    if (!t) return false;
    if (/^\d{2}[./-]\d{2}[./-]\d{4}\b/.test(t)) return false;
    if (AMOUNT_TL_TOKEN_RE.test(t)) {
      AMOUNT_TL_TOKEN_RE.lastIndex = 0;
      return false;
    }
    AMOUNT_TL_TOKEN_RE.lastIndex = 0;
    if (/^(Tarih|Sayfa|Bu belgede|Enpara Bank A\.Ş\.|www\.enpara|Ad soyad|TC kimlik|IBAN|Seri\/Sıra)/i.test(t)) {
      return false;
    }
    return true;
  };

  let rowIdx = 1;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const line = row.text.trim();
    if (!line) continue;

    // Row must begin with a DD.MM.YYYY or DD/MM/YYYY date
    const leadingDateMatch = line.match(/^(\d{2}[./-]\d{2}[./-]\d{4})\b/);
    if (!leadingDateMatch) continue;
    const parsedDate = parseTrDate(leadingDateMatch[1]);
    if (!parsedDate) continue;

    const amountMatches = Array.from(line.matchAll(AMOUNT_TL_TOKEN_RE));
    if (amountMatches.length === 0) continue;

    // Bank movement tables usually have [İşlem Tutarı, Bakiye] at the end; take first amount as transaction amount
    const txAmountRaw = amountMatches[0][0];
    const balanceRaw = amountMatches.length >= 2 ? amountMatches[amountMatches.length - 1][0] : undefined;
    const signedAmount = parseTrNumber(txAmountRaw);
    if (signedAmount === null || signedAmount === 0) continue;
    const balanceAfter = balanceRaw ? parseTrNumber(balanceRaw) ?? undefined : undefined;

    const amountStartIdx = amountMatches[0].index ?? line.length;
    const middleRaw = line
      .slice(leadingDateMatch[0].length, amountStartIdx)
      .replace(/\|/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Detect movement type prefix like "Giden Transfer" or "Gelen Transfer"
    let movementType = signedAmount < 0 ? 'Giden Transfer' : 'Gelen Transfer';
    let inlineDesc = middleRaw;
    const moveMatch = middleRaw.match(
      /^(Giden\s+Transfer|Gelen\s+Transfer|Giden\s+EFT|Gelen\s+EFT|Giden\s+Havale|Gelen\s+Havale|FAST\s+Transfer|Havale|EFT|Ödeme|Tahsilat)(?:\s+(.*))?$/i
    );
    if (moveMatch) {
      movementType = moveMatch[1].trim();
      inlineDesc = (moveMatch[2] || '').trim();
    }

    // Stitch vertically centered wrapped description lines (Enpara places line 1 above & line 2 below date row)
    const wrappedParts: string[] = [];
    if (isOrphanDescRow(rows[i - 1], row)) {
      wrappedParts.push(rows[i - 1].text.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim());
    }
    if (inlineDesc) {
      wrappedParts.push(inlineDesc);
    }
    if (isOrphanDescRow(rows[i + 1], row)) {
      wrappedParts.push(rows[i + 1].text.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim());
    }

    let description = wrappedParts.join(' ').replace(/\s+/g, ' ').trim();
    if (!description) {
      description = `${bank} ${movementType}`;
    }

    const lowerAll = `${movementType} ${description}`.toLocaleLowerCase('tr-TR');
    const isOutgoing = signedAmount < 0 || lowerAll.includes('giden');
    const isIncoming = signedAmount > 0 && !lowerAll.includes('giden');

    if (mode === 'muhasebe') {
      // Accept outgoing payments (or explicit Murat Alp / Mali Müşavir rows even if bank omitted minus sign)
      const looksLikeAccountant =
        lowerAll.includes('murat') ||
        lowerAll.includes('alp') ||
        lowerAll.includes('mali müşavir') ||
        lowerAll.includes('mali musavir') ||
        lowerAll.includes('muhasebe');
      if (!isOutgoing && !looksLikeAccountant) continue;

      const fastQueryNo = extractFastQueryNo(description);
      const noticeNo = extractNoticeNo(description);
      const accountantName = lowerAll.includes('murat alp')
        ? 'Murat Alp'
        : extractTransferCounterparty(description, 'Murat Alp');

      accountingPayments.push({
        id: fastQueryNo
          ? `muh-${slugifyBank(bank)}-${fastQueryNo}`
          : `muh-${slugifyBank(bank)}-${parsedDate.dateIso}-${rowIdx++}`,
        date: parsedDate.date,
        dateIso: parsedDate.dateIso,
        accountantName,
        bank,
        movementType,
        noticeNo,
        fastQueryNo,
        description,
        amount: round2(Math.abs(signedAmount)),
        balanceAfter,
        sourceFileName: fileName,
      });
    } else {
      // Gelir mode: accept incoming / positive transfers
      if (!isIncoming) continue;
      const sender = extractTransferCounterparty(description, 'Müşteri / Tahsilat');
      let cleanDetail = description;
      if (description.startsWith(`${sender},`)) {
        cleanDetail = description.slice(sender.length + 1).trim();
      } else if (description.startsWith(`${sender} -`)) {
        cleanDetail = description.slice(sender.length + 2).trim();
      }
      incomeEntries.push({
        id: `gelir-${slugifyBank(bank)}-${parsedDate.dateIso}-${rowIdx++}`,
        date: parsedDate.date,
        dateIso: parsedDate.dateIso,
        sender,
        bank,
        description: cleanDetail || description,
        amount: round2(Math.abs(signedAmount)),
        balanceAfter,
        sourceFileName: fileName,
      });
    }
  }

  if (mode === 'muhasebe' && accountingPayments.length === 0) {
    warnings.push('PDF içinde muhasebe / giden transfer satırı bulunamadı.');
  }
  if (mode === 'gelir' && incomeEntries.length === 0) {
    warnings.push('PDF içinde gelen transfer / gelir satırı bulunamadı.');
  }

  return {
    bank,
    iban,
    mode,
    accountingPayments,
    incomeEntries,
    warnings,
  };
}

export interface ParsedEarsivInvoiceResult {
  invoice: BusinessInvoice;
  warnings: string[];
}

/**
 * Parses Turkish GİB / Trendyol e-Faturam e-Arşiv Fatura PDF files.
 */
export async function parseEarsivInvoicePdf(
  fileOrBytes: File | Uint8Array,
  explicitFileName?: string
): Promise<ParsedEarsivInvoiceResult> {
  const bytes =
    fileOrBytes instanceof Uint8Array
      ? fileOrBytes
      : new Uint8Array(await fileOrBytes.arrayBuffer());
  const fileName =
    explicitFileName || (fileOrBytes instanceof Uint8Array ? 'fatura.pdf' : fileOrBytes.name);

  const rows = await extractPdfRows(bytes);
  if (rows.length === 0) {
    throw new Error('Fatura PDF içeriğinden metin okunamadı. Dijital e-Arşiv Fatura PDF dosyası yükleyin.');
  }

  const warnings: string[] = [];
  const fullText = rows.map((r) => r.text.replace(/\|/g, ' ')).join('\n');

  // 1) Fatura No (e.g. DAP2026000000001)
  const invNoMatch =
    fullText.match(/Fatura\s*No\s*:?\s*([A-Z0-9]{3}20\d{2}\d{9})/i) ||
    fullText.match(/\b([A-Z]{2,3}20\d{2}\d{9})\b/) ||
    fileName.match(/\b([A-Z]{2,3}20\d{2}\d{9})\b/);
  const invoiceNo = invNoMatch ? invNoMatch[1].toUpperCase() : '';
  if (!invoiceNo) {
    throw new Error('PDF içinde geçerli e-Arşiv Fatura No bulunamadı.');
  }

  // 2) Fatura Tarihi (e.g. 31-12-2025 10:09:00 or 31.12.2025)
  const dateMatch =
    fullText.match(/Fatura\s*Tarihi\s*:?\s*(\d{2})[-./](\d{2})[-./](\d{4})/i) ||
    fullText.match(/\b(\d{2})[-./](\d{2})[-./](20\d{2})\s+\d{2}:\d{2}/);
  let date = '';
  let dateIso = '';
  if (dateMatch) {
    const [, dd, mm, yyyy] = dateMatch;
    date = `${dd}.${mm}.${yyyy}`;
    dateIso = `${yyyy}-${mm}-${dd}`;
  } else {
    const now = new Date();
    dateIso = now.toISOString().slice(0, 10);
    const [y, m, d] = dateIso.split('-');
    date = `${d}.${m}.${y}`;
    warnings.push('Fatura tarihi PDF içinde bulunamadı, bugünün tarihi kullanıldı.');
  }

  // 3) ETTN
  const ettnMatch = fullText.match(/ETTN\s*:?\s*([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
  const ettn = ettnMatch?.[1]?.toLowerCase();

  // 4) Customer (SAYIN ... block) & VKN
  let customerName = 'Müşteri';
  const sayinIdx = rows.findIndex((r) => /\bSAYIN\b/i.test(r.text));
  if (sayinIdx >= 0) {
    for (let i = sayinIdx + 1; i < Math.min(rows.length, sayinIdx + 5); i++) {
      const candidate = rows[i].cells
        .filter((c) => c.x < 280)
        .map((c) => c.str.trim())
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (
        candidate.length >= 4 &&
        !/^(Vergi|VKN|TCKN|Tel|E-Posta|Mustafakemalpaşa|TÜRKİYE|ETTN|Özelleştirme)/i.test(candidate)
      ) {
        customerName = candidate;
        break;
      }
    }
  }
  const vknMatch = fullText.match(/\bVKN\s*:?\s*(\d{10,11})\b/i);
  const customerVkn = vknMatch?.[1];

  // 5) Totals: Mal Hizmet Toplam Tutarı, KDV (%20), Vergiler Dahil / Ödenecek Tutar
  const findInvoiceAmount = (re: RegExp): number | null => {
    const m = fullText.match(re);
    if (!m) return null;
    return parseTrNumber(m[1]);
  };

  const netAmount =
    findInvoiceAmount(/Mal\s+Hizmet\s+Toplam\s+Tutar[ıi]\s*:?\s*([\d.]+,\d{2})\s*TL/i) ?? 0;
  const vatRateMatch = fullText.match(/Hesaplanan\s+KDV[^(\n]*\(%?\s*(\d{1,2})\s*%?\)/i);
  const vatRatePct = vatRateMatch ? Number(vatRateMatch[1]) : 20;
  const vatAmount =
    findInvoiceAmount(/Hesaplanan\s+KDV[^\n]*?\s([\d.]+,\d{2})\s*TL/i) ??
    round2(netAmount * (vatRatePct / 100));
  const grossAmount =
    findInvoiceAmount(/Vergiler\s+Dahil\s+Toplam\s+Tutar\s*:?\s*([\d.]+,\d{2})\s*TL/i) ??
    findInvoiceAmount(/Ödenecek\s+Tutar\s*:?\s*([\d.]+,\d{2})\s*TL/i) ??
    round2(netAmount + vatAmount);

  if (grossAmount <= 0) {
    throw new Error(`${invoiceNo}: Fatura tutarı okunamadı.`);
  }

  // 6) Extract service description from line item column (x between ~35 and Miktar column, below header & above totals)
  const cleanRowText = (r: PdfRow) => r.text.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim();
  const headerIdx = rows.findIndex((r) => {
    const t = cleanRowText(r);
    return /Mal\s+Hizmet/i.test(t) && /Birim\s+Fiyat/i.test(t);
  });
  const totalsIdx = rows.findIndex((r) => /Mal\s+Hizmet\s+Toplam\s+Tutar/i.test(cleanRowText(r)));
  const descLines: string[] = [];

  if (headerIdx >= 0 && totalsIdx > headerIdx) {
    const headerRow = rows[headerIdx];
    const totalsRow = rows[totalsIdx];
    const miktarCell = headerRow.cells.find((c) => /Miktar/i.test(c.str));
    const minX = 35;
    const maxX = miktarCell ? miktarCell.x - 6 : 152;

    for (let i = headerIdx + 1; i < totalsIdx; i++) {
      const r = rows[i];
      if (r.page !== headerRow.page) continue;
      if (r.y >= headerRow.y - 12 || r.y <= totalsRow.y + 4) continue;
      const lineText = r.cells
        .filter((c) => c.x >= minX && c.x < maxX)
        .map((c) => c.str.trim())
        .filter((s) => s && !/^(No|Mal|Hizmet|Tutarı|TL)$/i.test(s))
        .join(' ')
        .replace(/\uFFFD/g, '-')
        .replace(/\s+/g, ' ')
        .trim();
      if (lineText) {
        descLines.push(lineText);
      }
    }
  }

  const serviceDescription =
    descLines.join(' ').replace(/\s+/g, ' ').trim() || `${invoiceNo} Harita Hizmet Bedeli`;

  const invoice: BusinessInvoice = {
    id: `fat-${invoiceNo}`,
    invoiceNo,
    date,
    dateIso,
    ettn,
    customerName,
    customerVkn,
    serviceDescription,
    projectCategory: classifyInvoiceProjectCategory(serviceDescription),
    netAmount: netAmount > 0 ? round2(netAmount) : round2(grossAmount - vatAmount),
    vatRatePct,
    vatAmount: round2(vatAmount),
    grossAmount: round2(grossAmount),
    sourceFileName: fileName,
  };

  return { invoice, warnings };
}

