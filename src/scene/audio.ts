/**
 * Procedural horror ambient sound generator using Web Audio API.
 * Synthesizes deep low sub-bass drone, eerie nocturnal wind gusts,
 * distant wood creaks, and subtle stone footsteps.
 */

class HorrorAudioEngine {
  private ctx: AudioContext | null = null;
  private isInitialized = false;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private creakTimer: number | null = null;
  private lastStepTime = 0;

  public init() {
    if (this.isInitialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.startDrone();
      this.startWind();
      this.scheduleCreaks();

      this.isInitialized = true;
    } catch {
      // Ignore audio context errors if blocked
    }
  }

  private startDrone() {
    if (!this.ctx || !this.masterGain) return;

    // Deep 48Hz and 55Hz sub-bass oscillators with subtle detune for eerie horror tension
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const droneGain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(46.0, this.ctx.currentTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(53.5, this.ctx.currentTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(110, this.ctx.currentTime);

    droneGain.gain.setValueAtTime(0.22, this.ctx.currentTime);

    // LFO to slowly modulate drone filter for breathing horror effect
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(0.08, this.ctx.currentTime);
    lfoGain.gain.setValueAtTime(35, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(this.masterGain);

    osc1.start();
    osc2.start();
    this.droneGain = droneGain;
  }

  private startWind() {
    if (!this.ctx || !this.masterGain) return;

    // Pink/Brown noise generator for atmospheric night wind
    const bufferSize = this.ctx.sampleRate * 4;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Resonant bandpass filter for whistling wind through jharokha cracks
    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(240, this.ctx.currentTime);
    bandpass.Q.setValueAtTime(3.5, this.ctx.currentTime);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.12, this.ctx.currentTime);

    // Wind LFO
    const windLFO = this.ctx.createOscillator();
    windLFO.frequency.setValueAtTime(0.12, this.ctx.currentTime);
    const windLFOGain = this.ctx.createGain();
    windLFOGain.gain.setValueAtTime(140, this.ctx.currentTime);
    windLFO.connect(windLFOGain);
    windLFOGain.connect(bandpass.frequency);
    windLFO.start();

    whiteNoise.connect(bandpass);
    bandpass.connect(windGain);
    windGain.connect(this.masterGain);

    whiteNoise.start();
    this.windGain = windGain;
  }

  private scheduleCreaks() {
    const triggerNextCreak = () => {
      const delay = 7000 + Math.random() * 14000;
      this.creakTimer = window.setTimeout(() => {
        this.playDistantWoodCreak();
        triggerNextCreak();
      }, delay);
    };
    triggerNextCreak();
  }

  private lastHeartbeatTime = 0;
  private lastEMFTime = 0;

  public playHeartbeat(bpm = 90) {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = performance.now();
    const interval = (60 / Math.max(50, Math.min(180, bpm))) * 1000;
    if (now - this.lastHeartbeatTime < interval) return;
    this.lastHeartbeatTime = now;

    try {
      // Dual thud: Lub-Dub
      const playThud = (timeOffset: number, freq: number, gainVal: number) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sine';
        const startT = this.ctx.currentTime + timeOffset;
        osc.frequency.setValueAtTime(freq, startT);
        osc.frequency.exponentialRampToValueAtTime(30, startT + 0.12);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(90, startT);

        gain.gain.setValueAtTime(0.001, startT);
        gain.gain.linearRampToValueAtTime(gainVal, startT + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startT + 0.14);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(startT);
        osc.stop(startT + 0.16);
      };

      playThud(0, 58, 0.22);
      playThud(0.12, 48, 0.16);
    } catch {
      // Ignored
    }
  }

  public playGhostGrowl() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      const startT = this.ctx.currentTime;
      osc.frequency.setValueAtTime(55, startT);
      osc.frequency.linearRampToValueAtTime(38, startT + 1.0);
      osc.frequency.linearRampToValueAtTime(62, startT + 2.0);

      osc2.frequency.setValueAtTime(45, startT);
      osc2.frequency.linearRampToValueAtTime(32, startT + 1.2);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(220, startT);
      filter.Q.setValueAtTime(3.5, startT);

      gain.gain.setValueAtTime(0.001, startT);
      gain.gain.linearRampToValueAtTime(0.24, startT + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, startT + 2.2);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startT);
      osc2.start(startT);
      osc.stop(startT + 2.4);
      osc2.stop(startT + 2.4);
    } catch {
      // Ignored
    }
  }

  private lastClawTime = 0;
  public playClawScrape() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = performance.now();
    if (now - this.lastClawTime < 280) return;
    this.lastClawTime = now;

    try {
      // High frequency click & friction scratch
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      const startT = this.ctx.currentTime;
      osc.frequency.setValueAtTime(1200 + Math.random() * 400, startT);
      osc.frequency.exponentialRampToValueAtTime(350, startT + 0.08);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, startT);
      filter.Q.setValueAtTime(6.0, startT);

      gain.gain.setValueAtTime(0.08, startT);
      gain.gain.exponentialRampToValueAtTime(0.001, startT + 0.09);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startT);
      osc.stop(startT + 0.1);
    } catch {
      // Ignored
    }
  }

  public playBeastHowl() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      const startT = this.ctx.currentTime;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, startT);
      osc.frequency.exponentialRampToValueAtTime(280, startT + 0.8);
      osc.frequency.linearRampToValueAtTime(95, startT + 2.5);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(115, startT);
      osc2.frequency.exponentialRampToValueAtTime(290, startT + 0.8);
      osc2.frequency.linearRampToValueAtTime(90, startT + 2.5);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(380, startT);
      filter.Q.setValueAtTime(4.0, startT);

      gain.gain.setValueAtTime(0.001, startT);
      gain.gain.linearRampToValueAtTime(0.3, startT + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.001, startT + 2.6);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startT);
      osc2.start(startT);
      osc.stop(startT + 2.8);
      osc2.stop(startT + 2.8);
    } catch {
      // Ignored
    }
  }

  public playEMFBeep(level: number) {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running' || level <= 0) return;
    const now = performance.now();
    const minDelay = Math.max(80, 700 - level * 120);
    if (now - this.lastEMFTime < minDelay) return;
    this.lastEMFTime = now;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      const baseFreq = 880 + level * 280;
      osc.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    } catch {
      // Ignored
    }
  }

  public playFlashlightClick() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1400, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.03);

      gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.035);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.04);
    } catch {
      // Ignored
    }
  }

  public playGhostScreech() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      const startT = this.ctx.currentTime;
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(320, startT);
      osc1.frequency.linearRampToValueAtTime(120, startT + 1.5);

      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(328, startT);
      osc2.frequency.linearRampToValueAtTime(115, startT + 1.5);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, startT);

      gain.gain.setValueAtTime(0.001, startT);
      gain.gain.linearRampToValueAtTime(0.28, startT + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, startT + 1.8);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(startT);
      osc2.start(startT);
      osc1.stop(startT + 2.0);
      osc2.stop(startT + 2.0);
    } catch {
      // Ignored
    }
  }

  public playFaintWhisper() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      // Breathy white noise bandpass filtered with subtle pitch bend
      const bufferSize = this.ctx.sampleRate * 1.5;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(450, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(750, this.ctx.currentTime + 0.8);
      filter.frequency.exponentialRampToValueAtTime(320, this.ctx.currentTime + 1.4);
      filter.Q.setValueAtTime(8.0, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.045, this.ctx.currentTime + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.4);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      whiteNoise.start();
      whiteNoise.stop(this.ctx.currentTime + 1.5);
    } catch {
      // Ignored
    }
  }

  public playDistantWoodCreak() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      const startFreq = 70 + Math.random() * 40;
      osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(startFreq + (Math.random() - 0.5) * 30, this.ctx.currentTime + 1.2);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(320, this.ctx.currentTime);
      filter.Q.setValueAtTime(5.0, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.06, this.ctx.currentTime + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 1.5);
    } catch {
      // Ignored
    }
  }

  public playFootstep() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = performance.now();
    if (now - this.lastStepTime < 400) return; // Debounce footsteps
    this.lastStepTime = now;

    try {
      // Low thud on cracked stone floor
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(75 + Math.random() * 15, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(35, this.ctx.currentTime + 0.12);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(140, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.07, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.14);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.15);
    } catch {
      // Ignored
    }
  }

  /**
   * Played upon first entering the palace: low supernatural rumble,
   * subtle whispers, and an eerie environmental creak.
   */
  public playSupernaturalEntranceCreak() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;

      // Low atmospheric rumble
      const rumbleOsc = this.ctx.createOscillator();
      const rumbleGain = this.ctx.createGain();
      const rumbleFilter = this.ctx.createBiquadFilter();

      rumbleOsc.type = 'sawtooth';
      rumbleOsc.frequency.setValueAtTime(38, now);
      rumbleOsc.frequency.exponentialRampToValueAtTime(28, now + 3.0);

      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.setValueAtTime(80, now);

      rumbleGain.gain.setValueAtTime(0.001, now);
      rumbleGain.gain.linearRampToValueAtTime(0.25, now + 0.8);
      rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);

      rumbleOsc.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(this.masterGain);

      rumbleOsc.start(now);
      rumbleOsc.stop(now + 3.3);

      // Eerie slow environmental creak
      this.playDistantWoodCreak();
      setTimeout(() => this.playFaintWhisper(), 900);
    } catch {
      // Ignored
    }
  }

  /**
   * Played when the required objective is discovered:
   * Triggers "GHOST ACTIVATED" with a sudden dissonant orchestral stab and heart lurch.
   */
  public playGhostActivatedStinger() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;

      // Dissonant minor tritone stabs
      [110, 155.56, 220, 311.13].forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.7, now + 1.8);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800 + idx * 200, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + 2.3);
      });

      // Monster snarl underneath stinger
      this.playGhostGrowl();
    } catch {
      // Ignored
    }
  }

  /**
   * Played when a clue/objective item is collected by the player
   */
  public playItemCollected() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, i) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        const startT = now + i * 0.06;
        osc.frequency.setValueAtTime(freq, startT);

        gain.gain.setValueAtTime(0.001, startT);
        gain.gain.linearRampToValueAtTime(0.12, startT + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startT + 0.3);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(startT);
        osc.stop(startT + 0.32);
      });
    } catch {
      // Ignored
    }
  }

  /**
   * Played when the ghost catches the player and 1 Forgiveness Key is consumed (3 -> 2 -> 1 -> 0)
   */
  public playKeyConsumed() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      // Heavy dark sub thud + eerie reverse chime
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 1.2);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 1.8);

      this.playGhostScreech();
    } catch {
      // Ignored
    }
  }

  /**
   * Played when Level is successfully completed
   */
  public playLevelComplete() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      // Majestic mysterious ancient chime sequence
      const notes = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'triangle';
        const startT = now + idx * 0.12;
        osc.frequency.setValueAtTime(freq, startT);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1200, startT);

        gain.gain.setValueAtTime(0.001, startT);
        gain.gain.linearRampToValueAtTime(0.14, startT + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, startT + 1.8);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(startT);
        osc.stop(startT + 2.0);
      });
    } catch {
      // Ignored
    }
  }

  /**
   * Supernatural Defense Tool: Spirit Flashlight Stun Beam
   */
  public playSpiritFlashlightStun() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      // High-energy ionization surge
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(1600, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.7);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, now);
      filter.Q.setValueAtTime(5.0, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.85);

      // Stun crackle sizzle
      setTimeout(() => this.playGhostScreech(), 80);
    } catch {
      // Ignored
    }
  }

  /**
   * Supernatural Defense Tool: Protection Talisman Warding Aura
   */
  public playTalismanAura() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      // Celestial harmonic choir resonance (Major chord shimmer)
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq + Math.sin(idx) * 8, now + 2.5);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + 3.0);
      });
    } catch {
      // Ignored
    }
  }

  /**
   * Supernatural Defense Tool: Holy Light Radiant Blast
   */
  public playHolyLightBlast() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      // Explosive radiant burst + low holy thunder
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(80, now);
      osc1.frequency.exponentialRampToValueAtTime(45, now + 1.2);

      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(880, now);
      osc2.frequency.exponentialRampToValueAtTime(110, now + 0.9);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.35, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.7);
      osc2.stop(now + 1.7);
    } catch {
      // Ignored
    }
  }

  /**
   * Supernatural Defense Tool: Barrier Orb Projection
   */
  public playBarrierOrbActivate() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      // Resonant forcefield harmonic ring
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(960, now + 0.3);
      osc.frequency.setValueAtTime(640, now + 0.3);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(640, now);
      filter.Q.setValueAtTime(8.0, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 2.0);
    } catch {
      // Ignored
    }
  }

  /**
   * Supernatural Defense Tool: Barrier Block Collision
   */
  public playBarrierBlocked() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(750, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.15);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.2);
    } catch {
      // Ignored
    }
  }

  /**
   * Supernatural Defense Tool: Spirit Bell Occult Chime
   */
  public playSpiritBellChime() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      // Resonant Tibetan singing bowl / ancient temple brass bell harmonics
      [880.0, 1760.0, 2640.0, 3520.0].forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 6, now);

        const decay = 2.4 - idx * 0.4;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14 / (idx + 1), now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + decay + 0.2);
      });
    } catch {
      // Ignored
    }
  }

  /**
   * Supernatural Defense Tool: Spirit Detector Radar Pulse
   */
  public playSpiritDetectorPulse(proximityRatio: number) {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      const freq = 600 + proximityRatio * 800;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // Ignored
    }
  }

  /**
   * Cooldown recovered sound indicator
   */
  public playToolRecharged() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.22);
    } catch {
      // Ignored
    }
  }

  public setMasterVolume(vol: number) {
    if (!this.ctx || !this.masterGain) return;
    const clamped = Math.max(0, Math.min(1, vol));
    this.masterGain.gain.setValueAtTime(clamped * 0.5, this.ctx.currentTime);
  }

  public dispose() {
    if (this.creakTimer) {
      clearTimeout(this.creakTimer);
      this.creakTimer = null;
    }
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }
}

export const horrorAudio = new HorrorAudioEngine();
