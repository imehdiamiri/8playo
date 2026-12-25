import { useEffect, useSyncExternalStore } from 'react';

type Bank = typeof import('./translationBank').default;
let bank: Bank | undefined;
let failed = false;
let loading = false;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
const notify = () => listeners.forEach(listener => listener());

// Fetch once as the deck opens. All stacked faces switch together, even if
// the user browsed elsewhere during the request. No prompt text leaves the app.
function load() {
  if (bank || loading) return;
  loading = true;
  failed = false;
  notify();
  import('./translationBank').then(module => { bank = module.default; })
    .catch(() => { failed = true; })
    .finally(() => { loading = false; notify(); });
}

const snapshot = () => bank ?? (failed ? 'failed' : 'loading');
export function useTranslationBank() {
  const state = useSyncExternalStore(subscribe, snapshot, () => 'loading' as const);
  useEffect(() => { if (!failed) load(); }, []);
  return { bank: typeof state === 'string' ? undefined : state, failed: state === 'failed', retry: load };
}
