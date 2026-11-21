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

function getWrappedLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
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
  maxLines = 2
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

  try {
    logoImg = await loadImage('/assets/aistudio/logo_2df543a2.png');
  } catch {
    try {
      logoImg = await loadImage('/logo.png');
    } catch {
      logoImg = null;
    }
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
  ctx.fillText('Reg No: S-12884  •  Status: Active', W - marginX, 162);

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
  const cardH = 930;
  const gap = 90;
  const totalCardsW = cardW * 2 + gap;
  const leftCardX = (W - totalCardsW) / 2;
  const rightCardX = leftCardX + cardW + gap;
  const cardY = 365;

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
  // FRONT SIDE CARD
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
  const photoSize = 205;
  const photoX = leftCardX + (cardW - photoSize) / 2;
  const photoY = cardY + 214;

  // Gold border outer box
  ctx.fillStyle = '#f59e0b';
  drawRoundedRectPath(ctx, photoX - 6, photoY - 6, photoSize + 12, photoSize + 12, 26);
  ctx.fill();

  ctx.save();
  drawRoundedRectPath(ctx, photoX, photoY, photoSize, photoSize, 22);
  ctx.fillStyle = '#111827';
  ctx.fill();
  ctx.clip();

  if (avatarImg) {
    drawCoverImage(ctx, avatarImg, photoX, photoY, photoSize, photoSize);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = `900 62px ${fontBengali}`;
    ctx.fillText(getInitials(member, language), photoX + photoSize / 2, photoY + photoSize / 2 + 22);
  }
  ctx.restore();

  // Verified emerald check badge at bottom-right of photo
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(photoX + photoSize - 6, photoY + photoSize - 6, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#059669';
  ctx.beginPath();
  ctx.arc(photoX + photoSize - 6, photoY + photoSize - 6, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(photoX + photoSize - 14, photoY + photoSize - 6);
  ctx.lineTo(photoX + photoSize - 8, photoY + photoSize);
  ctx.lineTo(photoX + photoSize + 3, photoY + photoSize - 13);
  ctx.stroke();

  // Member Name (Bengali + English)
  const frontCenterX = leftCardX + cardW / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a';
  ctx.font = `900 31px ${fontBengali}`;
  const afterBnY = drawWrappedCenteredText(ctx, member.name.bn, frontCenterX, photoY + photoSize + 52, cardW - 60, 36, 2);

  ctx.fillStyle = '#475569';
  ctx.font = `700 21px ${fontMono}`;
  const afterEnY = drawWrappedCenteredText(ctx, member.name.en, frontCenterX, afterBnY + 2, cardW - 60, 26, 2);

  // Crimson Designation Pill
  const desigText = member.designation.bn;
  ctx.font = `800 22px ${fontBengali}`;
  const pillW = Math.min(cardW - 64, Math.max(240, ctx.measureText(desigText).width + 54));
  const pillY = afterEnY + 12;
  ctx.fillStyle = '#c8102e';
  drawRoundedRectPath(ctx, frontCenterX - pillW / 2, pillY, pillW, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(desigText, frontCenterX, pillY + 29, cardW - 84);

  ctx.fillStyle = '#64748b';
  ctx.font = `600 18px ${fontMono}`;
  ctx.fillText(member.designation.en, frontCenterX, pillY + 70, cardW - 60);

  // Member Details Box
  const infoBoxY = Math.max(pillY + 90, cardY + 662);
  const infoBoxH = 148;
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, leftCardX + 34, infoBoxY, cardW - 68, infoBoxH, 14);
  ctx.fill();
  ctx.stroke();

  const rows = [
    ['সদস্য আইডি (ID):', memberCode],
    ['পরিষদ মেয়াদ:', '২০২৬ - ২০২৮'],
    ['অবস্থান / কর্মস্থল:', member.location || 'ঢাকা, বাংলাদেশ']
  ];
  rows.forEach(([label, val], idx) => {
    const ry = infoBoxY + 40 + idx * 44;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = `600 19px ${fontBengali}`;
    ctx.fillText(label, leftCardX + 54, ry);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0f172a';
    ctx.font = `800 20px ${fontBengali}`;
    ctx.fillText(val, leftCardX + cardW - 54, ry, 260);
  });

  // Bottom Validity & Signature Footer
  const footerY = cardY + cardH - 96;
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(leftCardX, footerY, cardW, 96);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftCardX, footerY);
  ctx.lineTo(leftCardX + cardW, footerY);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#047857';
  ctx.font = `800 18px ${fontMono}`;
  ctx.fillText('✓ ACTIVE & VERIFIED', leftCardX + 34, footerY + 58);

  // Signature line
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftCardX + cardW - 220, footerY + 48);
  ctx.lineTo(leftCardX + cardW - 34, footerY + 48);
  ctx.stroke();
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'center';
  ctx.font = `italic 15px Georgia, serif`;
  ctx.fillText('Authorized Signature', leftCardX + cardW - 127, footerY + 38);
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 18px ${fontBengali}`;
  ctx.fillText('চেয়ারম্যান / মহাসচিব', leftCardX + cardW - 127, footerY + 75);

  ctx.restore();

  // Crisp outer border for Front card
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  drawRoundedRectPath(ctx, leftCardX, cardY, cardW, cardH, 22);
  ctx.stroke();

  // ========================
  // BACK SIDE CARD
  // ========================
  ctx.save();
  drawRoundedRectPath(ctx, rightCardX, cardY, cardW, cardH, 22);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.clip();

  // Dark Header + Lanyard Slot
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(rightCardX, cardY, cardW, 134);
  ctx.fillStyle = '#ffffff';
  drawRoundedRectPath(ctx, rightCardX + cardW / 2 - 48, cardY + 14, 96, 14, 7);
  ctx.fill();

  ctx.fillStyle = '#c8102e';
  ctx.fillRect(rightCardX, cardY + 130, cardW, 6);

  const backCenterX = rightCardX + cardW / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = `800 20px ${fontMono}`;
  ctx.fillText('DIGITAL QR VERIFICATION', backCenterX, cardY + 76);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = `600 19px ${fontBengali}`;
  ctx.fillText('অনলাইন সত্যতা ও বৈধতা যাচাইকরণ', backCenterX, cardY + 110);

  // QR Box
  const qrBoxSize = 310;
  const qrBoxX = backCenterX - qrBoxSize / 2;
  const qrBoxY = cardY + 168;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  drawRoundedRectPath(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 20);
  ctx.fill();
  ctx.stroke();

  if (qrImg) {
    ctx.drawImage(qrImg, qrBoxX + 18, qrBoxY + 18, qrBoxSize - 36, qrBoxSize - 36);
  }

  // Center Logo inside QR
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(backCenterX, qrBoxY + qrBoxSize / 2, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#c8102e';
    ctx.stroke();
    ctx.clip();
    ctx.drawImage(logoImg, backCenterX - 22, qrBoxY + qrBoxSize / 2 - 22, 44, 44);
    ctx.restore();
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = `700 20px ${fontBengali}`;
  ctx.fillText('স্মার্টফোন ক্যামেরা দিয়ে স্ক্যান করে যাচাই করুন', backCenterX, qrBoxY + qrBoxSize + 38);

  ctx.fillStyle = '#64748b';
  ctx.font = `600 15px ${fontMono}`;
  ctx.fillText(verifyUrl, backCenterX, qrBoxY + qrBoxSize + 68, cardW - 60);

  // Secretariat Contact Box
  const contactBoxY = qrBoxY + qrBoxSize + 94;
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, rightCardX + 34, contactBoxY, cardW - 68, 200, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 20px ${fontBengali}`;
  ctx.fillText('কেন্দ্রীয় কার্যালয় ও ২৪/৭ জরুরি হটলাইন', backCenterX, contactBoxY + 38);

  ctx.fillStyle = '#334155';
  ctx.font = `600 18px ${fontBengali}`;
  ctx.fillText('১৪ কোর্ট হাউজ স্ট্রীট, জজ কোর্ট, ঢাকা-১১০০', backCenterX, contactBoxY + 74);

  ctx.fillStyle = '#c8102e';
  ctx.font = `800 19px ${fontMono}`;
  ctx.fillText('+৮৮০ ১৬৭৬-৬৭৭৩৮৯, +৮৮০ ১৯১২-৫৪৯৬৮৩', backCenterX, contactBoxY + 112);

  ctx.fillStyle = '#475569';
  ctx.font = `600 17px ${fontMono}`;
  ctx.fillText('Web: https://blhrsf.bd  •  info@blhrsf.bd', backCenterX, contactBoxY + 150);

  ctx.fillStyle = '#047857';
  ctx.font = `700 17px ${fontBengali}`;
  ctx.fillText('গভঃ রেজিস্ট্রেশন নং: এস-১২৮৮৪', backCenterX, contactBoxY + 182);

  // Lost/Return Notice
  ctx.fillStyle = '#64748b';
  ctx.font = `600 17px ${fontBengali}`;
  drawWrappedCenteredText(
    ctx,
    'এই পরিচয়পত্রটি BLHRSF-এর প্রাতিষ্ঠানিক সম্পত্তি। কোথাও পাওয়া গেলে অনুগ্রহ করে নিকটস্থ কার্যালয় অথবা উপরোক্ত হটলাইনে যোগাযোগ করুন।',
    backCenterX,
    contactBoxY + 236,
    cardW - 70,
    24,
    2
  );

  // Bottom Crimson Strip
  ctx.fillStyle = '#c8102e';
  ctx.fillRect(rightCardX, cardY + cardH - 54, cardW, 54);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 18px ${fontBengali}`;
  ctx.fillText('ন্যায়বিচার  •  মানবাধিকার  •  বিশ্ব শান্তি', backCenterX, cardY + cardH - 20);

  ctx.restore();

  // Crisp outer border for Back card
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  drawRoundedRectPath(ctx, rightCardX, cardY, cardW, cardH, 22);
  ctx.stroke();

  // 3. A4 Sheet Bottom Verification Specs & Footer
  const specBoxY = cardY + cardH + 95;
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
