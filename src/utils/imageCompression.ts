export interface CompressedImageResult {
  dataUrl: string;
  originalBytes: number;
  compressedBytes: number; // Approximate raw image bytes
  dataUrlBytes: number; // Exact UTF-8 / ASCII length stored in Firestore
  width: number;
  height: number;
}

const DEFAULT_MAX_STORED_BYTES = 100 * 1024; // 100 KB strict ceiling

function estimateBase64BinaryBytes(dataUrl: string): number {
  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIndex + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('ছবিটি পড়া সম্ভব হয়নি। অনুগ্রহ করে সঠিক JPG, PNG বা WEBP ছবি নির্বাচন করুন।'));
    };
    img.src = objectUrl;
  });
}

/**
 * Compresses any uploaded image (regardless of original resolution/file size)
 * down to <= 100 KB (both binary and base64 Data URL length) for safe Firestore storage.
 */
export async function compressProfileImageTo100KB(
  file: File,
  maxStoredBytes: number = DEFAULT_MAX_STORED_BYTES
): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('অনুগ্রহ করে শুধুমাত্র ছবির ফাইল (JPG, PNG, WEBP) আপলোড করুন।');
  }

  const img = await loadImageFromFile(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  if (!srcWidth || !srcHeight) {
    throw new Error('ছবিটির আকার সঠিক নয়। অন্য একটি ছবি চেষ্টা করুন।');
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('ব্রাউজারে ইমেজ প্রসেসিং সাপোর্ট করছে না।');
  }

  const maxDimensions = [600, 480, 380, 300, 240, 180, 140];
  const qualities = [0.86, 0.76, 0.66, 0.56, 0.46, 0.36, 0.28];

  let bestDataUrl = '';
  let bestWidth = srcWidth;
  let bestHeight = srcHeight;

  for (const maxDim of maxDimensions) {
    const scale = Math.min(1, maxDim / Math.max(srcWidth, srcHeight));
    const targetWidth = Math.max(1, Math.round(srcWidth * scale));
    const targetHeight = Math.max(1, Math.round(srcHeight * scale));

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    // White background prevents transparent PNGs from turning black in JPEG
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    for (const q of qualities) {
      const candidate = canvas.toDataURL('image/jpeg', q);
      bestDataUrl = candidate;
      bestWidth = targetWidth;
      bestHeight = targetHeight;

      if (candidate.length <= maxStoredBytes) {
        return {
          dataUrl: candidate,
          originalBytes: file.size,
          compressedBytes: estimateBase64BinaryBytes(candidate),
          dataUrlBytes: candidate.length,
          width: targetWidth,
          height: targetHeight,
        };
      }
    }
  }

  if (bestDataUrl && bestDataUrl.length <= maxStoredBytes) {
    return {
      dataUrl: bestDataUrl,
      originalBytes: file.size,
      compressedBytes: estimateBase64BinaryBytes(bestDataUrl),
      dataUrlBytes: bestDataUrl.length,
      width: bestWidth,
      height: bestHeight,
    };
  }

  throw new Error('ছবিটি ১০০ কেবি-র নিচে কম্প্রেস করা যায়নি। অনুগ্রহ করে অন্য একটি স্পষ্ট ছবি ব্যবহার করুন।');
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
