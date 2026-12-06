// Procedural 90s Mechanical & Retro WebAudio Sound Synthesizer (0 KB external audio assets!)

const SFX_STORAGE_KEY = 'win98_sfx_enabled_v1';
const BGM_STORAGE_KEY = 'win98_bgm_enabled_v1';

let audioCtx = null;
let sfxEnabled = (() => {
  try {
    const saved = localStorage.getItem(SFX_STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
})();

let bgmEnabled = (() => {
  try {
    const saved = localStorage.getItem(BGM_STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
})();

// Ambient lo-fi Rhodes + felt-piano engine state
let bgmRunning = false;
let bgmMasterGain = null;
let bgmRainNode = null;
let bgmChordTimer = null;
let bgmMelodyTimer = null;
let bgmChordIdx = 0;
const bgmListeners = new Set();

function notifyBgmListeners() {
  bgmListeners.forEach((fn) => fn(bgmEnabled && bgmRunning));
}

export function subscribeBgmState(fn) {
  bgmListeners.add(fn);
  return () => bgmListeners.delete(fn);
}

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSfxEnabled() {
  return sfxEnabled;
}

export function setSfxEnabled(next) {
  sfxEnabled = Boolean(next);
  try {
    localStorage.setItem(SFX_STORAGE_KEY, String(sfxEnabled));
  } catch {
    // ignore storage errors
  }
}

// 1. Tactile mechanical desk lamp toggle click
export function playLampSwitch(toNight) {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Crisp metallic snap (filtered short noise burst)
  const bufSize = Math.floor(ctx.sampleRate * 0.032);
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.22));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(toNight ? 2100 : 2700, now);
  filter.Q.setValueAtTime(1.8, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(now);

  // Subtle plastic/brass body thud
  const osc = ctx.createOscillator();
  const oGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(toNight ? 210 : 280, now);
  osc.frequency.exponentialRampToValueAtTime(75, now + 0.045);
  oGain.gain.setValueAtTime(0.14, now);
  oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
  osc.connect(oGain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

// 2. Classic 90s PC Tower Power-On: button click + CRT degauss hum + BIOS POST beep + warm retro chime
export function playPcPowerOn() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // (a) Physical power button thump
  const btnOsc = ctx.createOscillator();
  const btnGain = ctx.createGain();
  btnOsc.type = 'sine';
  btnOsc.frequency.setValueAtTime(165, now);
  btnOsc.frequency.exponentialRampToValueAtTime(52, now + 0.06);
  btnGain.gain.setValueAtTime(0.2, now);
  btnGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
  btnOsc.connect(btnGain).connect(ctx.destination);
  btnOsc.start(now);
  btnOsc.stop(now + 0.07);

  // (b) Subtle CRT degauss hum
  const hum = ctx.createOscillator();
  const humGain = ctx.createGain();
  hum.type = 'sine';
  hum.frequency.setValueAtTime(62, now + 0.03);
  hum.frequency.exponentialRampToValueAtTime(50, now + 0.42);
  humGain.gain.setValueAtTime(0.001, now + 0.03);
  humGain.gain.linearRampToValueAtTime(0.09, now + 0.09);
  humGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
  hum.connect(humGain).connect(ctx.destination);
  hum.start(now + 0.03);
  hum.stop(now + 0.46);

  // (c) Iconic BIOS POST single short beep at t + 0.42s
  const beep = ctx.createOscillator();
  const beepGain = ctx.createGain();
  beep.type = 'square';
  const beepFilter = ctx.createBiquadFilter();
  beepFilter.type = 'lowpass';
  beepFilter.frequency.setValueAtTime(2200, now + 0.42);
  beep.frequency.setValueAtTime(980, now + 0.42);
  beepGain.gain.setValueAtTime(0.065, now + 0.42);
  beepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
  beep.connect(beepFilter).connect(beepGain).connect(ctx.destination);
  beep.start(now + 0.42);
  beep.stop(now + 0.56);

  // (d) Warm nostalgic 4-note Win98-inspired chime when Desktop appears (t + 1.92s)
  const notes = [
    { freq: 523.25, t: 1.92, dur: 0.42 }, // C5
    { freq: 783.99, t: 2.08, dur: 0.46 }, // G5
    { freq: 880.0, t: 2.24, dur: 0.52 },  // A5
    { freq: 1174.66, t: 2.42, dur: 0.72 }, // D6
  ];
  notes.forEach(({ freq, t, dur }) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, now + t);
    g.gain.setValueAtTime(0.001, now + t);
    g.gain.linearRampToValueAtTime(0.07, now + t + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0008, now + t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(now + t);
    o.stop(now + t + dur + 0.02);
  });
}

// 3. Classic CRT high-voltage discharge power-off swoop
export function playPcPowerOff() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1950, now);
  osc.frequency.exponentialRampToValueAtTime(95, now + 0.34);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.38);
}

// 4. Soft office chair swivel caster sound
export function playChairSpin() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const bufSize = Math.floor(ctx.sampleRate * 0.14);
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    const env = Math.sin((i / bufSize) * Math.PI);
    ch[i] = (Math.random() * 2 - 1) * env;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(420, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(now);
}

// 5. Crisp subtle UI / focus click
export function playUiClick() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1100, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);
  gain.gain.setValueAtTime(0.075, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.03);
}

// =========================================================================
// 6. Gentle Generative Ambient Lo-Fi Rhodes & Felt-Piano Soundscape
//    (Weighted-random lush chords + sparse gentle motifs + soft distant rain)
// =========================================================================
const AMBIENT_CHORDS = [
  [174.61, 220.0, 261.63, 329.63, 392.0],  // 0: Fmaj9  (F3 A3 C4 E4 G4)
  [146.83, 220.0, 261.63, 329.63, 349.23], // 1: Dm9    (D3 A3 C4 E4 F4)
  [116.54, 174.61, 220.0, 293.66, 349.23], // 2: Bbmaj7 (Bb2 F3 A3 D4 F4)
  [130.81, 196.0, 220.0, 293.66, 329.63],  // 3: C6/9   (C3 G3 A3 D4 E4)
  [164.81, 196.0, 261.63, 329.63, 392.0],  // 4: Am7/E  (E3 G3 C4 E4 G4)
  [196.0, 233.08, 293.66, 349.23, 440.0],  // 5: Gm9    (G3 Bb3 D4 F4 A4)
];

// Smooth harmonic transition table so chords evolve organically & never repeat mechanically
const CHORD_TRANSITIONS = [
  [1, 2, 4, 3], // from Fmaj9
  [2, 5, 3, 0], // from Dm9
  [3, 0, 5, 1], // from Bbmaj7
  [0, 1, 4, 2], // from C6/9
  [1, 2, 5, 0], // from Am7/E
  [3, 0, 1, 2], // from Gm9
];

const MELODY_POOL = [
  349.23, // F4
  392.0,  // G4
  440.0,  // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  698.46, // F5
  783.99, // G5
];

export function isBgmEnabled() {
  return bgmEnabled;
}

export function isBgmPlaying() {
  return bgmEnabled && bgmRunning;
}

export function startAmbientBgm() {
  if (!bgmEnabled || bgmRunning) return;
  const ctx = getCtx();
  if (!ctx) return;

  bgmRunning = true;
  const now = ctx.currentTime;

  // Soft, velvety master bus with warm lowpass + spacious dreamy echo
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(0.32, now + 3.0);

  const warmFilter = ctx.createBiquadFilter();
  warmFilter.type = 'lowpass';
  warmFilter.frequency.setValueAtTime(1320, now);
  warmFilter.Q.setValueAtTime(0.55, now);

  const delay = ctx.createDelay(1.0);
  delay.delayTime.setValueAtTime(0.46, now);
  const delayFeedback = ctx.createGain();
  delayFeedback.gain.setValueAtTime(0.34, now);
  const delayWet = ctx.createGain();
  delayWet.gain.setValueAtTime(0.3, now);

  warmFilter.connect(master);
  warmFilter.connect(delay);
  delay.connect(delayFeedback);
  delayFeedback.connect(delay);
  delay.connect(delayWet);
  delayWet.connect(master);
  master.connect(ctx.destination);
  bgmMasterGain = master;

  // Ultra-soft cozy distant rain / analog vinyl warmth
  const rainLen = ctx.sampleRate * 3;
  const rainBuf = ctx.createBuffer(1, rainLen, ctx.sampleRate);
  const rData = rainBuf.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < rainLen; i++) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.025 * white) / 1.025;
    rData[i] = lastOut * 2.0;
  }
  const rainSrc = ctx.createBufferSource();
  rainSrc.buffer = rainBuf;
  rainSrc.loop = true;
  const rainFilter = ctx.createBiquadFilter();
  rainFilter.type = 'lowpass';
  rainFilter.frequency.setValueAtTime(420, now);
  const rainGain = ctx.createGain();
  rainGain.gain.setValueAtTime(0.016, now);
  rainSrc.connect(rainFilter).connect(rainGain).connect(master);
  rainSrc.start(now);
  bgmRainNode = rainSrc;

  // Pick a random starting chord on each visit
  bgmChordIdx = Math.floor(Math.random() * AMBIENT_CHORDS.length);

  // Generative warm Rhodes-style chord voice with randomized gentle roll & duration
  const playWarmChord = () => {
    if (!bgmRunning || !audioCtx) return;
    const t0 = audioCtx.currentTime;
    const chord = AMBIENT_CHORDS[bgmChordIdx % AMBIENT_CHORDS.length];
    const nextChoices = CHORD_TRANSITIONS[bgmChordIdx % CHORD_TRANSITIONS.length];
    bgmChordIdx = nextChoices[Math.floor(Math.random() * nextChoices.length)];

    const reverseRoll = Math.random() < 0.25;
    const rollStep = 0.08 + Math.random() * 0.1;
    const dur = 5.8 + Math.random() * 2.2;

    chord.forEach((freq, idx) => {
      // Occasionally drop one upper extension for airy breathing room
      if (idx >= 3 && Math.random() < 0.22) return;
      const order = reverseRoll ? chord.length - 1 - idx : idx;
      const start = t0 + order * rollStep;

      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 1.0016, start);

      const g2 = audioCtx.createGain();
      g2.gain.setValueAtTime(0.14, start);

      const peak = idx === 0 ? 0.04 : 0.026;
      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.linearRampToValueAtTime(peak, start + 0.72);
      noteGain.gain.exponentialRampToValueAtTime(peak * 0.42, start + dur * 0.52);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc1.connect(noteGain);
      osc2.connect(g2).connect(noteGain);
      noteGain.connect(warmFilter);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + dur + 0.1);
      osc2.stop(start + dur + 0.1);
    });

    const nextWaitMs = Math.round((dur - 0.35 + Math.random() * 1.4) * 1000);
    bgmChordTimer = setTimeout(playWarmChord, nextWaitMs);
  };

  // Sparse, dreamy generative felt-piano / music-box 1–3 note phrases
  const playFloatingPhrase = () => {
    if (!bgmRunning || !audioCtx) return;
    const t0 = audioCtx.currentTime;
    const phraseLen = Math.random() < 0.5 ? 1 : Math.random() < 0.78 ? 2 : 3;
    let noteIdx = Math.floor(Math.random() * MELODY_POOL.length);

    for (let step = 0; step < phraseLen; step++) {
      const start = t0 + step * (0.48 + Math.random() * 0.35);
      const freq = MELODY_POOL[noteIdx];
      const dur = 2.6 + Math.random() * 1.8;

      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const peak = 0.02 + Math.random() * 0.014;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(peak, start + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(g).connect(warmFilter);
      osc.start(start);
      osc.stop(start + dur + 0.06);

      // Gentle stepwise movement up or down the pentatonic scale
      const delta = Math.random() < 0.5 ? -1 : 1;
      noteIdx = Math.max(0, Math.min(MELODY_POOL.length - 1, noteIdx + delta));
    }

    const nextGap = 2400 + Math.random() * 3200;
    bgmMelodyTimer = setTimeout(playFloatingPhrase, nextGap);
  };

  playWarmChord();
  bgmMelodyTimer = setTimeout(playFloatingPhrase, 2200);
  notifyBgmListeners();
}

export function stopAmbientBgm() {
  if (!bgmRunning) return;
  bgmRunning = false;
  if (bgmChordTimer) {
    clearTimeout(bgmChordTimer);
    bgmChordTimer = null;
  }
  if (bgmMelodyTimer) {
    clearTimeout(bgmMelodyTimer);
    bgmMelodyTimer = null;
  }
  const master = bgmMasterGain;
  const rain = bgmRainNode;
  bgmMasterGain = null;
  bgmRainNode = null;

  if (master && audioCtx) {
    const now = audioCtx.currentTime;
    try {
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      setTimeout(() => {
        try {
          rain?.stop();
          master.disconnect();
        } catch {
          // ignore already stopped
        }
      }, 720);
    } catch {
      try {
        rain?.stop();
      } catch {
        // ignore
      }
    }
  }
  notifyBgmListeners();
}

export function setBgmEnabled(next) {
  bgmEnabled = Boolean(next);
  try {
    localStorage.setItem(BGM_STORAGE_KEY, String(bgmEnabled));
  } catch {
    // ignore storage errors
  }
  if (bgmEnabled) {
    startAmbientBgm();
  } else {
    stopAmbientBgm();
  }
}

// Called when user starts playing YouTube Music on the 90s Laptop so tracks never clash
export function pauseAmbientForExternalMusic() {
  if (bgmRunning) {
    stopAmbientBgm();
  }
}

// 7. Classic Nokia 8-bit Snake chiptune SFX (eat, bonus bug, game over)
export function playSnakeEat() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(580, now);
  osc.frequency.setValueAtTime(860, now + 0.045);
  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

export function playSnakeBonus() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now + i * 0.055);
    gain.gain.setValueAtTime(0.05, now + i * 0.055);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.08);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.055);
    osc.stop(now + i * 0.055 + 0.09);
  });
}

export function playSnakeGameOver() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [330, 260, 195, 130].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now + i * 0.09);
    gain.gain.setValueAtTime(0.06, now + i * 0.09);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.11);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.09);
    osc.stop(now + i * 0.09 + 0.12);
  });
}

// 8. 1-Bit Monochrome Space Shooter 8-bit SFX (laser, hit, explosion, powerup, game over)
export function playSpaceShoot() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(920, now);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.065);
  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.075);
}

export function playSpaceHit() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.045);
  gain.gain.setValueAtTime(0.045, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

export function playSpaceExplosion() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const bufSize = Math.floor(ctx.sampleRate * 0.14);
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(950, now);
  filter.frequency.exponentialRampToValueAtTime(160, now + 0.14);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(now);
}

export function playSpacePowerup() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [440, 659.25, 880, 1174.66].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now + i * 0.045);
    gain.gain.setValueAtTime(0.045, now + i * 0.045);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.045);
    osc.stop(now + i * 0.045 + 0.075);
  });
}
