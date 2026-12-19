import { jsPDF } from 'jspdf';
import { CommitteeMember, Language } from '../types';

export interface GenerateIdCardPdfOptions {
  member: CommitteeMember;
  memberCode: string;
  verifyUrl: string;
  qrDataUrl: string;
  language: Language;
}

function loadImage(src: string, useCors = true): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (useCors && !src.startsWith('data:') && !src.startsWith('/')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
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

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = (img.naturalWidth || img.width) / (img.naturalHeight || img.height || 1);
  const boxRatio = w / h;

  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawW = w;
    drawH = w / imgRatio;
    // Slight top bias so faces/heads are never cropped
    offsetY = y - (drawH - h) * 0.2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function drawContainImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
) {
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const scale = Math.min(boxW / iw, boxH / ih);
  const drawW = iw * scale;
  const drawH = ih * scale;
  const drawX = boxX + (boxW - drawW) / 2;
  const drawY = boxY + (boxH - drawH) / 2;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

function getWrappedLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawWrappedCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3
): number {
  const lines = getWrappedLines(ctx, text, maxWidth, maxLines);
  lines.forEach((line, idx) => {
    ctx.fillText(line, centerX, startY + idx * lineHeight);
  });
  return startY + lines.length * lineHeight;
}

function getInitials(member: CommitteeMember, language: Language): string {
  const str = member.name[language] || member.name.bn || 'BL';
  const clean = str.replace(/^(অ্যাড\.|মোঃ|প্রভাষক|এডভোকেট|ব্যারিস্টার|Adv\.|Md\.|Lecturer)\s+/i, '');
  const parts = clean.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] || '') + (parts[1][0] || '');
  }
  return str.slice(0, 2);
}

export async function generateOfficialIdCardPdf({
  member,
  memberCode,
  verifyUrl,
  qrDataUrl,
  language
}: GenerateIdCardPdfOptions): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  // A4 at ~200 DPI (210mm x 297mm)
  const W = 1654;
  const H = 2339;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('ক্যানভাস তৈরি করা যায়নি।');
  }

  // White A4 background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Load images safely
  let logoImg: HTMLImageElement | null = null;
  let avatarImg: HTMLImageElement | null = null;
  let qrImg: HTMLImageElement | null = null;
  let signatureImg: HTMLImageElement | null = null;

  try {
    logoImg = await loadImage('/assets/aistudio/logo_2df543a2.png');
  } catch {
    try {
      logoImg = await loadImage('/logo.png');
    } catch {
      logoImg = null;
    }
  }

  try {
    signatureImg = await loadImage('/assets/chairman-signature.png');
  } catch {
    signatureImg = null;
  }

  if (member.avatarUrl) {
    try {
      avatarImg = await loadImage(member.avatarUrl, true);
    } catch {
      avatarImg = null;
    }
  }

  if (qrDataUrl) {
    try {
      qrImg = await loadImage(qrDataUrl);
    } catch {
      qrImg = null;
    }
  }

  const fontBengali = "'Hind Siliguri', 'Plus Jakarta Sans', sans-serif";
  const fontMono = "'Plus Jakarta Sans', monospace";

  // 1. A4 Sheet Top Official Header
  const marginX = 95;
  if (logoImg) {
    ctx.drawImage(logoImg, marginX, 82, 92, 92);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#c8102e';
  ctx.font = `800 31px ${fontBengali}`;
  ctx.fillText('বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন (BLHRSF)', marginX + 112, 118);

  ctx.fillStyle = '#334155';
  ctx.font = `600 21px ${fontBengali}`;
  ctx.fillText('Official Accredited Identity Card Sheet — Front & Back Printable Card', marginX + 112, 154);

  // Right Member Code Box
  ctx.fillStyle = '#111827';
  drawRoundedRectPath(ctx, W - marginX - 280, 86, 280, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `800 24px ${fontMono}`;
  ctx.fillText(memberCode, W - marginX - 140, 120);

  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'right';
  ctx.font = `600 18px ${fontBengali}`;
  ctx.fillText('Reg No. S-10428 of 09  •  Status: Active', W - marginX, 162);

  // Divider line
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(marginX, 196);
  ctx.lineTo(W - marginX, 196);
  ctx.stroke();

  // Instruction banner
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, marginX, 224, W - marginX * 2, 54, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#334155';
  ctx.textAlign = 'center';
  ctx.font = `600 20px ${fontBengali}`;
  ctx.fillText(
    'নির্দেশনা: কাঁচি দিয়ে দাগাঙ্কিত (Dashed) লাইন বরাবর কেটে সম্মুখভাগ ও পশ্চাৎভাগ একত্রে ল্যামিনেট করে বা আইডি হোল্ডারে ব্যবহার করুন।',
    W / 2,
    258
  );

  // 2. Cards Geometry (Side-by-Side Portrait ID Cards)
  const cardW = 580;
  const cardH = 985;
  const gap = 90;
  const totalCardsW = cardW * 2 + gap;
  const leftCardX = (W - totalCardsW) / 2;
  const rightCardX = leftCardX + cardW + gap;
  const cardY = 345;

  // Labels above cards
  ctx.fillStyle = '#475569';
  ctx.font = `700 20px ${fontBengali}`;
  ctx.textAlign = 'center';
  ctx.fillText('FRONT SIDE (সম্মুখভাগ)', leftCardX + cardW / 2, cardY - 36);
  ctx.fillText('BACK SIDE (পশ্চাৎভাগ)', rightCardX + cardW / 2, cardY - 36);

  // Outer Dashed Scissor-Cut Guides
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.5;
  drawRoundedRectPath(ctx, leftCardX - 18, cardY - 18, cardW + 36, cardH + 36, 28);
  ctx.stroke();
  drawRoundedRectPath(ctx, rightCardX - 18, cardY - 18, cardW + 36, cardH + 36, 28);
  ctx.stroke();
  ctx.restore();

  // ========================
  // FRONT SIDE CARD (Crimson & Gold Design)
  // ========================
  ctx.save();
  drawRoundedRectPath(ctx, leftCardX, cardY, cardW, cardH, 22);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.clip();

  // Subtle watermark in center
  if (logoImg) {
    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.drawImage(logoImg, leftCardX + (cardW - 360) / 2, cardY + 340, 360, 360);
    ctx.restore();
  }

  // Top Lanyard Dark Bar + Punch Slot
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(leftCardX, cardY, cardW, 44);
  ctx.fillStyle = '#ffffff';
  drawRoundedRectPath(ctx, leftCardX + cardW / 2 - 48, cardY + 14, 96, 14, 7);
  ctx.fill();

  // Crimson Institutional Header
  ctx.fillStyle = '#c8102e';
  ctx.fillRect(leftCardX, cardY + 44, cardW, 134);
  // Gold bottom border on header
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(leftCardX, cardY + 174, cardW, 5);

  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(leftCardX + 66, cardY + 110, 40, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.clip();
    ctx.drawImage(logoImg, leftCardX + 28, cardY + 72, 76, 76);
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fde68a';
  ctx.font = `800 16px ${fontMono}`;
  ctx.fillText('BLHRSF • OFFICIAL CREDENTIAL', leftCardX + 122, cardY + 86);

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 21px ${fontBengali}`;
  ctx.fillText('বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান', leftCardX + 122, cardY + 120);
  ctx.fillText('রাইটস সার্ভিসেস ফাউন্ডেশন', leftCardX + 122, cardY + 148);

  // Member Portrait Photo Frame
  const photoSize = 184;
  const photoX = leftCardX + (cardW - photoSize) / 2;
  const photoY = cardY + 196;

  // Gold border outer box
  ctx.fillStyle = '#f59e0b';
  drawRoundedRectPath(ctx, photoX - 6, photoY - 6, photoSize + 12, photoSize + 12, 24);
  ctx.fill();

  ctx.save();
  drawRoundedRectPath(ctx, photoX, photoY, photoSize, photoSize, 20);
  ctx.fillStyle = '#111827';
  ctx.fill();
  ctx.clip();

  if (avatarImg) {
    drawCoverImage(ctx, avatarImg, photoX, photoY, photoSize, photoSize);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = `900 56px ${fontBengali}`;
    ctx.fillText(getInitials(member, language), photoX + photoSize / 2, photoY + photoSize / 2 + 20);
  }
  ctx.restore();

  // Verified emerald check badge at bottom-right of photo
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(photoX + photoSize - 6, photoY + photoSize - 6, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#059669';
  ctx.beginPath();
  ctx.arc(photoX + photoSize - 6, photoY + photoSize - 6, 15.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(photoX + photoSize - 13, photoY + photoSize - 6);
  ctx.lineTo(photoX + photoSize - 8, photoY + photoSize);
  ctx.lineTo(photoX + photoSize + 2, photoY + photoSize - 12);
  ctx.stroke();

  // Member Name (Bengali + English)
  const frontCenterX = leftCardX + cardW / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a';
  ctx.font = `900 30px ${fontBengali}`;
  const afterBnY = drawWrappedCenteredText(ctx, member.name.bn, frontCenterX, photoY + photoSize + 44, cardW - 60, 34, 2);

  ctx.fillStyle = '#475569';
  ctx.font = `700 20px ${fontMono}`;
  const afterEnY = drawWrappedCenteredText(ctx, member.name.en, frontCenterX, afterBnY + 2, cardW - 60, 24, 2);

  // Crimson Designation Pill
  const desigText = member.designation.bn;
  ctx.font = `800 21px ${fontBengali}`;
  const pillW = Math.min(cardW - 64, Math.max(240, ctx.measureText(desigText).width + 52));
  const pillY = afterEnY + 10;
  ctx.fillStyle = '#c8102e';
  drawRoundedRectPath(ctx, frontCenterX - pillW / 2, pillY, pillW, 42, 21);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(desigText, frontCenterX, pillY + 28, cardW - 84);

  ctx.fillStyle = '#64748b';
  ctx.font = `600 17px ${fontMono}`;
  ctx.fillText(member.designation.en, frontCenterX, pillY + 64, cardW - 60);

  // Member Details Box (ID, optional Blood Group, NID, Mobile, 1-Year Term)
  const rows: Array<{ label: string; value: string; highlightRed?: boolean }> = [
    { label: 'সদস্য আইডি (ID):', value: memberCode },
    ...(member.bloodGroup?.trim()
      ? [{ label: 'রক্তের গ্রুপ (Blood):', value: member.bloodGroup.trim(), highlightRed: true }]
      : []),
    { label: 'এনআইডি (NID):', value: member.nid || 'দপ্তরে যাচাইকৃত' },
    { label: 'মোবাইল (Mobile):', value: member.phone || 'দপ্তরে সংরক্ষিত' },
    { label: 'পরিষদ মেয়াদ:', value: '২০২৬ - ২০২৭' }
  ];

  const infoBoxY = Math.max(pillY + 76, cardY + 584);
  const footerY = cardY + cardH - 94;
  const maxBoxH = Math.max(170, footerY - infoBoxY - 14);
  const infoBoxH = Math.min(maxBoxH, rows.length === 5 ? 224 : 190);
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, leftCardX + 34, infoBoxY, cardW - 68, infoBoxH, 14);
  ctx.fill();
  ctx.stroke();

  const rowStep = (infoBoxH - 46) / Math.max(1, rows.length - 1);
  rows.forEach((row, idx) => {
    const ry = infoBoxY + 34 + idx * rowStep;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = `600 18px ${fontBengali}`;
    ctx.fillText(row.label, leftCardX + 52, ry);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.highlightRed ? '#c8102e' : '#0f172a';
    ctx.font = `800 19px ${fontBengali}`;
    ctx.fillText(row.value, leftCardX + cardW - 52, ry, 250);
  });

  // Bottom Validity & Authentic Chairman Signature Footer
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(leftCardX, footerY, cardW, 94);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftCardX, footerY);
  ctx.lineTo(leftCardX + cardW, footerY);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#047857';
  ctx.font = `800 18px ${fontMono}`;
  ctx.fillText('✓ ACTIVE & VERIFIED', leftCardX + 34, footerY + 62);

  if (signatureImg) {
    drawContainImage(ctx, signatureImg, leftCardX + cardW - 228, footerY + 4, 198, 48);
  } else {
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'center';
    ctx.font = `italic 15px Georgia, serif`;
    ctx.fillText('Authorized Signature', leftCardX + cardW - 129, footerY + 40);
  }

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftCardX + cardW - 230, footerY + 54);
  ctx.lineTo(leftCardX + cardW - 28, footerY + 54);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.font = `700 17.5px ${fontBengali}`;
  ctx.fillText('চেয়ারম্যান (Chairman)', leftCardX + cardW - 129, footerY + 80);

  ctx.restore();

  // Crisp outer border for Front card
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  drawRoundedRectPath(ctx, leftCardX, cardY, cardW, cardH, 22);
  ctx.stroke();

  // ========================
  // BACK SIDE CARD (Crimson & Gold Theme + Official Backside Info + QR Code)
  // ========================
  ctx.save();
  drawRoundedRectPath(ctx, rightCardX, cardY, cardW, cardH, 22);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.clip();

  // Subtle watermark seal
  if (logoImg) {
    ctx.save();
    ctx.globalAlpha = 0.05;
    ctx.drawImage(logoImg, rightCardX + (cardW - 340) / 2, cardY + 340, 340, 340);
    ctx.restore();
  }

  const backCenterX = rightCardX + cardW / 2;

  // Dark Header + Lanyard Slot
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(rightCardX, cardY, cardW, 126);
  ctx.fillStyle = '#ffffff';
  drawRoundedRectPath(ctx, backCenterX - 48, cardY + 12, 96, 12, 6);
  ctx.fill();

  ctx.fillStyle = '#c8102e';
  ctx.fillRect(rightCardX, cardY + 122, cardW, 5);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = `800 20px ${fontMono}`;
  ctx.fillText('Please Provide Necessary Lawful Support', backCenterX, cardY + 66);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = `600 16.5px ${fontMono}`;
  ctx.fillText('to the Card Holder  •  DIGITAL QR VERIFICATION', backCenterX, cardY + 98);

  // Bengali Cooperation Appeal Strip
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(rightCardX, cardY + 127, cardW, 88);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rightCardX, cardY + 215);
  ctx.lineTo(rightCardX + cardW, cardY + 215);
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.font = `600 17px ${fontBengali}`;
  drawWrappedCenteredText(
    ctx,
    'পরিচয়পত্র বহনকারীকে পেশাগত দায়িত্ব পালনকালে আইনগতভাবে সর্বাত্মক সহযোগিতা প্রদানের জন্য প্রশাসনসহ সর্বমহলের প্রতি অনুরোধ রইল।',
    backCenterX,
    cardY + 156,
    cardW - 56,
    24,
    3
  );

  // "If Found Please Return to It:" Crimson Ribbon
  ctx.fillStyle = '#c8102e';
  drawRoundedRectPath(ctx, rightCardX + 26, cardY + 230, cardW - 52, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `italic 700 18px Georgia, serif`;
  ctx.fillText('If Found Please Return to It:', backCenterX, cardY + 253);

  // Organization Name & Head Office Address
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 19px ${fontBengali}`;
  ctx.fillText('বাংলাদেশ লিগ্যাল এন্ড হিউম্যান রাইটস্ সার্ভিসেস ফাউন্ডেশন', backCenterX, cardY + 292, cardW - 44);

  ctx.fillStyle = '#475569';
  ctx.font = `700 14.5px ${fontMono}`;
  ctx.fillText('Bangladesh Legal & Human Rights Services Foundation', backCenterX, cardY + 318, cardW - 44);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(rightCardX + 34, cardY + 332);
  ctx.lineTo(rightCardX + cardW - 34, cardY + 332);
  ctx.stroke();

  ctx.fillStyle = '#c8102e';
  ctx.font = `800 14.5px ${fontMono}`;
  ctx.fillText('ADDRESS / প্রধান কার্যালয়', backCenterX, cardY + 356);

  ctx.fillStyle = '#0f172a';
  ctx.font = `600 15.5px ${fontBengali}`;
  drawWrappedCenteredText(
    ctx,
    '১৪ কোর্ট হাউজ স্ট্রীট, জাওয়াহের কমপ্লেক্স, ৩য় তলা, রুম নাম্বার: ৩০৪, কোতোয়ালি, জজ কোর্ট, ঢাকা-১১০০',
    backCenterX,
    cardY + 383,
    cardW - 52,
    22,
    2
  );

  ctx.fillStyle = '#64748b';
  ctx.font = `600 13px ${fontMono}`;
  ctx.fillText(
    '14, Court House Street, Jawaher Complex, 2nd Floor, Room No-304, Kotwali, Dhaka-1100',
    backCenterX,
    cardY + 432,
    cardW - 44
  );

  // Middle Split Card: QR Code (Left) + Chairman Contact Details (Right)
  const splitY = cardY + 452;
  const splitH = 342;
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, rightCardX + 26, splitY, cardW - 52, splitH, 14);
  ctx.fill();
  ctx.stroke();

  const qrSize = 188;
  const qrX = rightCardX + 44;
  const qrY = splitY + 46;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3.5;
  drawRoundedRectPath(ctx, qrX, qrY, qrSize, qrSize, 12);
  ctx.fill();
  ctx.stroke();

  if (qrImg) {
    ctx.drawImage(qrImg, qrX + 10, qrY + 10, qrSize - 20, qrSize - 20);
  }

  if (logoImg) {
    const qrCenterX = qrX + qrSize / 2;
    const qrCenterY = qrY + qrSize / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(qrCenterX, qrCenterY, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#c8102e';
    ctx.stroke();
    ctx.clip();
    ctx.drawImage(logoImg, qrCenterX - 15, qrCenterY - 15, 30, 30);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 14px ${fontMono}`;
  ctx.fillText('Scan QR to Verify', qrX + qrSize / 2, qrY + qrSize + 28);
  ctx.fillStyle = '#64748b';
  ctx.font = `600 12.5px ${fontBengali}`;
  ctx.fillText('মোবাইল ক্যামেরায় যাচাই করুন', qrX + qrSize / 2, qrY + qrSize + 50);

  // Right Column: Chairman Authority Block
  const authX = rightCardX + 254;
  const authMaxW = 282;
  ctx.textAlign = 'left';

  ctx.fillStyle = '#0f172a';
  ctx.font = `900 16.5px ${fontMono}`;
  ctx.fillText('IBRAHIM KHALIL (MAJUMDER)', authX, splitY + 52, authMaxW);

  ctx.fillStyle = '#047857';
  ctx.font = `700 14.5px ${fontMono}`;
  ctx.fillText('Advocate, Bangladesh Supreme Court', authX, splitY + 78, authMaxW);

  ctx.fillStyle = '#0f172a';
  ctx.font = `700 14.5px ${fontMono}`;
  ctx.fillText('Chairman: BLHRSF', authX, splitY + 104, authMaxW);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(authX, splitY + 122);
  ctx.lineTo(authX + authMaxW, splitY + 122);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = `600 13px ${fontMono}`;
  ctx.fillText('E-mail:', authX, splitY + 148);
  ctx.font = `700 13.5px ${fontMono}`;
  ctx.fillText('ibrahimkhaliladvocate@gmail.com', authX, splitY + 168, authMaxW);

  ctx.fillStyle = '#c8102e';
  ctx.font = `800 17px ${fontMono}`;
  ctx.fillText('+88 01912-549683', authX, splitY + 206, authMaxW);
  ctx.fillText('+88 01676-677389', authX, splitY + 234, authMaxW);

  ctx.fillStyle = '#0f172a';
  ctx.font = `700 14.5px ${fontMono}`;
  ctx.fillText('web: blhrsf.bd  •  blhrsf.com', authX, splitY + 272, authMaxW);

  ctx.fillStyle = '#64748b';
  ctx.font = `600 13px ${fontBengali}`;
  ctx.fillText('২৪/৭ দপ্তর যাচাই ও জরুরি সহায়তা', authX, splitY + 302, authMaxW);

  // Back Card Bottom Reg No, Scan URL & Chairman Signature
  const backFooterY = cardY + cardH - 134;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 16px ${fontMono}`;
  ctx.fillText('Reg No. S-10428 of 09', rightCardX + 30, backFooterY + 34);

  ctx.fillStyle = '#64748b';
  ctx.font = `600 12.5px ${fontMono}`;
  ctx.fillText(verifyUrl, rightCardX + 30, backFooterY + 60, 320);

  if (signatureImg) {
    drawContainImage(ctx, signatureImg, rightCardX + cardW - 190, backFooterY + 2, 160, 40);
  }
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(rightCardX + cardW - 190, backFooterY + 44);
  ctx.lineTo(rightCardX + cardW - 28, backFooterY + 44);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.font = `700 15px ${fontMono}`;
  ctx.fillText('Chairman', rightCardX + cardW - 109, backFooterY + 66);

  // Bottom Crimson Strip with Gold Top Hairline
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(rightCardX, cardY + cardH - 54, cardW, 4);
  ctx.fillStyle = '#c8102e';
  ctx.fillRect(rightCardX, cardY + cardH - 50, cardW, 50);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `700 18px ${fontBengali}`;
  ctx.fillText('ন্যায়বিচার  •  মানবাধিকার  •  বিশ্ব শান্তি', backCenterX, cardY + cardH - 17);

  ctx.restore();

  // Crisp outer border for Back card
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  drawRoundedRectPath(ctx, rightCardX, cardY, cardW, cardH, 22);
  ctx.stroke();

  // 3. A4 Sheet Bottom Verification Specs & Footer
  const specBoxY = cardY + cardH + 75;
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, marginX, specBoxY, W - marginX * 2, 145, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 22px ${fontBengali}`;
  ctx.fillText('কার্ড প্রিন্ট ও ব্যবহারের নির্দেশাবলি (Printing & Lamination Guide):', marginX + 32, specBoxY + 46);

  ctx.fillStyle = '#475569';
  ctx.font = `600 19px ${fontBengali}`;
  ctx.fillText('১. A4 কাগজে (100% Scale) কালার প্রিন্ট করুন অথবা প্রিন্টিং প্রেস থেকে PVC কার্ডে প্রিন্ট করুন।', marginX + 32, specBoxY + 84);
  ctx.fillText('২. দাগাঙ্কিত (Dashed) লাইন বরাবর কেটে সামনের ও পেছনের অংশ একসাথে ল্যামিনেট করে ফিতায় ঝুলিয়ে ব্যবহার করুন।', marginX + 32, specBoxY + 118);

  // Bottom legal line
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(marginX, H - 125);
  ctx.lineTo(W - marginX, H - 125);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = `600 18px ${fontMono}`;
  ctx.fillText('Generated from Official BLHRSF Digital Registry (https://blhrsf.bd)', marginX, H - 82);

  ctx.textAlign = 'right';
  const dateStr = new Date().toLocaleDateString('bn-BD', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  ctx.fillText(`ইস্যু তারিখ: ${dateStr}`, W - marginX, H - 82);

  // Convert high-res canvas into real A4 PDF using jsPDF
  const imgData = canvas.toDataURL('image/jpeg', 0.95);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');

  const safeName = (member.name.en || 'Member').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const fileName = `BLHRSF-ID-Card-${memberCode}-${safeName}.pdf`;
  pdf.save(fileName);
  return fileName;
}
