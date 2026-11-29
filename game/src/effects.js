// Rooftop Rumble — particles, hit sparks, screen shake, damage numbers.
// One clear job: everything that makes a landed hit read on screen.
// Particles are deterministic when seeded, so screenshots stage the same burst.

/** Tiny seeded RNG (mulberry32) for deterministic screenshot staging. */
export function mulberry32(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Effects {
  constructor() {
    this.particles = [];
    this.numbers = [];
    this.rings = [];
    this.shake = 0;
    this.rng = Math.random;
  }

  /** Swap the RNG (shots.js seeds it so a staged burst never changes). */
  seed(seed) {
    this.rng = mulberry32(seed);
  }

  unseed() {
    this.rng = Math.random;
  }

  addShake(amount) {
    this.shake = Math.min(12, this.shake + amount);
  }

  spawnHitSparks(x, y, color, damage) {
    const count = damage >= 14 ? 26 : 16;
    for (let i = 0; i < count; i++) {
      const angle = this.rng() * Math.PI * 2;
      const speed = 2 + this.rng() * (damage >= 14 ? 9 : 6);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        life: 14 + Math.floor(this.rng() * 10),
        maxLife: 24,
        size: 2 + this.rng() * 3.5,
        color: i % 3 === 0 ? '#ffffff' : color,
        gravity: 0.35,
      });
    }
  }

  spawnBlockSparks(x, y) {
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + (this.rng() - 0.5) * 1.8;
      const speed = 3 + this.rng() * 4;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 10 + Math.floor(this.rng() * 6),
        maxLife: 16,
        size: 1.5 + this.rng() * 2,
        color: i % 2 === 0 ? '#9fd8ff' : '#ffffff',
        gravity: 0.2,
      });
    }
  }

  spawnDust(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (this.rng() - 0.5) * 30,
        y: y - this.rng() * 4,
        vx: (this.rng() - 0.5) * 2,
        vy: -0.5 - this.rng() * 1,
        life: 12 + Math.floor(this.rng() * 8),
        maxLife: 20,
        size: 3 + this.rng() * 4,
        color: '#8a7aa8',
        gravity: 0.05,
      });
    }
  }

  spawnRingBurst(x, y, color) {
    this.rings.push({ x, y, radius: 8, maxRadius: 150, life: 18, maxLife: 18, color });
  }

  spawnDamageNumber(x, y, text, color) {
    this.numbers.push({ x, y, text, color, life: 34, maxLife: 34 });
  }

  update() {
    this.shake = Math.max(0, this.shake - 0.7);
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const n of this.numbers) {
      n.y -= 1.1;
      n.life--;
    }
    this.numbers = this.numbers.filter((n) => n.life > 0);
    for (const r of this.rings) {
      r.radius += (r.maxRadius - r.radius) * 0.22;
      r.life--;
    }
    this.rings = this.rings.filter((r) => r.life > 0);
  }

  /** Advance particles N frames without drawing (screenshot staging). */
  advance(frames) {
    for (let i = 0; i < frames; i++) this.update();
  }

  shakeOffset() {
    if (this.shake <= 0.2) return { x: 0, y: 0 };
    const s = this.shake;
    return {
      x: (this.rng() - 0.5) * s * 2,
      y: (this.rng() - 0.5) * s * 1.2,
    };
  }

  draw(ctx) {
    for (const r of this.rings) {
      ctx.save();
      ctx.globalAlpha = (r.life / r.maxLife) * 0.8;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '900 26px "Arial Black", Arial, sans-serif';
    for (const n of this.numbers) {
      ctx.globalAlpha = Math.min(1, (n.life / n.maxLife) * 1.6);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#101018';
      ctx.strokeText(n.text, n.x, n.y);
      ctx.fillStyle = n.color;
      ctx.fillText(n.text, n.x, n.y);
    }
    ctx.restore();
  }
}
