/**
 * GamePix HTML5 SDK v3 Integration Bridge
 * Handles lifecycle, ads (interstitial / reward), GamePix.on.pause/resume/soundOn/soundOff,
 * score/level reporting, and celebratory moments.
 */
export class GamePixBridge {
  constructor() {
    this.isReady = false;
    this.isShowingAd = false;
    this.loadedPromise = null;
    this._unsubscribers = [];
  }

  get sdk() {
    if (typeof window === 'undefined') return null;
    return window.GamePix || null;
  }

  /**
   * Initialize GamePix SDK and signal game loaded.
   * Registers GamePix.on.* handlers (primary in v3) plus events.on fallbacks.
   */
  init({ onPause, onResume, onSoundOff, onSoundOn } = {}) {
    const gpx = this.sdk;
    if (!gpx) return Promise.resolve(false);

    const handlePause = () => {
      if (typeof onPause === 'function') onPause();
    };
    const handleResume = () => {
      if (typeof onResume === 'function') onResume();
    };
    const handleSoundOff = () => {
      if (typeof onSoundOff === 'function') onSoundOff();
    };
    const handleSoundOn = () => {
      if (typeof onSoundOn === 'function') onSoundOn();
    };

    // Primary GamePix v3 hooks invoked by interstitialAd(), rewardAd(), gameStop(), and portal controls
    try {
      if (gpx.on && typeof gpx.on === 'object') {
        gpx.on.pause = handlePause;
        gpx.on.resume = handleResume;
        gpx.on.soundOff = handleSoundOff;
        gpx.on.soundOn = handleSoundOn;
      }
    } catch (err) {}

    // Secondary event listener bindings
    const CONST = gpx.CONST || gpx.Events || {};
    const bindEvent = (eventName, handler) => {
      if (!eventName || typeof handler !== 'function') return;
      try {
        if (gpx.events && typeof gpx.events.on === 'function') {
          const unsub = gpx.events.on(eventName, handler);
          if (typeof unsub === 'function') this._unsubscribers.push(unsub);
        } else if (typeof gpx.addEventListener === 'function') {
          const unsub = gpx.addEventListener(eventName, handler);
          if (typeof unsub === 'function') this._unsubscribers.push(unsub);
        }
      } catch (err) {}
    };

    bindEvent(CONST.PAUSE || 'PAUSE', handlePause);
    bindEvent(CONST.RESUME || 'RESUME', handleResume);
    bindEvent(CONST.SOUND_OFF || 'SOUNDOFF', handleSoundOff);
    bindEvent(CONST.SOUND_ON || 'SOUNDON', handleSoundOn);

    try {
      if (typeof gpx.loaded === 'function') {
        this.loadedPromise = Promise.resolve(gpx.loaded())
          .then(() => {
            this.isReady = true;
            return true;
          })
          .catch(() => false);
      } else if (gpx.game && typeof gpx.game.gameLoaded === 'function') {
        gpx.game.gameLoaded();
        this.isReady = true;
        this.loadedPromise = Promise.resolve(true);
      }
    } catch (err) {
      // Gracefully continue if SDK initialization fails offline
    }

    return this.loadedPromise || Promise.resolve(true);
  }

  gameStart() {
    const gpx = this.sdk;
    if (!gpx) return;
    try {
      if (gpx.lifecycle && typeof gpx.lifecycle.gameStart === 'function') {
        gpx.lifecycle.gameStart();
      } else if (typeof gpx.start === 'function') {
        gpx.start();
      }
    } catch (err) {}
  }

  gameStop() {
    const gpx = this.sdk;
    if (!gpx) return;
    try {
      if (typeof gpx.gameStop === 'function') {
        gpx.gameStop();
      }
    } catch (err) {}
  }

  updateScore(score) {
    const gpx = this.sdk;
    if (!gpx) return;
    const numericScore = Math.max(0, Math.floor(Number(score) || 0));
    try {
      if (typeof gpx.updateScore === 'function') {
        gpx.updateScore(numericScore);
      }
    } catch (err) {}
  }

  updateLevel(level) {
    const gpx = this.sdk;
    if (!gpx) return;
    const numericLevel = Math.max(1, Math.floor(Number(level) || 1));
    try {
      if (typeof gpx.updateLevel === 'function') {
        gpx.updateLevel(numericLevel);
      }
    } catch (err) {}
  }

  happyMoment() {
    const gpx = this.sdk;
    if (!gpx) return;
    try {
      if (typeof gpx.happyMoment === 'function') {
        gpx.happyMoment();
      }
    } catch (err) {}
  }

  sadMoment() {
    const gpx = this.sdk;
    if (!gpx) return;
    try {
      if (typeof gpx.sadMoment === 'function') {
        gpx.sadMoment();
      }
    } catch (err) {}
  }

  /**
   * Triggers a GamePix interstitial ad break.
   * Always waits for the SDK ad promise to settle before invoking onAfterAd
   * so audio & gameplay stay paused for the entire duration of the ad.
   */
  async requestInterstitialAd({ onBeforeAd, onAfterAd } = {}) {
    if (this.isShowingAd) return { success: false, skipped: true };
    const gpx = this.sdk;

    if (!gpx || typeof gpx.interstitialAd !== 'function') {
      if (typeof onAfterAd === 'function') onAfterAd({ success: false });
      return { success: false };
    }

    this.isShowingAd = true;
    if (typeof onBeforeAd === 'function') {
      try {
        onBeforeAd();
      } catch (err) {}
    }

    try {
      if (!this.isReady && this.loadedPromise) {
        await Promise.race([
          this.loadedPromise,
          new Promise((resolve) => setTimeout(resolve, 1000))
        ]);
      }

      const res = await Promise.resolve(gpx.interstitialAd());
      return res || { success: false };
    } catch (err) {
      return { success: false, error: err };
    } finally {
      this.isShowingAd = false;
      if (typeof onAfterAd === 'function') {
        try {
          onAfterAd();
        } catch (err) {}
      }
    }
  }

  async requestRewardAd({ onBeforeAd, onAfterAd } = {}) {
    if (this.isShowingAd) return { success: false, skipped: true };
    const gpx = this.sdk;

    if (!gpx || typeof gpx.rewardAd !== 'function') {
      if (typeof onAfterAd === 'function') onAfterAd({ success: false });
      return { success: false };
    }

    this.isShowingAd = true;
    if (typeof onBeforeAd === 'function') {
      try {
        onBeforeAd();
      } catch (err) {}
    }

    try {
      if (!this.isReady && this.loadedPromise) {
        await Promise.race([
          this.loadedPromise,
          new Promise((resolve) => setTimeout(resolve, 1000))
        ]);
      }

      const res = await Promise.resolve(gpx.rewardAd());
      return res || { success: false };
    } catch (err) {
      return { success: false, error: err };
    } finally {
      this.isShowingAd = false;
      if (typeof onAfterAd === 'function') {
        try {
          onAfterAd();
        } catch (err) {}
      }
    }
  }
}
