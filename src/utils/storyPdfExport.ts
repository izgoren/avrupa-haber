import type { DrMacStory, DrMacStorySentence } from '../data/drMacStories';

export interface StoryPdfExportOptions {
  includeReading: boolean;
  includeTurkish: boolean;
  fileName?: string;
}

const PAGE_W = 1240;
const PAGE_H = 1754;
const PDF_A4_W_PT = 595.28;
const PDF_A4_H_PT = 841.89;
const PAD_X = 76;
const CONTENT_W = PAGE_W - PAD_X * 2;
const TOP_Y = 72;
const BOTTOM_LIMIT = PAGE_H - 96;

const SERIF_FONT = 'Georgia, "Times New Roman", "Noto Naskh Arabic", "Geeza Pro", serif';
const SANS_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const MONO_FONT = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

interface RenderedPage {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

function createA4Page(): RenderedPage {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  return { canvas, ctx };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (ctx.measureText(word).width <= maxWidth) {
        current = word;
      } else {
        // Hard-break an extra-long word safely
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
  rtl = false
): number {
  ctx.save();
  ctx.textBaseline = 'top';
  if (rtl) {
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
  } else {
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
  }
  let curY = y;
  for (const line of lines) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  ctx.restore();
  return curY;
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  objectPosition?: string
) {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) return;

  const targetRatio = w / h;
  const srcRatio = srcW / srcH;

  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;

  let focusY = 0.5;
  if (objectPosition) {
    const pctMatch = objectPosition.match(/(\d+(?:\.\d+)?)%/);
    if (pctMatch) {
      focusY = Math.max(0, Math.min(1, Number(pctMatch[1]) / 100));
    }
  }

  if (srcRatio > targetRatio) {
    sw = srcH * targetRatio;
    sx = (srcW - sw) / 2;
  } else if (srcRatio < targetRatio) {
    sh = srcW / targetRatio;
    sy = (srcH - sh) * focusY;
  }

  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, 18);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();

  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, 18);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function dataUrlToJpegBytes(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function buildPdfFromJpegPages(pages: Uint8Array[]): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;

  const pushStr = (str: string) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    offset += bytes.byteLength;
  };

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    offset += bytes.byteLength;
  };

  const offsets: number[] = [];
  const startObject = (objNum: number) => {
    offsets[objNum] = offset;
    pushStr(`${objNum} 0 obj\n`);
  };

  // PDF 1.4 binary header
  pushStr('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  const pageCount = pages.length;
  const pageObjIds: number[] = [];
  for (let i = 0; i < pageCount; i++) {
    pageObjIds.push(5 + i * 3);
  }

  // 1: Catalog
  startObject(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  startObject(2);
  pushStr(
    `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>\nendobj\n`
  );

  // Per-page objects: Image XObject, Content stream, Page
  for (let i = 0; i < pageCount; i++) {
    const jpeg = pages[i];
    const imgObjId = 3 + i * 3;
    const contentObjId = 4 + i * 3;
    const pageObjId = 5 + i * 3;

    startObject(imgObjId);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${PAGE_W} /Height ${PAGE_H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.byteLength} >>\nstream\n`
    );
    pushBytes(jpeg);
    pushStr('\nendstream\nendobj\n');

    const streamBody = `q\n${PDF_A4_W_PT.toFixed(2)} 0 0 ${PDF_A4_H_PT.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
    const streamBytes = encoder.encode(streamBody);
    startObject(contentObjId);
    pushStr(`<< /Length ${streamBytes.byteLength} >>\nstream\n`);
    pushBytes(streamBytes);
    pushStr('endstream\nendobj\n');

    startObject(pageObjId);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PDF_A4_W_PT.toFixed(2)} ${PDF_A4_H_PT.toFixed(2)}] /Resources << /XObject << /Im0 ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );
  }

  const totalObjs = 2 + pageCount * 3;
  const xrefOffset = offset;
  pushStr(`xref\n0 ${totalObjs + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let objNum = 1; objNum <= totalObjs; objNum++) {
    const pos = String(offsets[objNum] || 0).padStart(10, '0');
    pushStr(`${pos} 00000 n \n`);
  }

  pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const totalLength = chunks.reduce((sum, c) => sum + c.byteLength, 0);
  const merged = new Uint8Array(totalLength);
  let writePos = 0;
  for (const chunk of chunks) {
    merged.set(chunk, writePos);
    writePos += chunk.byteLength;
  }
  return new Blob([merged], { type: 'application/pdf' });
}

function slugifyFileName(raw: string): string {
  return raw
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function triggerPdfDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 60_000);
}

export async function exportStoriesToPdf(
  stories: DrMacStory[],
  options: StoryPdfExportOptions
): Promise<void> {
  if (!stories.length) return;

  // Preload all unique illustrations used across the stories
  const uniqueUrls = new Set<string>();
  for (const st of stories) {
    if (st.imageSrc) uniqueUrls.add(st.imageSrc);
    if (st.scenes) {
      for (const sc of st.scenes) {
        if (sc.imageSrc) uniqueUrls.add(sc.imageSrc);
      }
    }
  }
  const imageMap = new Map<string, HTMLImageElement | null>();
  await Promise.all(
    Array.from(uniqueUrls).map(async (src) => {
      const img = await loadImageElement(src);
      imageMap.set(src, img);
    })
  );

  const pages: RenderedPage[] = [];
  let page: RenderedPage = createA4Page();
  let cursorY = TOP_Y;

  const startFreshPage = (story: DrMacStory, isContinuation: boolean) => {
    page = createA4Page();
    pages.push(page);
    const { ctx } = page;
    const isArabic = story.variant === 'dr-mac-2';
    const courseLabel = isArabic
      ? 'AVRUPA PUSULA · DR.MAC2 ARAPÇA HİKAYE'
      : 'AVRUPA PUSULA · DR.MAC1 İNGİLİZCE HİKAYE';

    ctx.save();
    ctx.font = `700 15px ${SANS_FONT}`;
    ctx.fillStyle = '#0f766e';
    ctx.textBaseline = 'top';
    ctx.fillText(courseLabel, PAD_X, 42);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#475569';
    ctx.font = `600 15px ${SANS_FONT}`;
    const rightHeader = isContinuation
      ? `Bölüm ${story.chapterNo} · ${story.titleTr}`
      : `Bölüm ${story.chapterNo} · ${story.weekScopeLabel}`;
    ctx.fillText(rightHeader, PAGE_W - PAD_X, 42);

    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PAD_X, 68);
    ctx.lineTo(PAGE_W - PAD_X, 68);
    ctx.stroke();
    ctx.restore();

    cursorY = 88;
  };

  const ensureSpace = (neededHeight: number, story: DrMacStory) => {
    if (cursorY + neededHeight > BOTTOM_LIMIT) {
      startFreshPage(story, true);
    }
  };

  const renderSentenceBlock = (
    story: DrMacStory,
    sentence: DrMacStorySentence,
    indexNumber: number
  ) => {
    const isArabic = story.variant === 'dr-mac-2';
    const badgeW = 46;
    const textX = PAD_X + badgeW + 16;
    const textW = CONTENT_W - badgeW - 16;

    const measureCtx = page.ctx;
    measureCtx.font = isArabic ? `700 28px ${SERIF_FONT}` : `700 23px ${SERIF_FONT}`;
    const targetLines = wrapTextLines(measureCtx, sentence.target, textW);
    const targetLineH = isArabic ? 40 : 32;

    let readingLines: string[] = [];
    if (options.includeReading && sentence.reading) {
      measureCtx.font = `italic 17px ${SANS_FONT}`;
      readingLines = wrapTextLines(measureCtx, sentence.reading, textW);
    }

    let trLines: string[] = [];
    if (options.includeTurkish && sentence.tr) {
      measureCtx.font = `500 20px ${SERIF_FONT}`;
      trLines = wrapTextLines(measureCtx, sentence.tr, textW);
    }

    let hintLines: string[] = [];
    if (sentence.grammarHint) {
      measureCtx.font = `600 15px ${SANS_FONT}`;
      hintLines = wrapTextLines(measureCtx, `Not: ${sentence.grammarHint}`, textW);
    }

    const totalH =
      14 +
      targetLines.length * targetLineH +
      (readingLines.length ? 4 + readingLines.length * 24 : 0) +
      (trLines.length ? 6 + trLines.length * 27 : 0) +
      (hintLines.length ? 5 + hintLines.length * 21 : 0) +
      16;

    ensureSpace(totalH, story);

    const { ctx } = page;
    const startY = cursorY + 8;

    // Number badge
    ctx.save();
    drawRoundedRectPath(ctx, PAD_X, startY + 2, badgeW, 34, 8);
    ctx.fillStyle = '#f0fdfa';
    ctx.fill();
    ctx.strokeStyle = '#99f6e4';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0f766e';
    ctx.font = `700 16px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(indexNumber).padStart(2, '0'), PAD_X + badgeW / 2, startY + 19);
    ctx.restore();

    let y = startY;
    ctx.fillStyle = '#0f172a';
    ctx.font = isArabic ? `700 28px ${SERIF_FONT}` : `700 23px ${SERIF_FONT}`;
    y = drawWrappedText(
      ctx,
      targetLines,
      isArabic ? PAGE_W - PAD_X : textX,
      y,
      targetLineH,
      isArabic
    );

    if (readingLines.length) {
      y += 4;
      ctx.fillStyle = '#64748b';
      ctx.font = `italic 17px ${SANS_FONT}`;
      y = drawWrappedText(ctx, readingLines, textX, y, 24, false);
    }

    if (trLines.length) {
      y += 6;
      ctx.fillStyle = '#1e293b';
      ctx.font = `500 20px ${SERIF_FONT}`;
      y = drawWrappedText(ctx, trLines, textX, y, 27, false);
    }

    if (hintLines.length) {
      y += 5;
      ctx.fillStyle = '#0f766e';
      ctx.font = `600 15px ${SANS_FONT}`;
      y = drawWrappedText(ctx, hintLines, textX, y, 21, false);
    }

    cursorY = y + 12;
    ctx.save();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD_X, cursorY);
    ctx.lineTo(PAGE_W - PAD_X, cursorY);
    ctx.stroke();
    ctx.restore();
    cursorY += 4;
  };

  for (const story of stories) {
    startFreshPage(story, false);
    const isArabic = story.variant === 'dr-mac-2';
    const hasScenes = Boolean(story.scenes && story.scenes.length > 0);

    // Story Title Block
    {
      const { ctx } = page;
      ctx.fillStyle = '#0f172a';
      ctx.font = isArabic ? `700 38px ${SERIF_FONT}` : `700 34px ${SERIF_FONT}`;
      const titleLines = wrapTextLines(ctx, story.titleTarget, CONTENT_W);
      cursorY = drawWrappedText(
        ctx,
        titleLines,
        isArabic ? PAGE_W - PAD_X : PAD_X,
        cursorY,
        isArabic ? 50 : 44,
        isArabic
      );

      cursorY += 6;
      ctx.fillStyle = '#334155';
      ctx.font = `600 23px ${SERIF_FONT}`;
      const trTitleLines = wrapTextLines(ctx, story.titleTr, CONTENT_W);
      cursorY = drawWrappedText(ctx, trTitleLines, PAD_X, cursorY, 31, false);

      cursorY += 6;
      ctx.fillStyle = '#64748b';
      ctx.font = `500 16px ${SANS_FONT}`;
      const subLines = wrapTextLines(ctx, story.subtitle, CONTENT_W);
      cursorY = drawWrappedText(ctx, subLines, PAD_X, cursorY, 23, false);
      cursorY += 14;
    }

    // For single-scene stories, draw the 16:9 watercolor illustration right under the title
    if (!hasScenes) {
      const coverImg = imageMap.get(story.imageSrc);
      if (coverImg) {
        const imgW = CONTENT_W;
        const imgH = Math.round((imgW * 9) / 16);
        ensureSpace(imgH + 44, story);
        drawCoverImage(page.ctx, coverImg, PAD_X, cursorY, imgW, imgH, story.imageObjectPosition);
        cursorY += imgH + 10;

        page.ctx.fillStyle = '#475569';
        page.ctx.font = `italic 17px ${SERIF_FONT}`;
        const capLines = wrapTextLines(page.ctx, story.sceneCaption, CONTENT_W);
        cursorY = drawWrappedText(page.ctx, capLines, PAD_X, cursorY, 24, false);
        cursorY += 12;
      }
    } else {
      // Multi-scene story intro caption
      page.ctx.fillStyle = '#475569';
      page.ctx.font = `italic 18px ${SERIF_FONT}`;
      const capLines = wrapTextLines(page.ctx, story.sceneCaption, CONTENT_W);
      cursorY = drawWrappedText(page.ctx, capLines, PAD_X, cursorY, 25, false);
      cursorY += 12;
    }

    // Grammar Focus Callout Box
    if (story.grammarSummary) {
      page.ctx.font = `500 17px ${SANS_FONT}`;
      const gramLines = wrapTextLines(
        page.ctx,
        `Dilbilgisi Odağı: ${story.grammarSummary}`,
        CONTENT_W - 36
      );
      const boxH = gramLines.length * 24 + 26;
      ensureSpace(boxH + 16, story);

      const { ctx } = page;
      ctx.save();
      drawRoundedRectPath(ctx, PAD_X, cursorY, CONTENT_W, boxH, 12);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#334155';
      ctx.font = `500 17px ${SANS_FONT}`;
      drawWrappedText(ctx, gramLines, PAD_X + 18, cursorY + 13, 24, false);
      cursorY += boxH + 18;
    }

    // Render Scenes OR Single-Scene Sentences
    let sentenceNumber = 0;
    if (hasScenes && story.scenes) {
      for (const scene of story.scenes) {
        const sceneSentences = story.sentences.filter((s) => s.sceneId === scene.id);
        const sceneImg = imageMap.get(scene.imageSrc);
        const imgW = CONTENT_W;
        const imgH = Math.round((imgW * 9) / 16);

        // Keep scene heading + illustration together on the same page
        const sceneHeaderEst = 92 + (sceneImg ? imgH + 46 : 0);
        ensureSpace(sceneHeaderEst, story);

        const { ctx } = page;
        ctx.fillStyle = '#0f766e';
        ctx.font = `700 15px ${MONO_FONT}`;
        ctx.textBaseline = 'top';
        ctx.fillText(
          `SAHNE ${String(scene.sceneNo).padStart(2, '0')} / ${String(story.scenes.length).padStart(2, '0')} · ${sceneSentences.length} CÜMLE`,
          PAD_X,
          cursorY
        );
        cursorY += 24;

        ctx.fillStyle = '#0f172a';
        ctx.font = `700 26px ${SERIF_FONT}`;
        const scTitleLines = wrapTextLines(ctx, scene.titleTarget, CONTENT_W);
        cursorY = drawWrappedText(ctx, scTitleLines, PAD_X, cursorY, 34, false);

        ctx.fillStyle = '#475569';
        ctx.font = `500 19px ${SERIF_FONT}`;
        const scTrLines = wrapTextLines(ctx, scene.titleTr, CONTENT_W);
        cursorY = drawWrappedText(ctx, scTrLines, PAD_X, cursorY + 2, 26, false);
        cursorY += 12;

        if (sceneImg) {
          drawCoverImage(page.ctx, sceneImg, PAD_X, cursorY, imgW, imgH, scene.imageObjectPosition);
          cursorY += imgH + 10;
        }

        if (scene.caption) {
          page.ctx.fillStyle = '#475569';
          page.ctx.font = `italic 17px ${SERIF_FONT}`;
          const scCapLines = wrapTextLines(page.ctx, scene.caption, CONTENT_W);
          cursorY = drawWrappedText(page.ctx, scCapLines, PAD_X, cursorY, 24, false);
        }
        cursorY += 14;

        for (const s of sceneSentences) {
          sentenceNumber += 1;
          renderSentenceBlock(story, s, sentenceNumber);
        }

        cursorY += 16;
      }
    } else {
      for (const s of story.sentences) {
        sentenceNumber += 1;
        renderSentenceBlock(story, s, sentenceNumber);
      }
    }

    // Vocabulary Ledger Table
    if (story.vocab.length > 0) {
      cursorY += 18;
      ensureSpace(96, story);

      const { ctx } = page;
      ctx.fillStyle = '#0f766e';
      ctx.font = `700 21px ${SERIF_FONT}`;
      ctx.textBaseline = 'top';
      ctx.fillText(`Bu Hikayedeki Kelimeler (${story.vocab.length})`, PAD_X, cursorY);
      cursorY += 34;

      const colGap = 24;
      const colW = (CONTENT_W - colGap) / 2;
      const rowH = 38;

      for (let i = 0; i < story.vocab.length; i += 2) {
        ensureSpace(rowH + 6, story);
        const rowY = cursorY;
        const rowCtx = page.ctx;

        for (let col = 0; col < 2; col++) {
          const item = story.vocab[i + col];
          if (!item) continue;
          const cellX = PAD_X + col * (colW + colGap);

          rowCtx.save();
          if ((i / 2) % 2 === 0) {
            drawRoundedRectPath(rowCtx, cellX, rowY, colW, rowH - 4, 6);
            rowCtx.fillStyle = '#f8fafc';
            rowCtx.fill();
          }
          rowCtx.strokeStyle = '#e2e8f0';
          rowCtx.lineWidth = 1;
          rowCtx.beginPath();
          rowCtx.moveTo(cellX, rowY + rowH - 3);
          rowCtx.lineTo(cellX + colW, rowY + rowH - 3);
          rowCtx.stroke();

          // Word (left) & Turkish meaning (right)
          rowCtx.textBaseline = 'middle';
          const midY = rowY + (rowH - 4) / 2;

          if (isArabic) {
            rowCtx.fillStyle = '#475569';
            rowCtx.font = `500 17px ${SANS_FONT}`;
            rowCtx.textAlign = 'left';
            rowCtx.fillText(item.tr, cellX + 12, midY, colW * 0.48);

            rowCtx.fillStyle = '#0f172a';
            rowCtx.font = `700 21px ${SERIF_FONT}`;
            rowCtx.direction = 'rtl';
            rowCtx.textAlign = 'right';
            rowCtx.fillText(item.word, cellX + colW - 12, midY, colW * 0.48);
          } else {
            rowCtx.fillStyle = '#0f172a';
            rowCtx.font = `700 18px ${SERIF_FONT}`;
            rowCtx.textAlign = 'left';
            rowCtx.fillText(item.word, cellX + 12, midY, colW * 0.48);

            rowCtx.fillStyle = '#475569';
            rowCtx.font = `500 17px ${SANS_FONT}`;
            rowCtx.textAlign = 'right';
            rowCtx.fillText(item.tr, cellX + colW - 12, midY, colW * 0.48);
          }
          rowCtx.restore();
        }
        cursorY += rowH;
      }
    }
  }

  // Stamp clean page numbers across all rendered pages
  const totalPages = pages.length;
  const footerCourse =
    stories[0]?.variant === 'dr-mac-2'
      ? 'Avrupa Pusula · Dr.Mac2 Arapça Hikayeler'
      : 'Avrupa Pusula · Dr.Mac1 İngilizce Hikayeler';

  const jpegPages: Uint8Array[] = [];
  for (let idx = 0; idx < totalPages; idx++) {
    const { canvas, ctx } = pages[idx];
    ctx.save();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD_X, PAGE_H - 68);
    ctx.lineTo(PAGE_W - PAD_X, PAGE_H - 68);
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = `500 14px ${SANS_FONT}`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(footerCourse, PAD_X, PAGE_H - 54);

    ctx.textAlign = 'right';
    ctx.font = `600 14px ${MONO_FONT}`;
    ctx.fillText(`Sayfa ${idx + 1} / ${totalPages}`, PAGE_W - PAD_X, PAGE_H - 54);
    ctx.restore();

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    jpegPages.push(dataUrlToJpegBytes(dataUrl));
  }

  const pdfBlob = buildPdfFromJpegPages(jpegPages);
  const defaultName =
    stories.length === 1
      ? `${stories[0].variant === 'dr-mac-2' ? 'drmac2-arapca' : 'drmac1-ingilizce'}-${slugifyFileName(stories[0].titleTr || stories[0].id)}.pdf`
      : `${stories[0].variant === 'dr-mac-2' ? 'drmac2-arapca' : 'drmac1-ingilizce'}-tum-hikayeler.pdf`;

  triggerPdfDownload(pdfBlob, options.fileName || defaultName);
}
