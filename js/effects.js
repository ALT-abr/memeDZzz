class MemeEffects {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.rings = [];
    this.running = false;
    this.endLoopTimer = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  startLoop() {
    if (this.running) return;
    this.running = true;
    const tick = () => {
      this.updateAndDraw();
      if (this.particles.length > 0 || this.rings.length > 0 || this.endLoopTimer) {
        requestAnimationFrame(tick);
      } else {
        this.running = false;
        this.ctx.clearRect(0, 0, this.w, this.h);
      }
    };
    requestAnimationFrame(tick);
  }

  addRing(x, y, color, maxRadius = 260, lineWidth = 10) {
    this.rings.push({
      x,
      y,
      radius: 12,
      maxRadius,
      color,
      lineWidth,
      alpha: 1
    });
    this.startLoop();
  }

  burstConfetti(x, y, {
    count = 70,
    colors = ['#00F58C', '#FFD600', '#00D4FF', '#FF2E5B', '#B84DFF', '#FFFFFF'],
    emojis = [],
    speed = 11,
    spread = Math.PI * 2,
    baseAngle = 0
  } = {}) {
    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const spd = (0.35 + Math.random() * 0.95) * speed;
      const useEmoji = emojis.length > 0 && Math.random() < 0.34;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - (Math.random() * 3.5),
        gravity: useEmoji ? 0.24 : 0.3,
        drag: 0.985,
        size: useEmoji ? (22 + Math.random() * 20) : (7 + Math.random() * 9),
        color: colors[Math.floor(Math.random() * colors.length)],
        emoji: useEmoji ? emojis[Math.floor(Math.random() * emojis.length)] : null,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.28,
        shape: Math.random() < 0.5 ? 'rect' : 'circle',
        life: 1,
        decay: 0.011 + Math.random() * 0.012
      });
    }
    this.startLoop();
  }

  burstHomeClick(x, y) {
    this.addRing(x, y, '#00F58C', 380, 14);
    this.addRing(x, y, '#FFD600', 260, 10);
    this.addRing(x, y, '#FF2E5B', 480, 8);
    this.burstConfetti(x, y, {
      count: 95,
      speed: 15,
      emojis: ['😂', '🔥', '💀', '🇩🇿', '⚡', '👑', '💥']
    });
  }

  triggerCorrect() {
    const cx = this.w / 2;
    const cy = this.h / 2;
    this.addRing(cx, cy, '#00F58C', Math.max(this.w, this.h) * 0.65, 18);
    this.addRing(cx, cy, '#FFD600', Math.max(this.w, this.h) * 0.45, 12);
    this.burstConfetti(cx, cy, {
      count: 110,
      colors: ['#00F58C', '#FFD600', '#00D4FF', '#7CFFCB', '#FFFFFF'],
      emojis: ['🔥', '💯', '👑', '🎉', '🇩🇿', '⚡'],
      speed: 16
    });
    // Side cannons
    this.burstConfetti(0, this.h * 0.75, {
      count: 35,
      colors: ['#00F58C', '#FFD600', '#00D4FF'],
      speed: 17,
      baseAngle: -0.75,
      spread: 0.8
    });
    this.burstConfetti(this.w, this.h * 0.75, {
      count: 35,
      colors: ['#00F58C', '#FFD600', '#FF2E5B'],
      speed: 17,
      baseAngle: -Math.PI + 0.75,
      spread: 0.8
    });
  }

  triggerWrong() {
    const cx = this.w / 2;
    const cy = this.h / 2;
    this.addRing(cx, cy, '#FF2E5B', Math.max(this.w, this.h) * 0.6, 18);
    this.addRing(cx, cy, '#B84DFF', Math.max(this.w, this.h) * 0.42, 12);
    this.burstConfetti(cx, cy, {
      count: 95,
      colors: ['#FF2E5B', '#B84DFF', '#FF6B00', '#FF007A', '#FFD600'],
      emojis: ['💀', '🤡', '😂', '💥', '💨', '🚨'],
      speed: 14
    });
  }

  startEndCelebration(mode) {
    this.stopEndCelebration();

    const spawnWave = () => {
      if (mode === 'legend' || mode === 'fireworks') {
        const rx = this.w * (0.15 + Math.random() * 0.7);
        const ry = this.h * (0.15 + Math.random() * 0.45);
        this.addRing(rx, ry, ['#00F58C', '#FFD600', '#00D4FF', '#FF2E5B'][Math.floor(Math.random() * 4)], 220, 8);
        this.burstConfetti(rx, ry, {
          count: 45,
          speed: 11,
          emojis: mode === 'legend' ? ['👑', '🏆', '🔥', '🇩🇿', '🎉'] : ['🔥', '🎉', '⚡', '😎']
        });
      } else if (mode === 'party') {
        const rx = Math.random() * this.w;
        this.burstConfetti(rx, -10, {
          count: 24,
          speed: 8,
          baseAngle: Math.PI / 2,
          spread: 1.1,
          emojis: ['😎', '🔥', '😂', '✨']
        });
      } else {
        // Hilarious chaos / wobble rain for low scores
        const rx = Math.random() * this.w;
        this.burstConfetti(rx, -10, {
          count: 18,
          colors: ['#FF2E5B', '#B84DFF', '#FFD600', '#00D4FF'],
          speed: 7,
          baseAngle: Math.PI / 2,
          spread: 1.0,
          emojis: mode === 'chaos' ? ['🤡', '💀', '😂', '📶', '💨'] : ['🐢', '☕', '😅', '📶']
        });
      }
    };

    spawnWave();
    this.endLoopTimer = setInterval(spawnWave, mode === 'legend' ? 750 : 950);
    this.startLoop();
  }

  stopEndCelebration() {
    if (this.endLoopTimer) {
      clearInterval(this.endLoopTimer);
      this.endLoopTimer = null;
    }
  }

  updateAndDraw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    // Draw expanding shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += (r.maxRadius - r.radius) * 0.14 + 4;
      r.alpha -= 0.042;
      if (r.alpha <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth * r.alpha;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > this.h + 80) {
        this.particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.4);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.emoji) {
        ctx.font = `${Math.round(p.size)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.emoji, 0, 0);
      } else if (p.shape === 'rect') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

window.MemeEffects = MemeEffects;
