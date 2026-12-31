export type AdsState = { ready: boolean; privacyRequired: boolean; revision: number };
type AdsFailure = 'consent-update' | 'consent-info' | 'privacy-form' | 'sdk-initialize';
export interface ConsentAdapter {
  gather(): Promise<unknown>;
  info(): Promise<{ canRequestAds: boolean; privacyOptionsRequirementStatus: string }>;
  privacy(): Promise<unknown>;
  initialize(): Promise<unknown>;
  onFailure?(stage: AdsFailure): void;
}

/** In-memory only: the CMP, never our storage, owns consent decisions. */
export class AdsController {
  private state: AdsState = { ready: false, privacyRequired: false, revision: 0 };
  private listeners = new Set<() => void>();
  private pending: Promise<void> | null = null;
  private initialization: Promise<unknown> | null = null;
  private generation = 0;
  private privacyPending: Promise<void> | null = null;
  constructor(private adapter: ConsentAdapter) {}
  snapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private publish(ready: boolean, privacyRequired: boolean) {
    this.state = { ready, privacyRequired, revision: this.state.revision + 1 };
    this.listeners.forEach(listener => listener());
  }
  private async refresh(generation: number) {
    let info;
    try {
      info = await this.adapter.info();
    } catch (error) {
      this.adapter.onFailure?.('consent-info');
      throw error;
    }
    if (generation !== this.generation) return;
    if (info.canRequestAds && !this.initialization) {
      this.publish(false, info.privacyOptionsRequirementStatus === 'REQUIRED');
      // A privacy refresh can arrive during startup. Both must await the same SDK.
      this.initialization = this.adapter.initialize().catch(error => {
        this.initialization = null;
        this.adapter.onFailure?.('sdk-initialize');
        throw error;
      });
    }
    if (info.canRequestAds) await this.initialization;
    if (generation === this.generation) {
      this.publish(info.canRequestAds, info.privacyOptionsRequirementStatus === 'REQUIRED');
    }
  }
  start = (): Promise<void> => {
    // Only the privacy button should handle a failed form, never a new placement.
    if (this.privacyPending) return this.privacyPending.catch(() => {});
    if (this.pending) return this.pending;
    if (this.state.ready) return Promise.resolve();
    const generation = ++this.generation;
    this.pending = (async () => {
      // On a network error UMP may still have a valid previous-session decision.
      try { await this.adapter.gather(); } catch { this.adapter.onFailure?.('consent-update'); }
      try { await this.refresh(generation); } catch {
        if (generation === this.generation) this.publish(false, this.state.privacyRequired);
      }
    })().finally(() => { this.pending = null; });
    return this.pending;
  };
  privacy = (): Promise<void> => {
    if (this.privacyPending) return this.privacyPending;
    // Remove existing banners before displaying the form, including on revocation.
    const generation = ++this.generation;
    this.publish(false, this.state.privacyRequired);
    this.privacyPending = (async () => {
      try { await this.adapter.privacy(); } catch (error) {
        this.adapter.onFailure?.('privacy-form');
        throw error;
      } finally { await this.refresh(generation); }
    })().finally(() => { this.privacyPending = null; });
    return this.privacyPending;
  };
}
