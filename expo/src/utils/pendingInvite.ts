// Preserve just the code while the app opens onboarding or an OAuth redirect.
// Never persist an arbitrary return URL or redeem on the user's behalf.
const KEY = '8playo.pending-invite';
const EXPIRY = 30 * 60 * 1000;
let pending: string | null = null;

export function inviteCode(value: unknown) {
  return typeof value === 'string' && /^[a-zA-Z0-9]{4,12}$/.test(value.trim())
    ? value.trim().toUpperCase() : '';
}

export function rememberInvite(value: unknown) {
  const code = inviteCode(value);
  pending = code ? JSON.stringify({ code, at: Date.now() }) : null;
  try {
    if (pending) globalThis.sessionStorage?.setItem(KEY, pending);
    else globalThis.sessionStorage?.removeItem(KEY);
  } catch { /* Session storage can be unavailable in private browsing. */ }
}

export function consumeInvite() {
  let raw = pending;
  pending = null;
  try {
    raw ??= globalThis.sessionStorage?.getItem(KEY);
    globalThis.sessionStorage?.removeItem(KEY);
  } catch { /* The in-memory copy still works without browser storage. */ }
  if (!raw) return '';
  try {
    const { code, at } = JSON.parse(raw);
    const age = Date.now() - at;
    return Number.isSafeInteger(at) && age >= 0 && age < EXPIRY ? inviteCode(code) : '';
  } catch { return ''; }
}
