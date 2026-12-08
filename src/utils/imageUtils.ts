/**
 * ============================================================================
 * 이미지 압축 · 무결성 검증 · 안전 폴백 유틸리티
 * - Firestore 1 MiB 문서 한도 내에서 Base64 Data URL이 문자열 자르기(.slice)로
 *   손상되지 않도록 캔버스 기반 적응형 리사이즈·재압축을 수행합니다.
 * - 기존에 잘려 손상된 Data URL이 로드될 경우 즉시 감지해 기본 에셋으로 복구합니다.
 * ============================================================================
 */

export const DEFAULT_LOGO_URL = '/assets/aistudio/Weixin_Image_20250420102028_70ff0ee8.png';
export const DEFAULT_HERO_IMAGE_URL = '/src/assets/images/hero_magazine_spread_1796434711418.jpg';

export const MAX_LOGO_DATA_CHARS = 180_000;
export const MAX_IMAGE_DATA_CHARS = 350_000;

export function isPosterArtworkUrl(url?: string | null): boolean {
  return typeof url === 'string' && url.startsWith('editorial-poster-');
}

/**
 * Base64 Data URL의 끝부분 바이트를 디코딩해 JPEG(FF D9) / PNG(IEND) 종료 마커
 * 누락 또는 문자열 잘림 여부를 검사합니다.
 */
export function isCorruptedDataImageUrl(url?: string | null): boolean {
  if (typeof url !== 'string' || !url.startsWith('data:image/')) {
    return false;
  }

  // 이전 clampStr(350000 / 500000) 로 정확히 잘린 경우 즉시 감지
  if (url.length === 350000 || url.length === 500000) {
    return true;
  }

  const commaIdx = url.indexOf(',');
  if (commaIdx === -1) return true;

  const header = url.slice(0, commaIdx).toLowerCase();
  const payload = url.slice(commaIdx + 1);
  if (!payload) return true;

  if (header.includes('image/svg+xml')) {
    return payload.length < 12;
  }

  if (!header.includes(';base64')) {
    return false;
  }

  const cleanB64 = payload.replace(/\s+/g, '');
  if (cleanB64.length < 24 || cleanB64.length % 4 === 1) {
    return true;
  }

  // 마지막 64자(48바이트 상당)만 디코딩해 종료 시그니처 검증
  const tailSliceLen = Math.min(cleanB64.length, 64);
  const alignedStart = Math.max(0, cleanB64.length - tailSliceLen);
  const mod = alignedStart % 4;
  const start = alignedStart + (mod === 0 ? 0 : 4 - mod);
  const tailB64 = cleanB64.slice(start);
  if (!tailB64 || tailB64.length % 4 !== 0) {
    return true;
  }

  try {
    const bin = atob(tailB64);
    if (header.includes('image/png')) {
      // PNG 파일은 끝부분에 IEND 청크가 반드시 존재해야 함
      return !bin.includes('IEND');
    }
    if (header.includes('image/jpeg') || header.includes('image/jpg')) {
      // JPEG 파일은 끝부분에 EOI 마커(0xFF 0xD9)가 존재해야 함
      let foundEoi = false;
      for (let i = 0; i < bin.length - 1; i++) {
        if (bin.charCodeAt(i) === 0xff && bin.charCodeAt(i + 1) === 0xd9) {
          foundEoi = true;
          break;
        }
      }
      return !foundEoi;
    }
    return false;
  } catch {
    return true;
  }
}

/**
 * 로드된 이미지 URL이 손상된 Data URL이면 안전한 폴백 URL을 반환합니다.
 */
export function sanitizeLoadedImageUrl(
  url: string | undefined | null,
  fallbackUrl = ''
): string {
  if (!url || typeof url !== 'string') return fallbackUrl;
  const trimmed = url.trim();
  if (!trimmed) return fallbackUrl;
  if (isCorruptedDataImageUrl(trimmed)) {
    return fallbackUrl;
  }
  return trimmed;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지를 불러올 수 없습니다.'));
    img.src = src;
  });
}

/**
 * 임의의 이미지 Data URL을 목표 문자 길이(maxChars) 이하가 되도록
 * 잘림 없이 <canvas>로 단계별 리사이즈·재압축합니다.
 */
export async function compressDataUrlToLimit(
  rawDataUrl: string,
  options: { maxChars: number; preserveAlpha?: boolean }
): Promise<string> {
  const { maxChars, preserveAlpha = false } = options;

  if (!rawDataUrl.startsWith('data:image/')) {
    return rawDataUrl;
  }

  if (isCorruptedDataImageUrl(rawDataUrl)) {
    throw new Error('손상된 이미지 파일입니다. 다른 이미지를 선택해 주세요.');
  }

  if (rawDataUrl.startsWith('data:image/svg+xml')) {
    if (rawDataUrl.length <= maxChars) return rawDataUrl;
    throw new Error('SVG 이미지 용량이 너무 큽니다. 더 작은 이미지를 선택해 주세요.');
  }

  if (rawDataUrl.length <= maxChars) {
    return rawDataUrl;
  }

  const img = await loadHtmlImage(rawDataUrl);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('이 브라우저에서는 이미지 자동 압축을 지원하지 않습니다.');
  }

  const encode = (
    maxDim: number,
    mime: 'image/png' | 'image/webp' | 'image/jpeg',
    quality?: number
  ): string => {
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      const ratio = Math.min(maxDim / width, maxDim / height);
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
    }
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    if (mime === 'image/jpeg') {
      // 투명 PNG가 JPEG로 폴백될 경우 어두운 배경 톤(#050505)과 자연스럽게 어우러지도록 채움
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(img, 0, 0, width, height);
    return mime === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL(mime, quality);
  };

  if (preserveAlpha) {
    const alphaSteps: Array<{ dim: number; mime: 'image/png' | 'image/webp' | 'image/jpeg'; q?: number }> = [
      { dim: 400, mime: 'image/png' },
      { dim: 300, mime: 'image/png' },
      { dim: 220, mime: 'image/png' },
      { dim: 360, mime: 'image/webp', q: 0.86 },
      { dim: 260, mime: 'image/webp', q: 0.78 },
      { dim: 200, mime: 'image/webp', q: 0.7 },
      { dim: 320, mime: 'image/jpeg', q: 0.82 },
      { dim: 240, mime: 'image/jpeg', q: 0.72 },
    ];
    for (const step of alphaSteps) {
      const candidate = encode(step.dim, step.mime, step.q);
      if (candidate.length <= maxChars) {
        return candidate;
      }
    }
  } else {
    const photoSteps: Array<{ dim: number; q: number }> = [
      { dim: 1200, q: 0.84 },
      { dim: 1080, q: 0.78 },
      { dim: 900, q: 0.72 },
      { dim: 720, q: 0.66 },
      { dim: 580, q: 0.6 },
      { dim: 460, q: 0.54 },
      { dim: 360, q: 0.48 },
    ];
    for (const step of photoSteps) {
      const candidate = encode(step.dim, 'image/jpeg', step.q);
      if (candidate.length <= maxChars) {
        return candidate;
      }
    }
  }

  throw new Error('이미지 용량이 너무 커서 서버 저장 한도 내로 압축할 수 없습니다.');
}

/**
 * 로컬 File 객체를 읽어 서버 저장 한도에 맞는 안전한 Data URL로 변환합니다.
 */
export function compressImageFile(
  file: File,
  options?: { preserveAlpha?: boolean }
): Promise<string> {
  const preserveAlpha = Boolean(options?.preserveAlpha);
  const maxChars = preserveAlpha ? MAX_LOGO_DATA_CHARS : MAX_IMAGE_DATA_CHARS;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('이미지 파일을 읽을 수 없습니다.'));
        return;
      }
      try {
        const result = await compressDataUrlToLimit(rawDataUrl, { maxChars, preserveAlpha });
        resolve(result);
      } catch (err) {
        reject(err instanceof Error ? err : new Error('이미지 처리 중 오류가 발생했습니다.'));
      }
    };
    reader.onerror = () => reject(new Error('이미지 파일을 읽는 중 오류가 발생했습니다.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Firestore 쓰기 직전에 이미지 URL이 Data URL이면 절대 문자열을 자르지 않고
 * 안전 한도 내로 재압축·검증합니다.
 */
export async function ensureValidImageForFirestore(
  url: string | undefined,
  maxChars: number,
  preserveAlpha = false
): Promise<string> {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('data:image/')) {
    return compressDataUrlToLimit(trimmed, { maxChars, preserveAlpha });
  }

  if (trimmed.length > maxChars) {
    throw new Error('이미지 경로 길이가 허용 한도를 초과했습니다.');
  }
  return trimmed;
}
