/**
 * 2.5D Isometric/Oblique Camera System
 * Handles coordinate projection, smooth player tracking, and wide pitch registration.
 */
import { PITCH, PHYSICS } from './constants.js';

export class Camera {
  constructor(canvas) {
    this.canvas = canvas;
    this.viewportWidth = 1200;
    this.viewportHeight = 700;

    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;

    this.zoom = 0.88;
    this.targetZoom = 0.88;
    this.userZoomMultiplier = 1.0; // Can be adjusted with +/- or mouse wheel

    this.mode = 'FOLLOW'; // 'FOLLOW' (tracks player widely) or 'OVERVIEW' (full pitch)
    this.smoothing = 0.16; // Fluid, responsive tracking

    // Subtle transient screen shake (screen space px)
    this.shakeIntensity = 0;
    this.shakeTimer = 0;
    this.shakeDuration = 0.2;
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
  }

  triggerShake(intensity = 5, duration = 0.2) {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;
    if (intensity >= this.shakeIntensity || this.shakeTimer <= 0) {
      this.shakeIntensity = Math.min(11, intensity);
      this.shakeDuration = Math.max(0.08, duration);
      this.shakeTimer = this.shakeDuration;
    }
  }

  updateShake(dt) {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const decay = this.shakeTimer / this.shakeDuration;
      const mag = this.shakeIntensity * decay;
      this.shakeOffsetX = (Math.random() * 2 - 1) * mag;
      this.shakeOffsetY = (Math.random() * 2 - 1) * mag;
    } else {
      this.shakeIntensity = 0;
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
    }
  }

  setViewportSize(w, h) {
    this.viewportWidth = w;
    this.viewportHeight = h;
  }

  setMode(mode) {
    this.mode = mode;
  }

  toggleMode() {
    this.mode = this.mode === 'FOLLOW' ? 'OVERVIEW' : 'FOLLOW';
    return this.mode;
  }

  adjustZoom(delta) {
    this.userZoomMultiplier = Math.max(0.7, Math.min(1.4, this.userZoomMultiplier + delta));
  }

  update(controlledPlayer, ball, dt, secondPlayer = null) {
    const vw = this.viewportWidth;
    const vh = this.viewportHeight;

    // Calculate base fit scales (OVERVIEW frames the entire 360° stadium bowl + corner floodlights)
    const pitchTotalW = PITCH.WIDTH + 560;
    const pitchTotalProjH = 1015;

    const fitScaleW = vw / pitchTotalW;
    const fitScaleH = vh / pitchTotalProjH;
    const fullFitScale = Math.min(fitScaleW, fitScaleH);

    const minOverviewZoom = vh < 520 ? 0.34 : 0.52;
    const minFollowZoom = vh < 520 ? 0.42 : 0.65;

    const stadiumSpanH = (PITCH.HEIGHT + 290) * PHYSICS.TILT_Y;
    const stadiumFitH = vh / stadiumSpanH;

    if (this.mode === 'OVERVIEW') {
      // OVERVIEW: Centers vertically on the 2.5D stadium silhouette (accounting for tall North upper tier vs South stand)
      this.targetX = 0;
      this.targetY = -148;
      this.targetZoom = Math.max(minOverviewZoom, fullFitScale * 0.98);
    } else if (controlledPlayer && secondPlayer) {
      // LOCAL 2P FOLLOW MODE: Keep both human players, ball, and surrounding stands in view
      const bX = ball ? ball.x : (controlledPlayer.x + secondPlayer.x) * 0.5;
      const bY = ball ? ball.y : (controlledPlayer.y + secondPlayer.y) * 0.5;
      const minX = Math.min(controlledPlayer.x, secondPlayer.x, bX);
      const maxX = Math.max(controlledPlayer.x, secondPlayer.x, bX);
      const minY = Math.min(controlledPlayer.y, secondPlayer.y, bY);
      const maxY = Math.max(controlledPlayer.y, secondPlayer.y, bY);

      this.targetX = (minX + maxX) * 0.32 + bX * 0.36;
      this.targetY = (minY + maxY) * 0.32 + bY * 0.36;

      const spanW = Math.max(420, (maxX - minX) + 340);
      const spanH = Math.max(320, (maxY - minY + 280) * PHYSICS.TILT_Y);
      const fit2P = Math.min(vw / spanW, vh / spanH) * this.userZoomMultiplier;
      const maxFollowZoom = vh < 520 ? 0.62 : 0.88;
      const followScaleH = vh < 520 ? stadiumFitH * 1.12 : stadiumFitH * 0.99;
      const baseWide = Math.min(maxFollowZoom, Math.max(minFollowZoom, followScaleH)) * this.userZoomMultiplier;
      this.targetZoom = Math.max(Math.max(minOverviewZoom, fullFitScale * 0.96), Math.min(baseWide, fit2P));
    } else {
      // FOLLOW MODE: Dynamic broadcast arcade camera framing pitch, stands, and crowd
      if (controlledPlayer) {
        if (ball) {
          // Primarily follow controlled player (75%) with slight lead toward ball (25%)
          this.targetX = controlledPlayer.x * 0.75 + ball.x * 0.25;
          this.targetY = controlledPlayer.y * 0.75 + ball.y * 0.25;
        } else {
          this.targetX = controlledPlayer.x;
          this.targetY = controlledPlayer.y;
        }

        // Add small velocity lead in the direction player is moving
        this.targetX += (controlledPlayer.vx || 0) * 0.18;
        this.targetY += (controlledPlayer.vy || 0) * 0.18;
      } else if (ball) {
        this.targetX = ball.x;
        this.targetY = ball.y;
      }

      // Close enough for dynamic arcade tracking while framing North & South stadium stands
      const maxFollowZoom = vh < 520 ? 0.62 : 0.88;
      const followScaleH = vh < 520 ? stadiumFitH * 1.12 : stadiumFitH * 0.99;
      const wideZoom = Math.min(maxFollowZoom, Math.max(minFollowZoom, followScaleH)) * this.userZoomMultiplier;
      this.targetZoom = wideZoom;
    }

    if (this.mode !== 'OVERVIEW') {
      // Smart dynamic camera boundary clamping:
      // Allows panning smoothly up to North Grandstand tiers, West/East Goal Stands, and South Stand
      const visibleHalfW = (vw * 0.5) / this.targetZoom;
      const visibleHalfH = (vh * 0.5) / (this.targetZoom * PHYSICS.TILT_Y);

      const maxAllowedX = (PITCH.WIDTH * 0.5) + 250;
      const minAllowedY = -(PITCH.HEIGHT * 0.5 + 310);
      const maxAllowedY = (PITCH.HEIGHT * 0.5) + 150;

      if (maxAllowedX > visibleHalfW) {
        const clampX = maxAllowedX - visibleHalfW;
        this.targetX = Math.max(-clampX, Math.min(clampX, this.targetX));
      } else {
        this.targetX = 0;
      }

      const spanHalfY = (maxAllowedY - minAllowedY) * 0.5;
      if (spanHalfY > visibleHalfH) {
        const minCamY = minAllowedY + visibleHalfH;
        const maxCamY = maxAllowedY - visibleHalfH;
        this.targetY = Math.max(minCamY, Math.min(maxCamY, this.targetY));
      } else {
        this.targetY = (minAllowedY + maxAllowedY) * 0.5;
      }
    }

    // Responsive camera interpolation
    const t = 1 - Math.pow(1 - this.smoothing, dt * 60);
    this.x += (this.targetX - this.x) * t;
    this.y += (this.targetY - this.y) * t;
    this.zoom += (this.targetZoom - this.zoom) * t;
    this.updateShake(dt);
  }

  /**
   * Projects World (wx, wy, wz) to Screen (sx, sy) in CSS logical pixels
   */
  worldToScreen(wx, wy, wz = 0) {
    const cx = this.viewportWidth / 2 + this.shakeOffsetX;
    const cy = this.viewportHeight / 2 + this.shakeOffsetY;

    const sx = cx + (wx - this.x) * this.zoom;
    const sy = cy + ((wy - this.y) * PHYSICS.TILT_Y - wz) * this.zoom;

    return { x: sx, y: sy };
  }

  /**
   * Projects Screen (sx, sy) in CSS logical pixels back to World Ground (wx, wy)
   */
  screenToWorld(sx, sy) {
    const cx = this.viewportWidth / 2;
    const cy = this.viewportHeight / 2;

    const wx = this.x + (sx - cx) / this.zoom;
    const wy = this.y + (sy - cy) / (this.zoom * PHYSICS.TILT_Y);

    return { x: wx, y: wy };
  }
}
