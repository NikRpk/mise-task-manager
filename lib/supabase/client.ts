// Browser-side Supabase client (uses the public anon key; respects RLS)
import { createBrowserClient } from '@supabase/ssr';

const BOLMSO_ROOT = 'bolmso.app';

export function getBolmsoCookieOptions(hostname?: string | null) {
  const effectiveHost =
    hostname ?? (typeof window !== 'undefined' ? window.location.hostname : '');
  const clean = effectiveHost.split(':')[0].toLowerCase();
  const isBolmso = clean === BOLMSO_ROOT || clean.endsWith(`.${BOLMSO_ROOT}`);

  return {
    ...(isBolmso ? { domain: `.${BOLMSO_ROOT}` } : {}),
    path: '/',
    sameSite: 'lax' as const,
    secure: isBolmso || process.env.NODE_ENV === 'production',
  };
}

const SUPABASE_AUTH_COOKIE_RE = /^sb-[a-z0-9-]+-auth-token(?:\.\d+)?$/i;

function getAuthBaseKey(name: string): string {
  return name.replace(/\.\d+$/, '');
}

export function clearBrowserHostOnlySupabaseCookies(onlyIfDuplicate = false): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const clean = window.location.hostname.split(':')[0].toLowerCase();
  if (clean !== BOLMSO_ROOT && !clean.endsWith(`.${BOLMSO_ROOT}`)) return false;

  const counts = new Map<string, number>();
  const baseVariants = new Map<string, { hasUnchunked: boolean; hasChunked: boolean }>();
  for (const part of document.cookie.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const rawName = part.slice(0, eqIdx).trim();
    if (!SUPABASE_AUTH_COOKIE_RE.test(rawName)) continue;
    counts.set(rawName, (counts.get(rawName) ?? 0) + 1);
    const base = getAuthBaseKey(rawName);
    const info = baseVariants.get(base) ?? { hasUnchunked: false, hasChunked: false };
    if (rawName === base) {
      info.hasUnchunked = true;
    } else {
      info.hasChunked = true;
    }
    baseVariants.set(base, info);
  }

  let cleared = false;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  for (const [name, count] of counts) {
    const base = getAuthBaseKey(name);
    const info = baseVariants.get(base);
    const hasConflict = count >= 2 || Boolean(info?.hasUnchunked && info?.hasChunked);
    if (onlyIfDuplicate && !hasConflict) continue;
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
    cleared = true;
  }
  return cleared;
}

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

export function createClient() {
  if (browserClient) return browserClient;

  clearBrowserHostOnlySupabaseCookies(true);
  browserClient = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: getBolmsoCookieOptions(),
    }
  );

  return browserClient;
}
