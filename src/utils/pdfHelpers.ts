export interface PdfSection {
  heading?: string;
  lines: string[];
}

export interface PrintableDocumentOptions {
  fileName: string;
  headerSubtitle: string;
  title: string;
  metaRows?: Array<[string, string]>;
  sections: PdfSection[];
  footerNote?: string;
}

function wrapParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const wrapped: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      wrapped.push('');
      continue;
    }
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) wrapped.push(current);
        current = word;
      }
    }
    if (current) wrapped.push(current);
  }
  return wrapped;
}

function loadOptionalLogo(): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      const fallback = new Image();
      fallback.onload = () => resolve(fallback);
      fallback.onerror = () => resolve(null);
      fallback.src = '/logo.png';
    };
    img.src = '/assets/aistudio/logo_2df543a2.png';
  });
}

/**
 * Renders a crisp multi-page A4 document onto high-DPI canvas (full Bengali + English font fidelity)
 * and saves it directly as a downloadable PDF using jsPDF.
 */
export async function generateDocumentPdf(options: PrintableDocumentOptions): Promise<string> {
  if (typeof document === 'undefined') {
    throw new Error('PDF generation requires a browser document context.');
  }

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const [{ jsPDF }, logoImg] = await Promise.all([
    import('jspdf'),
    loadOptionalLogo(),
  ]);

  const W = 1240; // A4 @ ~150 DPI
  const H = 1754;
  const marginX = 80;
  const contentW = W - marginX * 2;
  const fontMain = "'Hind Siliguri', 'Plus Jakarta Sans', sans-serif";
  const fontMono = "'Plus Jakarta Sans', monospace";

  const createPage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    return { canvas, ctx };
  };

  const pages: HTMLCanvasElement[] = [];
  let page = createPage();
  pages.push(page.canvas);

  const drawHeader = (ctx: CanvasRenderingContext2D, isFirstPage: boolean): number => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, 16);
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(0, 16, W, 6);

    let y = 60;
    if (logoImg) {
      ctx.drawImage(logoImg, marginX, y, 68, 68);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#c8102e';
    ctx.font = `800 22px ${fontMain}`;
    ctx.fillText('বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন (BLHRSF)', marginX + 84, y + 26);

    ctx.fillStyle = '#475569';
    ctx.font = `600 16px ${fontMono}`;
    ctx.fillText(options.headerSubtitle, marginX + 84, y + 54);

    y += 90;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(marginX, y);
    ctx.lineTo(W - marginX, y);
    ctx.stroke();

    if (!isFirstPage) {
      return y + 36;
    }

    y += 42;
    ctx.fillStyle = '#0f172a';
    ctx.font = `800 28px ${fontMain}`;
    const titleLines = wrapParagraph(ctx, options.title, contentW);
    for (const line of titleLines) {
      ctx.fillText(line, marginX, y);
      y += 38;
    }

    if (options.metaRows && options.metaRows.length > 0) {
      y += 8;
      const boxH = options.metaRows.length * 32 + 24;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.fillRect(marginX, y, contentW, boxH);
      ctx.strokeRect(marginX, y, contentW, boxH);

      let rowY = y + 32;
      for (const [k, v] of options.metaRows) {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#64748b';
        ctx.font = `700 17px ${fontMain}`;
        ctx.fillText(k, marginX + 20, rowY);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#0f172a';
        ctx.font = `700 17px ${fontMain}`;
        ctx.fillText(v, W - marginX - 20, rowY, contentW * 0.65);
        rowY += 32;
      }
      y += boxH + 28;
    } else {
      y += 18;
    }

    return y;
  };

  let curY = drawHeader(page.ctx, true);

  const ensureSpace = (needed: number) => {
    if (curY + needed > H - 110) {
      page = createPage();
      pages.push(page.canvas);
      curY = drawHeader(page.ctx, false);
    }
  };

  for (const section of options.sections) {
    if (section.heading) {
      ensureSpace(46);
      page.ctx.textAlign = 'left';
      page.ctx.fillStyle = '#c8102e';
      page.ctx.font = `800 20px ${fontMain}`;
      const headingLines = wrapParagraph(page.ctx, section.heading, contentW);
      for (const line of headingLines) {
        ensureSpace(32);
        page.ctx.fillText(line, marginX, curY);
        curY += 30;
      }
      curY += 4;
    }

    page.ctx.textAlign = 'left';
    page.ctx.fillStyle = '#1e293b';
    page.ctx.font = `500 17px ${fontMain}`;
    for (const rawLine of section.lines) {
      const wrapped = wrapParagraph(page.ctx, rawLine, contentW);
      for (const line of wrapped) {
        ensureSpace(28);
        if (line) {
          page.ctx.fillText(line, marginX, curY);
        }
        curY += 26;
      }
      curY += 6;
    }
    curY += 12;
  }

  // Stamp footer on every page
  pages.forEach((pCanvas, index) => {
    const ctx = pCanvas.getContext('2d')!;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(marginX, H - 72);
    ctx.lineTo(W - marginX, H - 72);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = `600 14px ${fontMono}`;
    ctx.fillText(
      options.footerNote || 'Official Record • BLHRSF Bangladesh (https://blhrsf.bd) • +880 1676-677389',
      marginX,
      H - 42
    );

    ctx.textAlign = 'right';
    ctx.fillText(`Page ${index + 1} / ${pages.length}`, W - marginX, H - 42);
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pages.forEach((pCanvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = pCanvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  });

  const cleanName = options.fileName.endsWith('.pdf') ? options.fileName : `${options.fileName}.pdf`;
  pdf.save(cleanName);
  return cleanName;
}

/**
 * Triggers native browser print when supported, falling back to automatic downloadable PDF inside iframes.
 */
export function triggerPrintWithPdfFallback(onFallbackDownload: () => Promise<unknown> | void): void {
  if (typeof window === 'undefined') return;

  let printOpened = false;
  const onBeforePrint = () => {
    printOpened = true;
  };
  const cleanup = () => {
    window.removeEventListener('beforeprint', onBeforePrint);
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('beforeprint', onBeforePrint);
  window.addEventListener('afterprint', cleanup);

  try {
    window.print();
  } catch {
    printOpened = false;
  }

  setTimeout(() => {
    cleanup();
    if (!printOpened) {
      void onFallbackDownload();
    }
  }, 300);
}
