export interface HomeMusicTrack {
  id: "goofy-meme" | "sneaky-troll" | "meme-funk";
  name: string;
  emoji: string;
  bpm: number;
}

export const HOME_MUSIC_TRACKS: readonly HomeMusicTrack[] = [
  {
    id: "goofy-meme",
    name: "Goofy Meme",
    emoji: "🦆",
    bpm: 128,
  },
  {
    id: "sneaky-troll",
    name: "Sneaky Troll",
    emoji: "🕵️",
    bpm: 114,
  },
  {
    id: "meme-funk",
    name: "Meme 8-Bit Funk",
    emoji: "🕺",
    bpm: 122,
  },
] as const;

export interface HomeMusicStatus {
  playing: boolean;
  enabled: boolean;
  waitingForGesture: boolean;
  trackIndex: number;
  track: HomeMusicTrack;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface TrackPattern {
  bass: Record<number, number>;
  melody: Record<number, { midi: number; durSteps?: number }>;
  chords?: Record<number, number[]>;
  kickSteps: number[];
  woodblockSteps: number[];
  hihatSteps: number[];
  cowbellSteps?: number[];
}

const TRACK_PATTERNS: Record<HomeMusicTrack["id"], TrackPattern> = {
  "goofy-meme": {
    // Classic bouncy comedy oompah tuba bass (C - F - D7 - G7 - C)
    bass: {
      0: 36,
      4: 43,
      8: 36,
      12: 43,
      16: 41,
      20: 48,
      24: 36,
      28: 43,
      32: 38,
      36: 45,
      40: 43,
      44: 38,
      48: 36,
      52: 40,
      56: 43,
      60: 47,
    },
    // Offbeat comedic accordion "um-pah" stabs
    chords: {
      2: [60, 64, 67],
      6: [60, 64, 67],
      10: [60, 64, 67],
      14: [60, 64, 67],
      18: [65, 69, 72],
      22: [65, 69, 72],
      26: [60, 64, 67],
      30: [60, 64, 67],
      34: [62, 66, 69],
      38: [62, 66, 69],
      42: [59, 62, 65, 67],
      46: [59, 62, 65, 67],
      50: [60, 64, 67],
      54: [60, 64, 67],
      58: [59, 65, 67],
    },
    // Playful staccato pizzicato/marimba meme melody with cheeky chromatic hops
    melody: {
      0: { midi: 67, durSteps: 1.4 },
      2: { midi: 64, durSteps: 1 },
      3: { midi: 67, durSteps: 1 },
      4: { midi: 72, durSteps: 1.6 },
      6: { midi: 69, durSteps: 1.4 },
      8: { midi: 67, durSteps: 1.5 },
      10: { midi: 66, durSteps: 0.9 },
      11: { midi: 67, durSteps: 0.9 },
      12: { midi: 64, durSteps: 1.5 },
      14: { midi: 60, durSteps: 1.4 },

      16: { midi: 69, durSteps: 1.4 },
      18: { midi: 65, durSteps: 1 },
      19: { midi: 69, durSteps: 1 },
      20: { midi: 72, durSteps: 1.6 },
      22: { midi: 69, durSteps: 1.4 },
      24: { midi: 67, durSteps: 1.4 },
      26: { midi: 64, durSteps: 0.9 },
      27: { midi: 63, durSteps: 0.9 },
      28: { midi: 64, durSteps: 1.5 },
      30: { midi: 67, durSteps: 1.4 },

      32: { midi: 62, durSteps: 1.4 },
      34: { midi: 66, durSteps: 1.4 },
      36: { midi: 69, durSteps: 1.4 },
      38: { midi: 72, durSteps: 1.5 },
      40: { midi: 71, durSteps: 1.4 },
      42: { midi: 69, durSteps: 0.9 },
      43: { midi: 68, durSteps: 0.9 },
      44: { midi: 67, durSteps: 1.5 },
      46: { midi: 65, durSteps: 1.4 },

      48: { midi: 64, durSteps: 1.4 },
      50: { midi: 67, durSteps: 1.4 },
      52: { midi: 72, durSteps: 1.4 },
      54: { midi: 76, durSteps: 1.5 },
      56: { midi: 74, durSteps: 1.5 },
      58: { midi: 71, durSteps: 1.3 },
    },
    kickSteps: [0, 8, 16, 24, 32, 40, 48, 56],
    woodblockSteps: [4, 12, 20, 28, 36, 44, 52, 59],
    hihatSteps: [
      2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 54, 58, 62,
    ],
  },

  "sneaky-troll": {
    // Classic tiptoeing sneaky meme pizzicato bass (A minor harmonic)
    bass: {
      0: 45,
      2: 48,
      4: 52,
      6: 53,
      8: 52,
      10: 51,
      12: 52,
      14: 48,
      16: 45,
      18: 48,
      20: 52,
      22: 57,
      24: 56,
      26: 55,
      28: 54,
      30: 53,
      32: 50,
      34: 53,
      36: 57,
      38: 53,
      40: 52,
      42: 56,
      44: 59,
      46: 56,
      48: 45,
      50: 40,
      52: 45,
      54: 48,
      56: 52,
      60: 40,
    },
    melody: {
      4: { midi: 69, durSteps: 1.1 },
      12: { midi: 76, durSteps: 1.1 },
      14: { midi: 75, durSteps: 1.1 },
      16: { midi: 76, durSteps: 1.3 },
      20: { midi: 72, durSteps: 1.2 },
      24: { midi: 71, durSteps: 1.2 },
      28: { midi: 69, durSteps: 1.4 },
      32: { midi: 74, durSteps: 1.4 },
      35: { midi: 72, durSteps: 1 },
      36: { midi: 69, durSteps: 1.4 },
      40: { midi: 68, durSteps: 1.3 },
      42: { midi: 71, durSteps: 1.2 },
      44: { midi: 76, durSteps: 1.4 },
      46: { midi: 74, durSteps: 1.1 },
      48: { midi: 72, durSteps: 1.2 },
      50: { midi: 71, durSteps: 1.2 },
      52: { midi: 69, durSteps: 1.6 },
      56: { midi: 68, durSteps: 1.5 },
    },
    kickSteps: [0, 16, 32, 48],
    woodblockSteps: [2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 54, 62],
    hihatSteps: [4, 12, 20, 28, 36, 44, 52, 58],
  },

  "meme-funk": {
    // Groovy slap-synth 8-bit meme funk bass (Dm7 -> G7 -> Bb -> A7)
    bass: {
      0: 38,
      3: 50,
      6: 41,
      8: 43,
      10: 45,
      14: 48,
      16: 43,
      19: 55,
      22: 45,
      24: 47,
      26: 50,
      30: 41,
      32: 46,
      35: 46,
      38: 48,
      40: 45,
      43: 45,
      46: 43,
      48: 38,
      51: 50,
      54: 48,
      56: 45,
      58: 43,
      60: 41,
      62: 40,
    },
    chords: {
      4: [62, 65, 69, 72],
      12: [62, 65, 69, 72],
      20: [62, 65, 67, 71],
      28: [62, 65, 67, 71],
      36: [62, 65, 70],
      44: [61, 64, 69],
      52: [62, 65, 69],
    },
    melody: {
      0: { midi: 69, durSteps: 1.5 },
      2: { midi: 72, durSteps: 1.5 },
      4: { midi: 74, durSteps: 2 },
      7: { midi: 72, durSteps: 1.4 },
      10: { midi: 69, durSteps: 1.5 },
      12: { midi: 67, durSteps: 1.4 },
      14: { midi: 65, durSteps: 1.4 },

      16: { midi: 67, durSteps: 1.5 },
      18: { midi: 71, durSteps: 1.5 },
      20: { midi: 74, durSteps: 1.5 },
      22: { midi: 77, durSteps: 1.5 },
      24: { midi: 76, durSteps: 1.5 },
      26: { midi: 74, durSteps: 1.5 },
      28: { midi: 71, durSteps: 2 },

      32: { midi: 74, durSteps: 1.5 },
      34: { midi: 77, durSteps: 1.5 },
      36: { midi: 81, durSteps: 1.5 },
      38: { midi: 79, durSteps: 1.5 },
      40: { midi: 76, durSteps: 1.5 },
      42: { midi: 73, durSteps: 1.5 },
      44: { midi: 69, durSteps: 1.5 },
      46: { midi: 70, durSteps: 1.4 },

      48: { midi: 74, durSteps: 1.4 },
      50: { midi: 72, durSteps: 1.4 },
      52: { midi: 69, durSteps: 1.4 },
      54: { midi: 65, durSteps: 1.4 },
      56: { midi: 67, durSteps: 1.5 },
      58: { midi: 69, durSteps: 1.6 },
    },
    kickSteps: [0, 6, 8, 16, 22, 24, 32, 38, 40, 48, 54, 56],
    woodblockSteps: [4, 12, 20, 28, 36, 44, 52],
    hihatSteps: [
      2, 4, 6, 10, 12, 14, 18, 20, 22, 26, 28, 30, 34, 36, 38, 42, 44, 46, 50,
      52, 54, 58, 60, 62,
    ],
    cowbellSteps: [2, 10, 18, 26, 34, 42, 50, 58],
  },
};

class MemeAudio {
  private ctx: AudioContext | null = null;
  public muted = false;
  private lastHoverAt = 0;

  // Home background music state
  private musicMasterGain: GainNode | null = null;
  private musicCompressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private musicSchedulerId: ReturnType<typeof setInterval> | null = null;
  private musicPlaying = false;
  private musicEnabled = true;
  private musicWaitingForGesture = false;
  private musicTrackIndex = 0;
  private musicStep = 0;
  private musicLoopCount = 0;
  private nextStepTime = 0;
  private musicHype = false;
  private musicListeners = new Set<() => void>();

  private notifyMusicListeners(): void {
    this.musicListeners.forEach((cb) => cb());
  }

  subscribeHomeMusic(cb: () => void): () => void {
    this.musicListeners.add(cb);
    return () => {
      this.musicListeners.delete(cb);
    };
  }

  getHomeMusicStatus(): HomeMusicStatus {
    return {
      playing: this.musicPlaying,
      enabled: this.musicEnabled,
      waitingForGesture: this.musicWaitingForGesture,
      trackIndex: this.musicTrackIndex,
      track: HOME_MUSIC_TRACKS[this.musicTrackIndex],
    };
  }

  private getOrCreateContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    const ctx = this.getOrCreateContext();
    if (!ctx) return null;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  private ensureMusicBus(ctx: AudioContext): GainNode {
    if (!this.musicCompressor) {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, ctx.currentTime);
      comp.knee.setValueAtTime(18, ctx.currentTime);
      comp.ratio.setValueAtTime(3.5, ctx.currentTime);
      comp.attack.setValueAtTime(0.006, ctx.currentTime);
      comp.release.setValueAtTime(0.14, ctx.currentTime);
      comp.connect(ctx.destination);
      this.musicCompressor = comp;
    }

    if (!this.musicMasterGain) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.connect(this.musicCompressor);
      this.musicMasterGain = gain;
    }

    return this.musicMasterGain;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  /* =========================================================
     HOME FUNNY MEME MUSIC ENGINE
     ========================================================= */
  startHomeMusic(fromUserGesture = false): boolean {
    if (typeof window === "undefined") return false;
    if (this.muted || !this.musicEnabled) {
      this.musicWaitingForGesture = false;
      this.notifyMusicListeners();
      return false;
    }

    const ctx = this.getOrCreateContext();
    if (!ctx) return false;

    const launchScheduler = () => {
      if (this.muted || !this.musicEnabled) return;
      if (this.musicPlaying) return;

      const bus = this.ensureMusicBus(ctx);
      const now = ctx.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), now);
      bus.gain.linearRampToValueAtTime(0.28, now + 0.25);

      this.musicPlaying = true;
      this.musicWaitingForGesture = false;
      this.nextStepTime = now + 0.06;

      if (this.musicSchedulerId) {
        clearInterval(this.musicSchedulerId);
      }
      this.musicSchedulerId = setInterval(() => this.scheduleMusicSteps(), 25);
      this.notifyMusicListeners();
    };

    if (ctx.state === "running") {
      launchScheduler();
      return true;
    }

    // Attempt resume (succeeds synchronously/immediately on a user gesture)
    this.musicWaitingForGesture = !fromUserGesture;
    this.notifyMusicListeners();

    ctx
      .resume()
      .then(() => {
        if (ctx.state === "running") {
          launchScheduler();
        }
      })
      .catch(() => {
        this.musicWaitingForGesture = true;
        this.notifyMusicListeners();
      });

    return false;
  }

  stopHomeMusic(): void {
    if (this.musicSchedulerId) {
      clearInterval(this.musicSchedulerId);
      this.musicSchedulerId = null;
    }

    if (this.ctx && this.musicMasterGain) {
      const now = this.ctx.currentTime;
      try {
        this.musicMasterGain.gain.cancelScheduledValues(now);
        this.musicMasterGain.gain.setValueAtTime(
          Math.max(0.0001, this.musicMasterGain.gain.value),
          now
        );
        this.musicMasterGain.gain.exponentialRampToValueAtTime(
          0.0001,
          now + 0.16
        );
      } catch {
        // ignore if context closed
      }
    }

    const wasChanged = this.musicPlaying || this.musicWaitingForGesture;
    this.musicPlaying = false;
    this.musicWaitingForGesture = false;
    if (wasChanged) {
      this.notifyMusicListeners();
    }
  }

  toggleHomeMusic(): boolean {
    if (this.musicPlaying) {
      this.musicEnabled = false;
      this.stopHomeMusic();
      this.notifyMusicListeners();
      return false;
    }

    // User explicitly wants music ON -> unmute if muted and start immediately
    this.muted = false;
    this.musicEnabled = true;
    this.startHomeMusic(true);
    return true;
  }

  nextHomeMusicTrack(): HomeMusicTrack {
    this.musicTrackIndex =
      (this.musicTrackIndex + 1) % HOME_MUSIC_TRACKS.length;
    this.musicStep = 0;
    this.musicLoopCount = 0;

    if (this.ctx && this.musicPlaying) {
      this.nextStepTime = this.ctx.currentTime + 0.05;
    } else {
      this.muted = false;
      this.musicEnabled = true;
      this.startHomeMusic(true);
    }

    this.notifyMusicListeners();
    return HOME_MUSIC_TRACKS[this.musicTrackIndex];
  }

  setHomeMusicHype(hype: boolean): void {
    this.musicHype = hype;
  }

  private scheduleMusicSteps(): void {
    if (!this.ctx || !this.musicPlaying || !this.musicMasterGain) return;
    if (this.ctx.state !== "running") return;

    const now = this.ctx.currentTime;
    // Prevent burst catch-up if tab was backgrounded
    if (this.nextStepTime < now - 0.15) {
      this.nextStepTime = now + 0.04;
    }

    const track = HOME_MUSIC_TRACKS[this.musicTrackIndex];
    const effectiveBpm = this.musicHype ? track.bpm * 1.07 : track.bpm;
    const stepDur = 60 / effectiveBpm / 4; // 16th-note duration

    while (this.nextStepTime < now + 0.12) {
      this.playMusicStep(
        this.ctx,
        this.musicMasterGain,
        track.id,
        this.musicStep,
        this.musicLoopCount,
        this.nextStepTime,
        stepDur
      );

      this.nextStepTime += stepDur;
      this.musicStep += 1;
      if (this.musicStep >= 64) {
        this.musicStep = 0;
        this.musicLoopCount += 1;
      }
    }
  }

  private playMusicStep(
    ctx: AudioContext,
    dest: GainNode,
    trackId: HomeMusicTrack["id"],
    step: number,
    loopCount: number,
    time: number,
    stepDur: number
  ): void {
    const pattern = TRACK_PATTERNS[trackId];
    const isSneaky = trackId === "sneaky-troll";
    const isFunk = trackId === "meme-funk";

    // 1. Bassline
    const bassMidi = pattern.bass[step];
    if (bassMidi !== undefined) {
      if (isSneaky) {
        this.synthPizzicato(ctx, dest, time, midiToFreq(bassMidi), stepDur * 1.4, 0.28);
      } else if (isFunk) {
        this.synthFunkBass(ctx, dest, time, midiToFreq(bassMidi), stepDur * 1.7);
      } else {
        this.synthTubaBass(ctx, dest, time, midiToFreq(bassMidi), stepDur * 1.9);
      }
    }

    // 2. Offbeat comedic chords
    const chord = pattern.chords?.[step];
    if (chord) {
      this.synthAccordionChord(
        ctx,
        dest,
        time,
        chord.map(midiToFreq),
        stepDur * (isFunk ? 1.2 : 1.05),
        isFunk ? 0.095 : 0.085
      );
    }

    // 3. Lead melody
    const note = pattern.melody[step];
    if (note) {
      const freq = midiToFreq(note.midi);
      const dur = stepDur * (note.durSteps ?? 1.2);
      if (isFunk) {
        this.synthChiptuneLead(ctx, dest, time, freq, dur, 0.16);
      } else {
        this.synthPizzicato(ctx, dest, time, freq, dur, isSneaky ? 0.18 : 0.22);
      }
    }

    // 4. Comedy percussion
    if (pattern.kickSteps.includes(step)) {
      this.synthComedyKick(ctx, dest, time, isSneaky ? 0.22 : 0.34);
    }
    if (pattern.woodblockSteps.includes(step)) {
      const high = step % 8 === 4 || step % 4 === 2;
      this.synthWoodblock(ctx, dest, time, high ? 960 : 720, isSneaky ? 0.13 : 0.16);
    }
    if (pattern.hihatSteps.includes(step)) {
      this.synthHiHat(ctx, dest, time, 0.045);
    }
    if (pattern.cowbellSteps?.includes(step)) {
      this.synthCowbell(ctx, dest, time, 0.08);
    }

    // 5. Hilarious meme turnaround accents (end of phrase, musical & funny!)
    const isEvenLoop = loopCount % 2 === 0;
    if (trackId === "goofy-meme") {
      if (isEvenLoop && step === 60) {
        this.synthSlideWhistle(ctx, dest, time, 520, 1280, stepDur * 3.1);
      } else if (!isEvenLoop) {
        if (step === 59) {
          this.synthBoing(ctx, dest, time, stepDur * 2.2);
        } else if (step === 61 || step === 63) {
          this.synthDuckKazoo(ctx, dest, time, step === 61 ? 392 : 440, stepDur * 1.1);
        }
      }
    } else if (trackId === "sneaky-troll") {
      if (isEvenLoop && (step === 59 || step === 62)) {
        this.synthDuckKazoo(ctx, dest, time, step === 59 ? 330 : 311, stepDur * 1.3);
      } else if (!isEvenLoop && step === 58) {
        this.synthSlideWhistle(ctx, dest, time, 920, 420, stepDur * 3.4);
      }
    } else if (trackId === "meme-funk") {
      if (isEvenLoop && step === 60) {
        this.synthBoing(ctx, dest, time, stepDur * 2.6);
      } else if (!isEvenLoop && step === 60) {
        this.synthSlideWhistle(ctx, dest, time, 460, 1180, stepDur * 2.8);
      }
    }
  }

  private synthTubaBass(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    dur: number
  ): void {
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    sub.type = "sine";

    // Slight comedic tuba scoop up on attack
    osc.frequency.setValueAtTime(freq * 0.93, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.028);
    sub.frequency.setValueAtTime(freq, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(520, time);
    filter.frequency.exponentialRampToValueAtTime(220, time + dur);
    filter.Q.setValueAtTime(1.8, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.32, time + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(time);
    sub.start(time);
    osc.stop(time + dur + 0.02);
    sub.stop(time + dur + 0.02);
  }

  private synthFunkBass(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    dur: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1400, time);
    filter.frequency.exponentialRampToValueAtTime(260, time + dur);
    filter.Q.setValueAtTime(4.2, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.26, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private synthPizzicato(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    dur: number,
    vol: number
  ): void {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const osc2Gain = ctx.createGain();

    osc1.type = "triangle";
    osc2.type = "sine";
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);
    osc2Gain.gain.setValueAtTime(0.28, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, time + Math.max(0.09, dur));

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(dest);

    const stopAt = time + Math.max(0.11, dur + 0.02);
    osc1.start(time);
    osc2.start(time);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  private synthChiptuneLead(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    dur: number,
    vol: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "square";
    osc.frequency.setValueAtTime(freq, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, time);
    filter.frequency.exponentialRampToValueAtTime(900, time + dur);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private synthAccordionChord(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freqs: number[],
    dur: number,
    vol: number
  ): void {
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1150, time);
    filter.Q.setValueAtTime(1.1, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    filter.connect(gain);
    gain.connect(dest);

    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    });
  }

  private synthComedyKick(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    vol: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(48, time + 0.085);

    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.12);
  }

  private synthWoodblock(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    vol: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, time + 0.045);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.055);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.065);
  }

  private synthHiHat(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    vol: number
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(6800, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.038);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(time);
    src.stop(time + 0.045);
  }

  private synthCowbell(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    vol: number
  ): void {
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    o1.type = "square";
    o2.type = "square";
    o1.frequency.setValueAtTime(545, time);
    o2.frequency.setValueAtTime(815, time);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, time);
    filter.Q.setValueAtTime(2.4, time);

    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.07);

    o1.connect(filter);
    o2.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    o1.start(time);
    o2.start(time);
    o1.stop(time + 0.08);
    o2.stop(time + 0.08);
  }

  private synthSlideWhistle(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    fromFreq: number,
    toFreq: number,
    dur: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(fromFreq, time);
    osc.frequency.exponentialRampToValueAtTime(toFreq, time + dur * 0.85);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.14, time + 0.025);
    gain.gain.setValueAtTime(0.13, time + dur * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private synthBoing(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    dur: number
  ): void {
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(190, time);
    osc.frequency.exponentialRampToValueAtTime(520, time + dur * 0.75);

    // Classic cartoon spring wobble
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(24, time);
    lfoGain.gain.setValueAtTime(55, time);
    lfoGain.gain.exponentialRampToValueAtTime(10, time + dur);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.22, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(dest);

    osc.start(time);
    lfo.start(time);
    osc.stop(time + dur + 0.02);
    lfo.stop(time + dur + 0.02);
  }

  private synthDuckKazoo(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    dur: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq * 1.12, time);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.88, time + dur);

    // Nasal quack formant sweep
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1600, time);
    filter.frequency.exponentialRampToValueAtTime(780, time + dur);
    filter.Q.setValueAtTime(4.5, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.24, time + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  /* =========================================================
     GAME SOUND EFFECTS (ORIGINAL)
     ========================================================= */
  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopHomeMusic();
    }
    this.notifyMusicListeners();
    return this.muted;
  }

  playHover(): void {
    if (typeof performance === "undefined") return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 90) return;
    this.lastHoverAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    const base = 360 + Math.random() * 140;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.55, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playClickPop(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.07);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playStartExplosion(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bass.type = "sine";
    bass.frequency.setValueAtTime(140, now);
    bass.frequency.exponentialRampToValueAtTime(36, now + 0.38);
    bassGain.gain.setValueAtTime(0.36, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    bass.connect(bassGain);
    bassGain.connect(ctx.destination);
    bass.start(now);
    bass.stop(now + 0.44);

    const notes = [330, 440, 554.37, 659.25, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  playVideoStart(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 660].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  playRecordScratch(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.24);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.34);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1200, now);
    filter.Q.setValueAtTime(2.5, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  playCorrect(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const t = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  playWrong(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const slides = [
      { f1: 311.13, f2: 293.66, t: 0, d: 0.22 },
      { f1: 277.18, f2: 261.63, t: 0.23, d: 0.22 },
      { f1: 246.94, f2: 196.0, t: 0.46, d: 0.42 },
    ];

    slides.forEach(({ f1, f2, t, d }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f1, now + t);
      osc.frequency.linearRampToValueAtTime(f2, now + t + d);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, now + t);

      gain.gain.setValueAtTime(0.14, now + t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  }

  playEndFanfare(score: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (score >= 5) {
      const notes = [523.25, 659.25, 783.99, 659.25, 1046.5];
      const times = [0, 0.11, 0.22, 0.34, 0.46];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + times[i];
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.4);
      });
    } else {
      this.playWrong();
    }
  }
}

export const memeAudio = new MemeAudio();
