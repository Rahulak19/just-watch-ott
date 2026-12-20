/** Small, dependency-free helpers shared by server and client components. */

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/** 135 → "2h 15m", 48 → "48m" */
export function formatRuntime(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/** 7.934 → "7.9"; unrated → "NR" */
export function formatRating(rating: number | null | undefined): string {
  if (!rating || rating <= 0) return 'NR';
  return rating.toFixed(1);
}

/** 12345 → "12K", 1200000 → "1.2M" */
export function formatCompact(value: number | null | undefined): string {
  if (!value || value <= 0) return '0';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(value);
}

/** "2026-12-15" → "2026" */
export function getYear(date: string | null | undefined): string | null {
  if (!date) return null;
  const match = /^(\d{4})/.exec(date);
  return match ? match[1] : null;
}

/** "2026-12-15" → "December 15, 2026" */
export function formatDate(date: string | null | undefined): string | null {
  if (!date) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export function truncate(text: string | null | undefined, max: number): string {
  if (!text) return '';
  const clean = text.trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

/** "Dune: Part Two" → "dune-part-two" (used for readable alt text / anchors only). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Only allow same-origin, relative redirect targets ("/watch/123").
 * Rejects absolute URLs, protocol-relative URLs, backslashes, control characters
 * and anything that would bounce back to the login page.
 */
export function sanitizeRedirect(raw: string | null | undefined, fallback = '/'): string {
  if (!raw) return fallback;

  // Next.js already URL-decodes searchParams, so only decode values that do not
  // start with "/" (e.g. a fully encoded "%2Fwatch%2F123" passed by hand).
  let value = raw.trim();
  if (!value.startsWith('/')) {
    try {
      value = decodeURIComponent(value).trim();
    } catch {
      return fallback;
    }
  }

  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  // Control characters and backslashes can be normalised into an authority by some browsers.
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return fallback;
  if (value === '/login' || value.startsWith('/login?') || value.startsWith('/login#')) return fallback;

  try {
    const base = 'https://just-watch.invalid';
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

/** Build a /login URL that remembers where the visitor wanted to go. */
export function loginHref(redirectTo?: string | null): string {
  const target = sanitizeRedirect(redirectTo, '/');
  if (target === '/') return '/login';
  return `/login?redirect=${encodeURIComponent(target)}`;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
