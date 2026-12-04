class SoundEngine64 {
  constructor() {
    this.ctx = null;
    this.volume = 0.7;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  applySettings({ soundVolume, musicEnabled, sfxEnabled }) {
    if (typeof soundVolume === 'number') this.volume = soundVolume;
    if (typeof musicEnabled === 'boolean') this.musicEnabled = musicEnabled;
    if (typeof sfxEnabled === 'boolean') this.sfxEnabled = sfxEnabled;
    if (!this.musicEnabled) this.stopBgm();
  }

  tone(freq, duration, type = 'square', gainScale = 0.2, slideTo = null) {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    const peak = Math.max(0.001, this.volume * gainScale);
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playJump(isDouble = false) {
    this.tone(isDouble ? 420 : 260, 0.13, 'triangle', 0.25, isDouble ? 740 : 520);
  }

  playSlash() {
    this.tone(580, 0.09, 'sawtooth', 0.22, 130);
    setTimeout(() => this.tone(240, 0.06, 'square', 0.12, 95), 25);
  }

  playRoll() {
    this.tone(220, 0.12, 'sine', 0.18, 90);
  }

  playCoin() {
    this.tone(880, 0.07, 'square', 0.18);
    setTimeout(() => this.tone(1320, 0.12, 'square', 0.18), 55);
  }

  playCell() {
    this.tone(520, 0.08, 'triangle', 0.22, 980);
    setTimeout(() => this.tone(1040, 0.16, 'sine', 0.22, 1560), 60);
  }

  playHit(crit = false) {
    this.tone(crit ? 190 : 150, 0.14, 'sawtooth', crit ? 0.34 : 0.24, 55);
    if (crit) setTimeout(() => this.tone(740, 0.12, 'square', 0.22, 1180), 30);
  }

  playHurt() {
    this.tone(180, 0.22, 'sawtooth', 0.32, 60);
  }

  playWarCry() {
    this.tone(130, 0.38, 'sawtooth', 0.32, 480);
    setTimeout(() => this.tone(320, 0.32, 'triangle', 0.26, 90), 80);
  }

  playLevelUp() {
    const notes = [440, 554, 659, 880];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.18, 'triangle', 0.24), i * 95));
  }

  playStageClear() {
    const notes = [392, 523, 659, 784, 1046];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.2, 'square', 0.18), i * 90));
  }

  playDeath() {
    const notes = [293, 261, 220, 146];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.34, 'sawtooth', 0.25, n * 0.85), i * 190));
  }

  startBgm(stageIndex = 0) {
    this.stopBgm();
    if (!this.musicEnabled) return;
    this.ensureContext();

    // Escalas goticas sombrias inspiradas em Dead Cells (D menor / F# menor / E frigio)
    const bassLines = [
      [146.8, 146.8, 174.6, 130.8, 146.8, 164.8, 130.8, 110.0],
      [123.5, 123.5, 146.8, 110.0, 123.5, 164.8, 146.8, 98.0],
      [164.8, 174.6, 196.0, 164.8, 220.0, 196.0, 174.6, 146.8]
    ];
    const leadLines = [
      [293.7, 0, 349.2, 329.6, 293.7, 440.0, 392.0, 329.6],
      [246.9, 293.7, 0, 329.6, 369.9, 329.6, 293.7, 220.0],
      [329.6, 349.2, 440.0, 493.8, 440.0, 392.0, 349.2, 329.6]
    ];

    const idx = stageIndex % bassLines.length;
    this.bgmStep = 0;

    this.bgmTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const step = this.bgmStep % 8;
      const bFreq = bassLines[idx][step];
      const lFreq = leadLines[idx][step];

      this.playBgmVoice(bFreq, 0.24, 'triangle', 0.08);
      if (lFreq > 0 && this.bgmStep % 2 === 0) {
        this.playBgmVoice(lFreq, 0.20, 'square', 0.045);
      }
      this.bgmStep++;
    }, 280);
  }

  playBgmVoice(freq, dur, type, scale) {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(Math.max(0.001, this.volume * scale), now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

window.soundEngine = new SoundEngine64();
