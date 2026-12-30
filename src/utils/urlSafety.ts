/**
 * Safe URL and image source validators to prevent javascript:, vbscript:,
 * data:text/html, and SVG script injection in user-supplied or imported fields.
 */

export function sanitizeHttpUrl(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function sanitizeImageSrc(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  // Allow safe local relative assets (no protocol-relative //evil.com)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  // Allow raster base64 data URIs only (explicitly block image/svg+xml)
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }

  return sanitizeHttpUrl(trimmed);
}

export function sanitizeTextField(raw: unknown, maxLength = 2000): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\0/g, '').trim().slice(0, maxLength);
}
