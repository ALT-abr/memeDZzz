class MemeVideoEngine {
  constructor(canvas, videoEl, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.videoEl = videoEl;
    this.onProgress = callbacks.onProgress || (() => {});
    this.onPause = callbacks.onPause || (() => {});
    this.onEnded = callbacks.onEnded || (() => {});

    this.width = 1280;
    this.height = 720;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    this.meme = null;
    this.mode = 'canvas'; // 'canvas' | 'html5'
    this.state = 'idle'; // 'idle' | 'playing_setup' | 'paused_quiz' | 'playing_punchline' | 'ended'
    this.currentTime = 0;
    this.lastFrameTs = 0;
    this.rafId = null;

    this._bindHtml5Video();
  }

  _bindHtml5Video() {
    if (!this.videoEl) return;
    this.videoEl.addEventListener('timeupdate', () => {
      if (this.mode !== 'html5' || !this.meme) return;
      const t = this.videoEl.currentTime;
      const dur = Math.min(10, Math.max(3, this.videoEl.duration || this.meme.duration));
      this.currentTime = t;
      this.onProgress(t, dur, this.meme.pauseAt);

      if (this.state === 'playing_setup' && t >= this.meme.pauseAt) {
        this.videoEl.pause();
        this.state = 'paused_quiz';
        window.memeAudio.playRecordScratch();
        this.onPause();
      } else if (this.state === 'playing_punchline' && t >= dur - 0.05) {
        this.videoEl.pause();
        this.state = 'ended';
        this.onEnded();
      }
    });

    this.videoEl.addEventListener('ended', () => {
      if (this.mode !== 'html5') return;
      if (this.state === 'playing_punchline') {
        this.state = 'ended';
        this.onEnded();
      }
    });
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.state = 'idle';
    if (this.videoEl) {
      this.videoEl.pause();
      this.videoEl.classList.add('hidden');
    }
    this.canvas.classList.remove('hidden');
    window.memeAudio.stopSpeech();
  }

  async load(meme) {
    this.stop();
    this.meme = meme;
    this.currentTime = 0;
    this.mode = 'canvas';

    if (meme.videoUrl && this.videoEl) {
      const ok = await this._tryLoadHtml5(meme.videoUrl);
      if (ok) {
        this.mode = 'html5';
        this.canvas.classList.add('hidden');
        this.videoEl.classList.remove('hidden');
        this.videoEl.currentTime = 0;
        return;
      }
    }

    this.canvas.classList.remove('hidden');
    if (this.videoEl) this.videoEl.classList.add('hidden');
    this.drawFrame(0, 'preview');
  }

  _tryLoadHtml5(url) {
    return new Promise((resolve) => {
      const v = this.videoEl;
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        v.onloadeddata = null;
        v.onerror = null;
        resolve(ok);
      };
      v.onloadeddata = () => finish(true);
      v.onerror = () => finish(false);
      v.src = url;
      v.load();
      setTimeout(() => finish(false), 1800);
    });
  }

  generatePreviewDataUrl(meme) {
    if (meme.posterUrl) return meme.posterUrl;
    const prevMeme = this.meme;
    this.meme = meme;
    this.drawFrame(0.35, 'preview');
    const url = this.canvas.toDataURL('image/png');
    this.meme = prevMeme;
    return url;
  }

  playSetup() {
    if (!this.meme) return;
    this.state = 'playing_setup';
    this.currentTime = 0;
    window.memeAudio.playVideoStart();

    if (this.mode === 'html5' && this.videoEl) {
      this.videoEl.muted = window.memeAudio.muted;
      this.videoEl.currentTime = 0;
      this.videoEl.play().catch(() => {});
      return;
    }

    if (this.meme.setupSpeech) {
      window.memeAudio.speak(this.meme.setupSpeech, { rate: 1.12, pitch: 1.05 });
    }

    this.lastFrameTs = performance.now();
    this._tickCanvas();
  }

  resumePunchline() {
    if (!this.meme) return;
    this.state = 'playing_punchline';

    if (this.mode === 'html5' && this.videoEl) {
      this.videoEl.muted = window.memeAudio.muted;
      this.videoEl.play().catch(() => {});
      return;
    }

    window.memeAudio.playPunchline(this.meme.scene.punchMood);
    if (this.meme.punchlineSpeech) {
      window.memeAudio.speak(this.meme.punchlineSpeech, { rate: 1.15, pitch: 1.15 });
    }

    this.lastFrameTs = performance.now();
    this._tickCanvas();
  }

  _tickCanvas() {
    if (this.rafId) cancelAnimationFrame(this.rafId);

    const loop = (ts) => {
      if (this.state !== 'playing_setup' && this.state !== 'playing_punchline') return;

      const dt = Math.min(0.05, (ts - this.lastFrameTs) / 1000);
      this.lastFrameTs = ts;
      this.currentTime += dt;

      const dur = this.meme.duration;
      const pauseAt = this.meme.pauseAt;

      if (this.state === 'playing_setup' && this.currentTime >= pauseAt) {
        this.currentTime = pauseAt;
        this.state = 'paused_quiz';
        this.drawFrame(this.currentTime, 'paused');
        this.onProgress(this.currentTime, dur, pauseAt);
        window.memeAudio.stopSpeech();
        window.memeAudio.playRecordScratch();
        this.onPause();
        return;
      }

      if (this.state === 'playing_punchline' && this.currentTime >= dur) {
        this.currentTime = dur;
        this.state = 'ended';
        this.drawFrame(this.currentTime, 'punchline');
        this.onProgress(dur, dur, pauseAt);
        this.onEnded();
        return;
      }

      const phase = this.state === 'playing_punchline' ? 'punchline' : 'setup';
      this.drawFrame(this.currentTime, phase);
      this.onProgress(this.currentTime, dur, pauseAt);
      this.rafId = requestAnimationFrame(loop);
    };

    this.rafId = requestAnimationFrame(loop);
  }

  /* ============================================================
     PROCEDURAL HD CARTOON MEME RENDERER (1280x720)
     ============================================================ */
  drawFrame(t, phase) {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    const meme = this.meme;
    if (!meme) return;
    const scene = meme.scene;
    const isPunch = phase === 'punchline';
    const isPaused = phase === 'paused';
    const isPreview = phase === 'preview';

    const timeSincePunch = Math.max(0, t - meme.pauseAt);
    const suspenseRatio =
      phase === 'setup' && t > meme.pauseAt - 0.65
        ? Math.min(1, (t - (meme.pauseAt - 0.65)) / 0.65)
        : 0;

    ctx.save();

    // Camera zoom & shake for meme energy
    let zoom = 1;
    let shakeX = 0;
    let shakeY = 0;

    if (phase === 'setup') {
      zoom = 1 + suspenseRatio * 0.14;
      if (suspenseRatio > 0.2) {
        shakeX = (Math.random() - 0.5) * 6 * suspenseRatio;
        shakeY = (Math.random() - 0.5) * 6 * suspenseRatio;
      }
    } else if (isPaused) {
      zoom = 1.15;
    } else if (isPunch) {
      const punchImpact = Math.max(0, 1 - timeSincePunch * 2.5);
      zoom = 1.12 - Math.min(0.06, timeSincePunch * 0.03) + punchImpact * 0.06;
      if (scene.punchMood === 'rage' || scene.punchMood === 'shock' || punchImpact > 0) {
        const amp = scene.punchMood === 'rage' ? 10 : 12 * punchImpact;
        shakeX = (Math.random() - 0.5) * amp;
        shakeY = (Math.random() - 0.5) * amp;
      }
    }

    ctx.translate(W / 2 + shakeX, H / 2 + shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H / 2);

    // 1. Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, scene.bg1);
    bgGrad.addColorStop(1, scene.bg2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-100, -100, W + 200, H + 200);

    // 2. Scene environment details
    this._drawEnvironment(ctx, W, H, scene, t, isPunch);

    // 3. Anime speedlines on punchline or suspense
    if (isPunch || suspenseRatio > 0.4) {
      this._drawSpeedlines(ctx, W, H, t, isPunch ? scene.accent : '#FFFFFF', isPunch ? 0.35 : suspenseRatio * 0.25);
    }

    // 4. Main character
    const charX = W * 0.5;
    const charY = H * 0.52;
    const bob = isPreview || isPaused ? 0 : Math.sin(t * (isPunch ? 14 : 6)) * (isPunch ? 10 : 6);
    this._drawCharacter(ctx, charX, charY + bob, scene, t, phase, timeSincePunch);

    // 5. Floating animated prop
    this._drawProp(ctx, W, H, scene, t, phase, timeSincePunch);

    ctx.restore();

    // 6. Cinematic top-bar (REC / memeDZ watermark / TAG)
    this._drawHud(ctx, W, H, meme, t, phase);

    // 7. Subtitles / Captions
    if (!isPreview) {
      this._drawSubtitles(ctx, W, H, meme, t, phase, timeSincePunch);
    }

    // 8. Freeze frame filter & stamp when paused for quiz
    if (isPaused) {
      ctx.save();
      ctx.fillStyle = 'rgba(11, 13, 23, 0.34)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  _drawEnvironment(ctx, W, H, scene, t, isPunch) {
    ctx.save();

    // Subtle animated comic halftone dots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    const offset = (t * 24) % 44;
    for (let x = -44; x < W + 44; x += 44) {
      for (let y = -44; y < H + 44; y += 44) {
        ctx.beginPath();
        ctx.arc(x + offset, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Glowing spotlight behind character
    const spot = ctx.createRadialGradient(W / 2, H * 0.48, 30, W / 2, H * 0.48, 420);
    spot.addColorStop(0, isPunch ? `${scene.accent}66` : `${scene.accent}33`);
    spot.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);

    // Theme-specific architectural backdrop hints
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 3;

    if (scene.type === 'stadium') {
      // Stadium floodlights & grass floor
      ctx.fillStyle = 'rgba(0, 245, 140, 0.14)';
      ctx.fillRect(0, H * 0.72, W, H * 0.28);
      for (let i = 0; i < 4; i++) {
        const lx = 180 + i * 310;
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx - 130, H);
        ctx.lineTo(lx + 130, H);
        ctx.closePath();
        ctx.fill();
      }
    } else if (scene.type === 'kitchen') {
      // Kitchen tile wall
      for (let x = 0; x < W; x += 90) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H * 0.72);
        ctx.stroke();
      }
      for (let y = 0; y < H * 0.72; y += 90) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(0, H * 0.72, W, H * 0.28);
    } else if (scene.type === 'gaming' || scene.type === 'party') {
      // Neon diagonal laser beams
      const colors = ['#00F58C', '#FF2E93', '#00D4FF', '#FFD600'];
      for (let i = 0; i < 6; i++) {
        const angle = Math.sin(t * 2 + i) * 0.4;
        ctx.save();
        ctx.translate(i % 2 === 0 ? 0 : W, 0);
        ctx.rotate(angle);
        ctx.fillStyle = colors[i % colors.length] + '22';
        ctx.fillRect(-30, 0, 60, H * 1.4);
        ctx.restore();
      }
    } else if (scene.type === 'road') {
      // Moving perspective road
      ctx.fillStyle = 'rgba(15, 18, 30, 0.55)';
      ctx.beginPath();
      ctx.moveTo(W * 0.35, H * 0.6);
      ctx.lineTo(W * 0.65, H * 0.6);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFD600';
      const dashY = (t * 220) % 90;
      for (let y = H * 0.62 + dashY; y < H; y += 90) {
        ctx.fillRect(W / 2 - 8, y, 16, 40);
      }
    } else {
      // Floating geometric pop-art rings
      for (let i = 0; i < 5; i++) {
        const cx = ((i * 290 + t * 28) % (W + 200)) - 100;
        const cy = 120 + (i % 3) * 180 + Math.sin(t * 2 + i) * 18;
        ctx.beginPath();
        ctx.arc(cx, cy, 42 + (i % 2) * 26, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  _drawSpeedlines(ctx, W, H, t, color, alpha) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    const count = 36;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.sin(t * 8 + i) * 0.03;
      const inner = 230 + ((i * 37 + Math.floor(t * 60)) % 90);
      ctx.lineWidth = (i % 3) + 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * 900, Math.sin(a) * 900);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawCharacter(ctx, cx, cy, scene, t, phase, timeSincePunch) {
    const isPunch = phase === 'punchline';
    const mood = isPunch ? scene.punchMood : scene.setupMood;
    const role = scene.charRole;
    const talking = phase === 'setup' || phase === 'punchline';

    ctx.save();
    ctx.translate(cx, cy);

    // Subtle body bounce/tilt
    const tilt = phase === 'preview' || phase === 'paused' ? 0 : Math.sin(t * (isPunch ? 11 : 4)) * (isPunch ? 0.07 : 0.03);
    ctx.rotate(tilt);

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 185, 130, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Torso / Shoulders
    const shirtColors = {
      yemma: '#C9184A',
      waiter: '#1E2433',
      fan: '#00A859',
      student: '#2B59C3',
      driver: '#3A3A4A',
      gamer: '#6C2BD9',
      friend: '#00A896',
      vendor: '#E85D04',
      dj: '#D90429',
      sleeper: '#4361EE',
      cat: '#FF9F1C'
    };
    ctx.fillStyle = shirtColors[role] || '#3B82F6';
    ctx.strokeStyle = '#0B0D17';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(-118, 72, 236, 130, [68, 68, 22, 22]);
    ctx.fill();
    ctx.stroke();

    // Algeria flag stripes for football fan
    if (role === 'fan') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-10, 78, 95, 118);
      ctx.fillStyle = '#FF2E5B';
      ctx.beginPath();
      ctx.arc(0, 132, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bow tie for waiter
    if (role === 'waiter') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-28, 82);
      ctx.lineTo(28, 82);
      ctx.lineTo(0, 145);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FF2E5B';
      ctx.beginPath();
      ctx.moveTo(-26, 86);
      ctx.lineTo(0, 98);
      ctx.lineTo(-26, 110);
      ctx.moveTo(26, 86);
      ctx.lineTo(0, 98);
      ctx.lineTo(26, 110);
      ctx.fill();
    }

    // Head (cat or human cartoon head)
    const isCat = role === 'cat';
    if (isCat) {
      // Cat ears
      ctx.fillStyle = '#FF9F1C';
      ctx.beginPath();
      ctx.moveTo(-90, -50);
      ctx.lineTo(-105, -155);
      ctx.lineTo(-22, -98);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(90, -50);
      ctx.lineTo(105, -155);
      ctx.lineTo(22, -98);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Neck
    ctx.fillStyle = isCat ? '#FF9F1C' : '#F4C29F';
    ctx.fillRect(-26, 48, 52, 42);

    // Main Head Circle
    ctx.fillStyle = isCat ? '#FFB547' : '#FFCCA8';
    ctx.beginPath();
    ctx.arc(0, -28, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Role Hair / Headgear
    this._drawHeadgear(ctx, role, scene.accent);

    // Cheeks blush
    ctx.fillStyle = mood === 'rage' ? 'rgba(255, 46, 91, 0.55)' : 'rgba(255, 110, 130, 0.3)';
    ctx.beginPath();
    ctx.ellipse(-62, 6, 18, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(62, 6, 18, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & Eyebrows
    const blink = !isPunch && (Math.floor(t * 1.6) % 4 === 0 && (t * 1.6) % 1 > 0.9);
    this._drawEyes(ctx, mood, blink, role, t);

    // Cat whiskers
    if (isCat) {
      ctx.strokeStyle = '#0B0D17';
      ctx.lineWidth = 4;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 52, 4);
        ctx.lineTo(dir * 115, -6);
        ctx.moveTo(dir * 52, 16);
        ctx.lineTo(dir * 118, 22);
        ctx.stroke();
      });
    }

    // Mouth (animated lip-sync when talking)
    const mouthOpen = talking ? (0.35 + Math.abs(Math.sin(t * 16)) * 0.65) : 0.2;
    this._drawMouth(ctx, mood, mouthOpen, isPunch);

    // Comic emotion icons (sweat drop, anger vein, tears, sparks)
    if (mood === 'suspense' || mood === 'squeeze' || mood === 'annoyed') {
      // Sweat drop
      ctx.fillStyle = '#00D4FF';
      ctx.strokeStyle = '#0B0D17';
      ctx.lineWidth = 4;
      const dropY = -90 + ((t * 45) % 24);
      ctx.beginPath();
      ctx.moveTo(96, dropY - 22);
      ctx.quadraticCurveTo(114, dropY + 8, 96, dropY + 18);
      ctx.quadraticCurveTo(78, dropY + 8, 96, dropY - 22);
      ctx.fill();
      ctx.stroke();
    } else if (mood === 'rage') {
      // Glowing laser rays from eyes!
      const laserAlpha = Math.min(0.85, timeSincePunch * 3 + 0.3);
      ctx.save();
      ctx.globalAlpha = laserAlpha;
      ctx.fillStyle = '#FF2E5B';
      [-40, 40].forEach((ex) => {
        ctx.beginPath();
        ctx.moveTo(ex, -38);
        ctx.lineTo(ex - 35, 360);
        ctx.lineTo(ex + 35, 360);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
    } else if (mood === 'cry') {
      // Waterfall anime tears
      ctx.fillStyle = 'rgba(0, 212, 255, 0.85)';
      const wave = Math.sin(t * 20) * 4;
      ctx.fillRect(-52 + wave, -16, 22, 115);
      ctx.fillRect(30 - wave, -16, 22, 115);
    }

    ctx.restore();
  }

  _drawHeadgear(ctx, role, accent) {
    ctx.save();
    ctx.strokeStyle = '#0B0D17';
    ctx.lineWidth = 7;

    if (role === 'yemma') {
      // Stylish floral headscarf / bun
      ctx.fillStyle = '#FF2E5B';
      ctx.beginPath();
      ctx.arc(0, -45, 114, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD600';
      ctx.beginPath();
      ctx.arc(0, -145, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (role === 'gamer' || role === 'dj') {
      // RGB Headset
      ctx.strokeStyle = '#141826';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(0, -34, 118, Math.PI * 1.04, Math.PI * 1.96);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.strokeStyle = '#0B0D17';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-130, -68, 30, 74, 14);
      ctx.roundRect(100, -68, 30, 74, 14);
      ctx.fill();
      ctx.stroke();
    } else if (role === 'driver' || role === 'friend') {
      // Streetwear cap
      ctx.fillStyle = '#FFD600';
      ctx.beginPath();
      ctx.arc(0, -52, 108, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0B0D17';
      ctx.beginPath();
      ctx.roundRect(-30, -68, 155, 22, 10);
      ctx.fill();
    } else if (role === 'vendor') {
      // Summer straw hat
      ctx.fillStyle = '#F4C95D';
      ctx.beginPath();
      ctx.ellipse(0, -104, 155, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -104, 82, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (role === 'fan') {
      // DZ Headband
      ctx.fillStyle = '#00F58C';
      ctx.fillRect(-105, -96, 210, 28);
      ctx.strokeRect(-105, -96, 210, 28);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🇩🇿 DZ', 0, -75);
    } else if (role !== 'cat') {
      // Expressive spiky meme hair
      ctx.fillStyle = '#181A28';
      ctx.beginPath();
      ctx.moveTo(-104, -55);
      ctx.lineTo(-92, -135);
      ctx.lineTo(-42, -112);
      ctx.lineTo(0, -155);
      ctx.lineTo(44, -115);
      ctx.lineTo(95, -138);
      ctx.lineTo(104, -55);
      ctx.quadraticCurveTo(0, -95, -104, -55);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawEyes(ctx, mood, blink, role, t) {
    ctx.save();
    const eyeY = -36;
    const leftX = -40;
    const rightX = 40;

    if (mood === 'smug' || role === 'dj') {
      // Deal-with-it pixelated sunglasses!
      ctx.fillStyle = '#0B0D17';
      ctx.fillRect(-92, eyeY - 22, 184, 38);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-78, eyeY - 14, 18, 8);
      ctx.fillRect(16, eyeY - 14, 18, 8);
      ctx.restore();
      return;
    }

    if (blink) {
      ctx.strokeStyle = '#0B0D17';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      [leftX, rightX].forEach((ex) => {
        ctx.beginPath();
        ctx.moveTo(ex - 20, eyeY);
        ctx.lineTo(ex + 20, eyeY);
        ctx.stroke();
      });
      ctx.restore();
      return;
    }

    // Eye whites
    const eyeR = mood === 'shock' ? 27 : 22;
    [leftX, rightX].forEach((ex) => {
      ctx.fillStyle = mood === 'rage' ? '#FF2E5B' : '#FFFFFF';
      ctx.strokeStyle = '#0B0D17';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pupils
      const lookX = mood === 'suspense' ? Math.sin(t * 4) * 7 : 0;
      ctx.fillStyle = mood === 'rage' ? '#FFD600' : '#0B0D17';
      ctx.beginPath();
      ctx.arc(ex + lookX, eyeY, mood === 'shock' ? 7 : 10, 0, Math.PI * 2);
      ctx.fill();

      // Shine
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + lookX - 4, eyeY - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Eyebrows
    ctx.strokeStyle = '#0B0D17';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    if (mood === 'rage' || mood === 'annoyed') {
      ctx.beginPath();
      ctx.moveTo(leftX - 24, eyeY - 34);
      ctx.lineTo(leftX + 20, eyeY - 18);
      ctx.moveTo(rightX + 24, eyeY - 34);
      ctx.lineTo(rightX - 20, eyeY - 18);
      ctx.stroke();
    } else if (mood === 'deadpan') {
      ctx.beginPath();
      ctx.moveTo(leftX - 26, eyeY - 20);
      ctx.lineTo(leftX + 26, eyeY - 20);
      ctx.moveTo(rightX - 26, eyeY - 20);
      ctx.lineTo(rightX + 26, eyeY - 20);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(leftX - 22, eyeY - 32);
      ctx.quadraticCurveTo(leftX, eyeY - 44, leftX + 22, eyeY - 32);
      ctx.moveTo(rightX - 22, eyeY - 32);
      ctx.quadraticCurveTo(rightX, eyeY - 44, rightX + 22, eyeY - 32);
      ctx.stroke();
    }

    // Mustache for waiter
    if (role === 'waiter') {
      ctx.fillStyle = '#181A28';
      ctx.beginPath();
      ctx.ellipse(-18, 8, 22, 9, -0.15, 0, Math.PI * 2);
      ctx.ellipse(18, 8, 22, 9, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawMouth(ctx, mood, openAmt, isPunch) {
    ctx.save();
    ctx.strokeStyle = '#0B0D17';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';

    const my = 28;
    if (mood === 'deadpan') {
      ctx.beginPath();
      ctx.moveTo(-26, my);
      ctx.lineTo(26, my);
      ctx.stroke();
    } else if (mood === 'shock' || mood === 'rage' || mood === 'cry' || (isPunch && openAmt > 0.45)) {
      // Big expressive shouting mouth
      const h = 16 + openAmt * 28;
      ctx.fillStyle = '#5A0E24';
      ctx.beginPath();
      ctx.ellipse(0, my + 4, 34, h, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tongue
      ctx.fillStyle = '#FF5C8A';
      ctx.beginPath();
      ctx.ellipse(0, my + h * 0.45, 20, h * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (mood === 'party' || mood === 'hype' || mood === 'smug') {
      // Big confident smile
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, my - 4, 34, 0.1, Math.PI - 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Talking mouth
      ctx.fillStyle = '#5A0E24';
      ctx.beginPath();
      ctx.ellipse(0, my, 24, 6 + openAmt * 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawProp(ctx, W, H, scene, t, phase, timeSincePunch) {
    const propEmojis = {
      slipper: '🩴',
      coffee: '☕',
      ball: '⚽',
      paper: '📝',
      wheel: '🚗',
      router: '📡',
      phone: '📱',
      melon: '🍉',
      plug: '🔌',
      alarm: '⏰',
      glass: '🥛'
    };
    const emoji = propEmojis[scene.prop] || '🔥';
    const isPunch = phase === 'punchline';

    ctx.save();
    const px = isPunch ? W * 0.77 : W * 0.78;
    const py = isPunch ? H * 0.36 + Math.sin(t * 16) * 18 : H * 0.42 + Math.sin(t * 4) * 14;
    const scale = isPunch ? 1.25 + Math.sin(timeSincePunch * 14) * 0.12 : 1;
    const rot = isPunch ? Math.sin(t * 18) * 0.32 : Math.sin(t * 3) * 0.12;

    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    // Comic sticker backing circle
    ctx.fillStyle = isPunch ? scene.accent : 'rgba(255,255,255,0.14)';
    ctx.strokeStyle = '#0B0D17';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = '82px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 0, 6);
    ctx.restore();

    // Left floating reaction sticker during punchline
    if (isPunch) {
      const punchReaction = {
        rage: '💥',
        shock: '😱',
        party: '🎉',
        smug: '😎',
        cry: '💀',
        deadpan: '🗿'
      }[scene.punchMood] || '😂';

      ctx.save();
      ctx.translate(W * 0.22, H * 0.36 + Math.cos(t * 14) * 16);
      ctx.rotate(-0.2 + Math.sin(t * 10) * 0.18);
      ctx.font = '96px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(punchReaction, 0, 0);
      ctx.restore();
    }
  }

  _drawHud(ctx, W, H, meme, t, phase) {
    ctx.save();

    // Top-left tag pill
    ctx.fillStyle = 'rgba(11, 13, 23, 0.78)';
    ctx.strokeStyle = meme.scene.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(32, 26, 220, 48, 24);
    ctx.fill();
    ctx.stroke();

    // Blinking REC dot
    const recOn = phase === 'setup' || phase === 'punchline';
    ctx.fillStyle = recOn ? (Math.floor(t * 3) % 2 === 0 ? '#FF2E5B' : '#FF7A96') : '#FFD600';
    ctx.beginPath();
    ctx.arc(58, 50, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 20px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(meme.tag, 78, 51);

    // Top-right memeDZ watermark
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '900 22px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('memeDZ', W - 36, 50);

    ctx.restore();
  }

  _drawSubtitles(ctx, W, H, meme, t, phase, timeSincePunch) {
    const isPunch = phase === 'punchline';
    const speaker = isPunch ? meme.punchlineSpeaker : meme.setupSpeaker;
    const text = isPunch ? meme.punchlineText : meme.setupText;

    ctx.save();
    const boxW = W - 120;
    const boxH = 124;
    const boxX = 60;
    const boxY = H - boxH - 36;

    // Pop-in scale for punchline caption
    if (isPunch) {
      const pop = Math.min(1, 0.75 + timeSincePunch * 2.2);
      ctx.translate(W / 2, boxY + boxH / 2);
      ctx.scale(pop, pop);
      ctx.translate(-W / 2, -(boxY + boxH / 2));
    }

    ctx.fillStyle = isPunch ? 'rgba(11, 13, 23, 0.92)' : 'rgba(11, 13, 23, 0.84)';
    ctx.strokeStyle = isPunch ? '#FFD600' : meme.scene.accent;
    ctx.lineWidth = isPunch ? 5 : 3;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 22);
    ctx.fill();
    ctx.stroke();

    // Speaker pill
    ctx.fillStyle = isPunch ? '#FFD600' : meme.scene.accent;
    ctx.font = '800 20px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(speaker.toUpperCase(), boxX + 28, boxY + 34);

    // Subtitle text (auto-wrapped cleanly)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = isPunch
      ? '900 32px "Space Grotesk", system-ui, sans-serif'
      : '700 29px "Space Grotesk", system-ui, sans-serif';
    this._drawWrappedText(ctx, text, boxX + 28, boxY + 76, boxW - 56, 36);

    ctx.restore();
  }

  _drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    const lines = [];
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + ' ';
      if (ctx.measureText(test).width > maxWidth && i > 0) {
        lines.push(line.trim());
        line = words[i] + ' ';
      } else {
        line = test;
      }
    }
    lines.push(line.trim());

    const startY = lines.length > 1 ? y - 10 : y + 4;
    lines.slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, x, startY + idx * lineHeight);
    });
  }
}

window.MemeVideoEngine = MemeVideoEngine;
