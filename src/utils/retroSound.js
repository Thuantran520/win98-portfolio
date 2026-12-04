// Procedural 90s Mechanical & Retro WebAudio Sound Synthesizer (0 KB external audio assets!)

const SFX_STORAGE_KEY = 'win98_sfx_enabled_v1';

let audioCtx = null;
let sfxEnabled = (() => {
  try {
    const saved = localStorage.getItem(SFX_STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
})();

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
