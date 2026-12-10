/**
 * CrazyGames HTML5 SDK v3 Integration Bridge
 * Handles async SDK initialization, loadingStart/loadingStop,
 * balanced gameplayStart/gameplayStop, happytime, midgame/rewarded ads,
 * and platform settings.muteAudio synchronization.
 */
export class CrazyGamesBridge {
  constructor() {
    this.isInitialized = false;
    this.isShowingAd = false;
    this.isGameplayActive = false;
    this.platformMuted = false;
    this._initPromise = null;
    this._settingsListener = null;
  }

  get sdk() {
    if (typeof window === 'undefined') return null;
    return window.CrazyGames && window.CrazyGames.SDK ? window.CrazyGames.SDK : null;
  }

  get environment() {
    const sdk = this.sdk;
    return sdk && sdk.environment ? sdk.environment : 'disabled';
  }

  get isAvailable() {
    const env = this.environment;
    return Boolean(this.sdk) && env !== 'disabled';
  }

  /**
   * Initialize CrazyGames SDK v3 and register platform muteAudio listener.
   */
  async init({ onMuteChange } = {}) {
    if (this._initPromise) return this._initPromise;

    this._initPromise = (async () => {
      const sdk = this.sdk;
      if (!sdk || !this.isAvailable) {
        return false;
      }

      try {
        await sdk.init();
        this.isInitialized = true;

        try {
          sdk.game?.loadingStart?.();
        } catch (err) {}

        const initialMuted = Boolean(sdk.game?.settings?.muteAudio);
        this.platformMuted = initialMuted;
        if (typeof onMuteChange === 'function') {
          onMuteChange(initialMuted);
        }

        if (typeof sdk.game?.addSettingsChangeListener === 'function') {
          this._settingsListener = (newSettings) => {
            if (!newSettings || typeof newSettings.muteAudio !== 'boolean') return;
            this.platformMuted = newSettings.muteAudio;
            if (typeof onMuteChange === 'function') {
              onMuteChange(this.platformMuted);
            }
          };
          sdk.game.addSettingsChangeListener(this._settingsListener);
        }

        try {
          sdk.game?.loadingStop?.();
        } catch (err) {}

        if (this.isGameplayActive) {
          try {
            sdk.game?.gameplayStart?.();
          } catch (err) {}
        }

        return true;
      } catch (err) {
        // Gracefully continue offline or when SDK environment is disabled
        return false;
      }
    })();

    return this._initPromise;
  }

  async ensureInitialized() {
    if (this.isInitialized) return true;
    if (this._initPromise) {
      return this._initPromise;
    }
    return false;
  }

  gameplayStart() {
    if (this.isGameplayActive) return;
    this.isGameplayActive = true;
    if (!this.isInitialized || !this.isAvailable) return;
    try {
      this.sdk?.game?.gameplayStart?.();
    } catch (err) {}
  }

  gameplayStop() {
    if (!this.isGameplayActive) return;
    this.isGameplayActive = false;
    if (!this.isInitialized || !this.isAvailable) return;
    try {
      this.sdk?.game?.gameplayStop?.();
    } catch (err) {}
  }

  happytime() {
    if (!this.isInitialized || !this.isAvailable) return;
    try {
      this.sdk?.game?.happytime?.();
    } catch (err) {}
  }

  /**
   * Requests a CrazyGames v3 ad ("midgame" | "rewarded") using required callback API.
   * Always settles once via adFinished or adError so audio & gameplay never lock up.
   */
  async requestAd(type = 'midgame', { onBeforeAd, onAfterAd, onError } = {}) {
    if (this.isShowingAd) {
      return { success: false, skipped: true };
    }

    await this.ensureInitialized();

    const sdk = this.sdk;
    if (!this.isInitialized || !this.isAvailable || !sdk?.ad || typeof sdk.ad.requestAd !== 'function') {
      if (typeof onAfterAd === 'function') onAfterAd({ success: false, skipped: true });
      return { success: false, skipped: true };
    }

    this.isShowingAd = true;
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      this.isShowingAd = false;
      if (typeof onAfterAd === 'function') {
        try {
          onAfterAd(result);
        } catch (err) {}
      }
    };

    return new Promise((resolve) => {
      try {
        sdk.ad.requestAd(type, {
          adStarted: () => {
            if (typeof onBeforeAd === 'function') {
              try {
                onBeforeAd();
              } catch (err) {}
            }
          },
          adFinished: () => {
            const result = { success: true };
            finish(result);
            resolve(result);
          },
          adError: (error, errorData) => {
            const result = { success: false, error, errorData };
            if (typeof onError === 'function') {
              try {
                onError(error, errorData);
              } catch (err) {}
            }
            finish(result);
            resolve(result);
          }
        });
      } catch (err) {
        const result = { success: false, error: err };
        finish(result);
        resolve(result);
      }
    });
  }

  requestMidgameAd(handlers = {}) {
    return this.requestAd('midgame', handlers);
  }

  requestRewardedAd(handlers = {}) {
    return this.requestAd('rewarded', handlers);
  }
}
