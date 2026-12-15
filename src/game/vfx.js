/**
 * Lightweight 2.5D Match VFX & Particle Manager
 * Renders kick/pass shockwaves, sprint turf dust, bounce rings, tackle bursts,
 * woodwork clank sparks, goalkeeper save halos, and goal confetti.
 */
export class VfxManager {
  constructor() {
    this.particles = [];
    this.rings = [];
  }

  clear() {
    this.particles.length = 0;
    this.rings.length = 0;
  }

  emitRing(x, y, z = 0, options = {}) {
    this.rings.push({
      x,
      y,
      z,
      radius: options.startRadius ?? 6,
      maxRadius: options.maxRadius ?? 34,
      life: options.life ?? 0.28,
      maxLife: options.life ?? 0.28,
      color: options.color ?? '#FFFFFF',
      lineWidth: options.lineWidth ?? 2.4,
    });
  }

  emitBurst(x, y, z = 0, options = {}) {
    const count = options.count ?? 8;
    const speedMin = options.speedMin ?? 45;
    const speedMax = options.speedMax ?? 150;
    const vzMin = options.vzMin ?? 20;
    const vzMax = options.vzMax ?? 95;
    const colors = options.colors ?? ['#FFFFFF', '#E2E8F0'];
    const baseAngle = options.baseAngle ?? 0;
    const spread = options.spread ?? Math.PI * 2;
    const gravity = options.gravity ?? 260;

    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      const life = (options.lifeMin ?? 0.24) + Math.random() * ((options.lifeMax ?? 0.45) - (options.lifeMin ?? 0.24));
      this.particles.push({
        x,
        y,
        z,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        vz: vzMin + Math.random() * (vzMax - vzMin),
        gravity,
        drag: options.drag ?? 0.92,
        size: (options.sizeMin ?? 2.0) + Math.random() * ((options.sizeMax ?? 4.2) - (options.sizeMin ?? 2.0)),
        life,
        maxLife: life,
        color: colors[i % colors.length],
        shape: options.shape ?? 'circle',
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
      });
    }
  }

  emitKick(x, y, dirX, dirY, isPowerShot = false) {
    const baseAngle = Math.atan2(-dirY, -dirX);
    this.emitRing(x, y, 6, {
      startRadius: 5,
      maxRadius: isPowerShot ? 42 : 28,
      life: isPowerShot ? 0.26 : 0.20,
      color: isPowerShot ? '#FACC15' : '#38BDF8',
      lineWidth: isPowerShot ? 3.0 : 2.0,
    });
    this.emitBurst(x, y, 5, {
      count: isPowerShot ? 12 : 6,
      baseAngle,
      spread: 1.5,
      speedMin: 40,
      speedMax: isPowerShot ? 165 : 105,
      vzMin: 15,
      vzMax: 70,
      colors: isPowerShot ? ['#FEF08A', '#FACC15', '#FFFFFF'] : ['#BAE6FD', '#E2E8F0', '#4ADE80'],
      sizeMin: 1.8,
      sizeMax: isPowerShot ? 4.0 : 2.8,
      lifeMin: 0.18,
      lifeMax: 0.34,
    });
  }

  emitSprintDust(x, y, moveAngle) {
    if (this.particles.length > 180) return;
    const backAngle = moveAngle + Math.PI + (Math.random() - 0.5) * 0.85;
    this.particles.push({
      x: x + Math.cos(backAngle) * 6,
      y: y + Math.sin(backAngle) * 6,
      z: 1,
      vx: Math.cos(backAngle) * (25 + Math.random() * 35),
      vy: Math.sin(backAngle) * (25 + Math.random() * 35),
      vz: 14 + Math.random() * 24,
      gravity: 90,
      drag: 0.90,
      size: 2.2 + Math.random() * 2.0,
      life: 0.26,
      maxLife: 0.26,
      color: Math.random() > 0.4 ? 'rgba(226, 232, 240, 0.72)' : 'rgba(134, 239, 172, 0.75)',
      shape: 'circle',
      rot: 0,
      vRot: 0,
    });
  }

  emitBounce(x, y, impactSpeed) {
    const strength = Math.max(0.25, Math.min(1, impactSpeed / 220));
    this.emitRing(x, y, 0, {
      startRadius: 4,
      maxRadius: 16 + strength * 16,
      life: 0.22,
      color: 'rgba(255, 255, 255, 0.75)',
      lineWidth: 1.8,
    });
    this.emitBurst(x, y, 1, {
      count: Math.round(3 + strength * 4),
      speedMin: 20,
      speedMax: 65,
      vzMin: 12,
      vzMax: 42,
      colors: ['#86EFAC', '#E2E8F0'],
      sizeMin: 1.5,
      sizeMax: 2.6,
      lifeMin: 0.16,
      lifeMax: 0.28,
    });
  }

  emitTackle(x, y) {
    this.emitRing(x, y, 2, {
      startRadius: 8,
      maxRadius: 40,
      life: 0.26,
      color: '#4ADE80',
      lineWidth: 2.6,
    });
    this.emitBurst(x, y, 2, {
      count: 11,
      speedMin: 55,
      speedMax: 155,
      vzMin: 25,
      vzMax: 95,
      colors: ['#4ADE80', '#BBF7D0', '#F8FAFC'],
      sizeMin: 2.0,
      sizeMax: 4.0,
      lifeMin: 0.22,
      lifeMax: 0.38,
    });
  }

  emitWoodwork(x, y, z) {
    this.emitRing(x, y, z, {
      startRadius: 6,
      maxRadius: 44,
      life: 0.28,
      color: '#FEF08A',
      lineWidth: 3.0,
    });
    this.emitBurst(x, y, z, {
      count: 14,
      speedMin: 70,
      speedMax: 210,
      vzMin: 40,
      vzMax: 140,
      colors: ['#FFFFFF', '#FDE047', '#FB923C'],
      sizeMin: 2.0,
      sizeMax: 4.2,
      lifeMin: 0.20,
      lifeMax: 0.42,
    });
  }

  emitSave(x, y, z = 12) {
    this.emitRing(x, y, z, {
      startRadius: 8,
      maxRadius: 46,
      life: 0.30,
      color: '#38BDF8',
      lineWidth: 2.8,
    });
    this.emitBurst(x, y, z, {
      count: 12,
      speedMin: 60,
      speedMax: 170,
      vzMin: 25,
      vzMax: 110,
      colors: ['#38BDF8', '#FEF08A', '#FFFFFF'],
      sizeMin: 2.0,
      sizeMax: 3.8,
      lifeMin: 0.22,
      lifeMax: 0.40,
    });
  }

  emitGoalCelebration(x, y, teamColor = '#38BDF8', accentColor = '#FACC15') {
    this.emitRing(x, y, 16, {
      startRadius: 12,
      maxRadius: 96,
      life: 0.55,
      color: accentColor,
      lineWidth: 3.6,
    });
    this.emitBurst(x, y, 18, {
      count: 42,
      speedMin: 70,
      speedMax: 260,
      vzMin: 90,
      vzMax: 240,
      gravity: 210,
      drag: 0.96,
      colors: [teamColor, accentColor, '#FFFFFF', '#FACC15', '#38BDF8'],
      sizeMin: 3.2,
      sizeMax: 6.2,
      lifeMin: 0.85,
      lifeMax: 1.55,
      shape: 'confetti',
    });
  }

  update(dt) {
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      const dragPow = Math.pow(p.drag, dt * 60);
      p.vx *= dragPow;
      p.vy *= dragPow;
      p.vz -= p.gravity * dt;

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rot += p.vRot * dt;

      if (p.z < 0) {
        p.z = 0;
        if (Math.abs(p.vz) > 18) {
          p.vz = -p.vz * 0.42;
        } else {
          p.vz = 0;
        }
        p.vx *= 0.82;
        p.vy *= 0.82;
      }
    }
  }

  render(ctx, camera) {
    if (this.rings.length === 0 && this.particles.length === 0) return;

    ctx.save();
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      const t = 1 - r.life / r.maxLife;
      const alpha = Math.max(0, 1 - t);
      const rad = (r.radius + (r.maxRadius - r.radius) * t) * camera.zoom;
      const pt = camera.worldToScreen(r.x, r.y, r.z);

      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = Math.max(1, r.lineWidth * camera.zoom * (1 - t * 0.4));
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, rad, rad * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      const pt = camera.worldToScreen(p.x, p.y, p.z);
      const sz = Math.max(1.2, p.size * camera.zoom * (0.55 + 0.45 * alpha));

      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      if (p.shape === 'confetti') {
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-sz * 0.85, -sz * 0.45, sz * 1.7, sz * 0.9);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, sz, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
