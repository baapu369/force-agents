// Force Agents — narration (browser speech), music and sound effects made in code
export const settings = {
  voice: 'female', rate: 1, narrate: true, music: 0.35, sfx: 0.8, muted: false,
};

// ================= Narration =================
const synth = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null;
let voices = [];
let chosen = null;
let token = 0;
const PREFS = {
  female: [/neerja/i, /heera/i, /aditi/i, /veena/i, /isha/i, /kajal/i],
  male: [/prabhat/i, /ravi/i, /hemant/i, /rishi/i],
};
function loadVoices() { if (synth) { voices = synth.getVoices(); pickVoice(); } }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

export function pickVoice() {
  chosen = null;
  if (!voices.length) return null;
  const want = settings.voice === 'male' ? 'male' : 'female';
  const other = want === 'male' ? 'female' : 'male';
  const isIN = v => /en[-_]IN/i.test(v.lang) || /india/i.test(v.name);
  for (const re of PREFS[want]) { const v = voices.find(v => re.test(v.name) && (isIN(v) || /en/i.test(v.lang))); if (v) return (chosen = v); }
  // any Indian English voice that is not clearly the other gender
  const inVoices = voices.filter(isIN);
  const notOther = inVoices.find(v => !PREFS[other].some(re => re.test(v.name)));
  if (notOther) return (chosen = notOther);
  if (inVoices.length) return (chosen = inVoices[0]);
  const en = voices.filter(v => /^en/i.test(v.lang));
  const fem = /female|zira|aria|jenny|sonia|libby|samantha|karen|moira|tessa|serena|hazel|susan/i;
  const mal = /\bmale\b|david|guy|ryan|daniel|george|alex|fred|mark/i;
  if (want === 'female') return (chosen = en.find(v => fem.test(v.name)) || en[0] || voices[0]);
  return (chosen = en.find(v => mal.test(v.name) && !/female/i.test(v.name)) || en[0] || voices[0]);
}
export function voiceInfo() {
  if (!synth) return { ok: false, text: 'This browser has no speech engine, so the lessons show as captions only.' };
  if (!voices.length) loadVoices();
  if (!chosen) return { ok: false, text: 'No voices found yet. Captions still show every word. Try Test voice once more in a moment.' };
  const indian = /en[-_]IN/i.test(chosen.lang) || /india/i.test(chosen.name);
  return {
    ok: true, indian,
    text: indian ? `Voice in use: ${chosen.name}.`
      : `Voice in use: ${chosen.name}. No Indian English voice is on this device. For the Indian voices Neerja and Prabhat, open the game in Microsoft Edge.`,
  };
}

// Turn written text into words the speech engine reads correctly
const ROMAN = { i: 'one', ii: 'two', iii: 'three', iv: 'four', v: 'five', vi: 'six', vii: 'seven', viii: 'eight', ix: 'nine', x: 'ten' };
export function speakable(text) {
  return String(text)
    .replace(/\s+/g, ' ')
    // fill-in blanks and symbols that speech engines read out letter by letter ("underscore underscore")
    .replace(/_{2,}/g, ' blank, ').replace(/_/g, ' ').replace(/…|\.{3,}/g, ', ')
    .replace(/\s*(→|->|⟶)\s*/g, ', gives, ').replace(/\s+\+\s+/g, ' plus ')
    .replace(/(\d)\s*×/g, '$1 times').replace(/−\s*(\d)/g, ' minus $1')
    .replace(/[×·•▲▼★☆—|*#=<>\[\]{}\\\/^~`"]/g, ' ')
    .replace(/\bCO2\b/g, 'carbon dioxide').replace(/\bO2\b/g, 'oxygen').replace(/\bN2\b/g, 'nitrogen').replace(/\bH2O\b/g, 'water')
    .replace(/\be\.g\./gi, 'for example').replace(/\bi\.e\./gi, 'that is').replace(/\betc\./gi, 'et cetera')
    .replace(/\bDr\./g, 'Doctor').replace(/\bMr\./g, 'Mister').replace(/\bMrs\./g, 'Missis')
    .replace(/\bQ(\d+)\b/g, 'Question $1')
    .replace(/\b(\d{1,2}),00,000\b/g, '$1 lakh').replace(/\bSI\b/g, 'S I').replace(/\bCGS\b/g, 'C G S').replace(/\bMKS\b/g, 'M K S')
    .replace(/(\d)\s*N\b/g, '$1 newtons').replace(/(\d),(\d{3})\b/g, '$1$2')
    .replace(/\((i{1,3}|iv|v|vi{1,3}|ix|x)\)/g, (m, r) => `part ${ROMAN[r]}`)
    .replace(/(\d)\s*km\b/g, '$1 kilometres')
    .replace(/(\d)\s*°\s*C\b/g, '$1 degrees Celsius')
    // 78.10 -> "78 point 1 0" so no full stop is left inside a number
    .replace(/(\d+)\.(\d+)/g, (m, a, b) => `${a} point ${b.split('').join(' ')}`)
    .replace(/(\d)\s*[–-]\s*(\d)/g, '$1 to $2')
    .replace(/%/g, ' percent')
    .replace(/[()]/g, ', ')
    .replace(/\s+([,.!?:;])/g, '$1').replace(/,\s*([,.!?])/g, '$1').replace(/^\s*,\s*/, '').replace(/,\s*$/, '').replace(/\s+/g, ' ').trim();
}
// Split into short pieces: whole sentences, and long sentences again at commas,
// because some browsers cut off a single long utterance part-way.
function sentences(text) {
  const out = [];
  for (const sen of text.split(/(?<=[.!?])\s+/)) {
    if (sen.length <= 180) { if (sen.trim()) out.push(sen.trim()); continue; }
    let buf = '';
    for (const bit of sen.split(/(?<=[,;:])\s+/)) {
      if (buf && (buf + ' ' + bit).length > 180) { out.push(buf); buf = bit; } else buf = buf ? buf + ' ' + bit : bit;
    }
    if (buf.trim()) out.push(buf.trim());
  }
  return out.length ? out : [text];
}
function readTime(text) { return Math.min(14, 1.2 + text.split(' ').length * 0.36 / settings.rate); }

// Speak text; resolves when finished (or after reading time if speech is unavailable/off)
const live = new Set(); // keep utterances referenced so Chrome does not drop them mid-speech
// ---- recorded character voices (Kokoro clips made ahead of time) ----
// CLIPS: { [text]: { who, f: 'file for female narrator', m: 'file for male narrator' } or { who, a: 'file' } }
const CLIPS = {};
export function registerClips(map) { Object.assign(CLIPS, map); }
export const CAST = {
  cmdr: { get name() { return settings.voice === 'male' ? 'Commander Bal' : 'Commander Shakti'; }, pitch: 1, rate: 1 },
  nudge: { name: 'Nudge', pitch: 1.3, rate: 1.08 },
  still: { name: 'Baron Still', pitch: 0.55, rate: 0.86 },
  magneta: { name: 'Madam Magneta', pitch: 0.8, rate: 0.92 },
  slick: { name: 'Countess Slick', pitch: 1.1, rate: 0.95 },
  grinder: { name: 'The Grinder', pitch: 0.6, rate: 0.9 },
  hector: { name: 'Heavy Hector', pitch: 0.5, rate: 0.85 },
  spike: { name: 'Spike', pitch: 1.25, rate: 1.05 },
};
let srcNode = null;
// Each character's lines are joined into a few sound files; a clip is [file, start, length].
// Decoded files are kept in a small cache, so a phone never holds them all at once.
const bufs = new Map(); // file -> Promise<AudioBuffer|null>
const MAX_BUFS = 5;
function loadBuf(file) {
  if (!ctx) return Promise.resolve(null);
  if (bufs.has(file)) { const v = bufs.get(file); bufs.delete(file); bufs.set(file, v); return v; }
  const pr = fetch(file).then(r => (r.ok ? r.arrayBuffer() : null))
    .then(ab => (ab ? new Promise((ok, no) => ctx.decodeAudioData(ab, ok, no)) : null)).catch(() => null);
  bufs.set(file, pr);
  while (bufs.size > MAX_BUFS) bufs.delete(bufs.keys().next().value);
  return pr;
}
// fetch the sound files that these lines use, so the first ones start without a gap
export function preloadClips(texts) { const files = new Set(); for (const t of texts) { const c = clipFor(t); if (c) files.add(c[0]); } [...files].slice(0, MAX_BUFS - 1).forEach(loadBuf); }
export function unlockVoice() { /* clips play through the Web Audio context, which a tap already unlocks */ }
function clipFor(text, who) {
  const c = CLIPS[String(text).trim()]; if (!c) return null;
  if (who && c.who !== who) return null;
  const v = c.a || (settings.voice === 'male' ? c.m : c.f) || c.f || c.m || null;
  return Array.isArray(v) ? v : v ? [v, 0, 0] : null;
}
function playClip(clip, my) {
  if (!ctx) return Promise.resolve(null);
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const [file, off, len] = clip;
  return loadBuf(file).then(buf => new Promise(res => {
    if (my !== token) return res(false);
    if (!buf) return res(null); // fall back to the browser voice
    const s = ctx.createBufferSource(); s.buffer = buf;
    const rate = Math.max(0.88, Math.min(1.12, settings.rate || 1));
    s.playbackRate.value = rate;
    const g = ctx.createGain(); g.gain.value = 1.0; s.connect(g); g.connect(master);
    let done = false;
    const end = (v) => { if (done) return; done = true; clearInterval(poll); clearTimeout(cut); try { s.stop(); } catch (e) { /* ignore */ } res(v); };
    s.onended = () => end(my === token);
    const poll = setInterval(() => { if (my !== token) end(false); }, 80);
    srcNode = s;
    if (len > 0) { s.start(0, off, len); } else s.start();
    const cut = setTimeout(() => end(my === token), ((len || buf.duration) / rate + 1.5) * 1000); // safety net
  }));
}
// speak several lines in a row, each with its own character
export async function sayLines(lines, opts = {}) {
  let first = true;
  for (const l of lines) {
    if (!l || !l.text) continue;
    const ok = await say(l.text, { ...opts, who: l.who || 'cmdr', chain: !first });
    first = false;
    if (!ok) return false;
  }
  return true;
}
export function say(text, { force = false, who = null, chain = false } = {}) {
  const wasBusy = !!(synth && (synth.speaking || synth.pending));
  if (!chain) stop();
  const my = chain ? token : ++token;
  if (!text) return Promise.resolve();
  const silent = () => new Promise(res => setTimeout(() => res(my === token), readTime(text) * 1000));
  if (!clipFor(text, who)) (globalThis.__missing ||= new Map()).set(String(text).trim(), who || 'cmdr');
  if (settings.muted || (!settings.narrate && !force)) return silent();
  const file = clipFor(text, who);
  if (file) return playClip(file, my).then(r => (r === null ? (my === token ? tts() : false) : r));
  return tts();
  function tts() {
  if (!synth || !voices.length) return silent();
  if (!chosen) pickVoice();
  const cast = CAST[who] || CAST.cmdr;
  const parts = sentences(speakable(text));
  return new Promise(res => {
    let i = 0;
    const next = () => {
      if (my !== token) return res(false);
      if (i >= parts.length) return res(true);
      const u = new SpeechSynthesisUtterance(parts[i++]);
      if (chosen) { u.voice = chosen; u.lang = chosen.lang; } else u.lang = 'en-IN';
      u.rate = settings.rate * cast.rate; u.pitch = cast.pitch; u.volume = 1;
      live.add(u);
      let done = false, started = false;
      const words = u.text.split(' ').length;
      const fin = () => { if (done) return; done = true; clearTimeout(guard); live.delete(u); next(); };
      u.onstart = () => { started = true; };
      u.onend = fin; u.onerror = fin;
      // safety net only: generous, so it never cuts a sentence short
      const guard = setTimeout(function chk() {
        if (done) return;
        if (synth.speaking && started) { setTimeout(chk, 1500); return; }
        fin();
      }, (2 + words * 0.6 / settings.rate) * 1000 + 3000);
      synth.speak(u);
      if (synth.paused) synth.resume();
    };
    // Chrome may swallow the first words if we speak in the same instant we cancelled
    if (wasBusy) setTimeout(next, 120); else next();
  });
  }
}
export function stop() { token++; if (synth) synth.cancel(); if (srcNode) { try { srcNode.stop(); } catch (e) { /* ignore */ } srcNode = null; } }
export function speaking() { return !!(synth && synth.speaking); }
// unlock speech on iOS/Safari: must be called from a tap
export function unlockSpeech() {
  if (!synth) return;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) { /* ignore */ }
}

// ================= Web Audio =================
let ctx = null, master, musicBus, sfxBus, noiseBuf;
export function audioCtx() { return ctx; }
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    const len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    applyVolumes();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}
export function applyVolumes() {
  if (!ctx) return;
  master.gain.value = settings.muted ? 0 : 1;
  musicBus.gain.value = settings.music * 0.9;
  sfxBus.gain.value = settings.sfx;
}

function tone(freq, t0, dur, { type = 'sine', gain = 0.2, attack = 0.01, bus = sfxBus, slideTo = null, filter = null } = {}) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  let node = o;
  if (filter) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filter; o.connect(f); node = f; }
  node.connect(g); g.connect(bus);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(t0, dur, { type = 'bandpass', freq = 2000, q = 1, gain = 0.2, attack = 0.01, sweepTo = null } = {}) {
  if (!ctx) return;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t0); f.Q.value = q;
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(sfxBus);
  s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
}

export const sfx = {
  correct() { if (!ctx) return; const t = ctx.currentTime; tone(880, t, 0.25, { gain: 0.2 }); tone(1318.5, t + 0.09, 0.4, { gain: 0.18 }); },
  wrong() { if (!ctx) return; const t = ctx.currentTime; tone(150, t, 0.35, { type: 'sawtooth', gain: 0.12, filter: 600 }); tone(110, t + 0.12, 0.35, { type: 'sawtooth', gain: 0.1, filter: 500 }); },
  click() { if (!ctx) return; tone(1200, ctx.currentTime, 0.05, { gain: 0.06, type: 'triangle' }); },
  whoosh() { if (!ctx) return; noise(ctx.currentTime, 0.6, { freq: 400, sweepTo: 3000, gain: 0.12, attack: 0.2 }); },
  scoop() { if (!ctx) return; const t = ctx.currentTime; noise(t, 0.8, { freq: 3000, sweepTo: 500, gain: 0.1, attack: 0.1 }); tone(300, t, 0.6, { slideTo: 700, gain: 0.06 }); },
  fizz() { if (!ctx) return; const t = ctx.currentTime; noise(t, 0.9, { type: 'highpass', freq: 3000, gain: 0.25, attack: 0.02 }); tone(500, t, 0.4, { type: 'triangle', slideTo: 1200, gain: 0.08 }); },
  hiss() { if (!ctx) return; noise(ctx.currentTime, 0.9, { type: 'highpass', freq: 5000, gain: 0.12, attack: 0.05, sweepTo: 2500 }); },
  pop() { if (!ctx) return; const t = ctx.currentTime; tone(600, t, 0.12, { slideTo: 120, gain: 0.25 }); },
  puff() { if (!ctx) return; noise(ctx.currentTime, 0.35, { type: 'lowpass', freq: 900, gain: 0.25, attack: 0.03 }); },
  bubble() { if (!ctx) return; const t = ctx.currentTime; for (let i = 0; i < 8; i++) tone(400 + Math.random() * 500, t + i * 0.09, 0.08, { slideTo: 900 + Math.random() * 600, gain: 0.07 }); },
  clunk() { if (!ctx) return; const t = ctx.currentTime; tone(90, t, 0.3, { type: 'triangle', gain: 0.3 }); noise(t, 0.15, { freq: 800, gain: 0.1 }); },
  star(i = 0) { if (!ctx) return; const t = ctx.currentTime; tone(660 * Math.pow(1.26, i), t, 0.5, { gain: 0.16 }); tone(1320 * Math.pow(1.26, i), t + 0.05, 0.6, { gain: 0.06 }); },
  fanfare() { if (!ctx) return; const t = ctx.currentTime; [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.12, 0.5, { gain: 0.14, type: 'triangle' })); },
  tick() { if (!ctx) return; tone(1600, ctx.currentTime, 0.03, { gain: 0.05, type: 'square', filter: 3000 }); },
  heartbeat() { if (!ctx) return; const t = ctx.currentTime; tone(62, t, 0.16, { type: 'sine', gain: 0.5, attack: 0.005 }); tone(55, t + 0.2, 0.2, { type: 'sine', gain: 0.38, attack: 0.005 }); },
  thunder() { if (!ctx) return; noise(ctx.currentTime, 1.6, { type: 'lowpass', freq: 300, gain: 0.5, attack: 0.02, sweepTo: 80 }); },
  zap() { if (!ctx) return; const t = ctx.currentTime; tone(1800, t, 0.25, { type: 'sawtooth', slideTo: 300, gain: 0.08, filter: 5000 }); noise(t, 0.25, { type: 'highpass', freq: 4000, gain: 0.12 }); },
  coin() { if (!ctx) return; const t = ctx.currentTime; tone(988, t, 0.08, { gain: 0.1, type: 'square', filter: 4000 }); tone(1319, t + 0.07, 0.25, { gain: 0.1, type: 'square', filter: 4000 }); },
};

// Continuous drone hum; pitch follows speed/height
let hum = null;
export const droneHum = {
  start() {
    if (!ctx || hum) return;
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o1.type = 'sawtooth'; o2.type = 'sawtooth'; o1.frequency.value = 110; o2.frequency.value = 112.5;
    f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0.0001;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(sfxBus);
    o1.start(); o2.start();
    g.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.6);
    hum = { o1, o2, f, g };
  },
  set(level) { // level 0..1
    if (!hum) return;
    const t = ctx.currentTime;
    hum.o1.frequency.setTargetAtTime(105 + level * 90, t, 0.2);
    hum.o2.frequency.setTargetAtTime(108 + level * 92, t, 0.2);
    hum.f.frequency.setTargetAtTime(600 + level * 900, t, 0.2);
  },
  stop() {
    if (!hum) return;
    const h = hum; hum = null;
    const t = ctx.currentTime;
    h.g.gain.setTargetAtTime(0.0001, t, 0.15);
    setTimeout(() => { try { h.o1.stop(); h.o2.stop(); } catch (e) { /* ignore */ } }, 600);
  },
};

// ================= Music (generated) =================
const N = n => 440 * Math.pow(2, (n - 69) / 12);
const TRACKS = {
  calm: { bpm: 72, chords: [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59]], arp: 0.5, bass: false, hat: false },
  tense: { bpm: 100, chords: [[45, 52, 57, 60], [46, 53, 58, 61], [45, 52, 57, 60], [44, 51, 56, 59]], arp: 1, bass: true, hat: true },
  desert: { bpm: 96, chords: [[50, 57, 62, 65], [50, 57, 62, 65], [48, 55, 60, 63], [46, 53, 58, 62]], arp: 1, bass: true, hat: true, kick: true, lead: [74, 77, 76, 74, 72, 74, 69, 0, 74, 77, 79, 77, 76, 74, 72, 0] },
  fast: { bpm: 126, chords: [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 62]], arp: 1, bass: true, hat: true },
};
let track = null, nextTime = 0, step = 0, timer = null, intensity = 1;
// speed the music up (1 = normal, up to about 1.6) when time is running out
export function setMusicIntensity(x) { intensity = Math.max(0.8, Math.min(1.8, x || 1)); }
export function setMusic(name) {
  if (!ctx) { track = name; return; }
  if (track === name && timer) return;
  track = name; step = 0; nextTime = ctx.currentTime + 0.1; intensity = 1;
  if (timer) clearInterval(timer);
  timer = null;
  if (!name) return;
  timer = setInterval(schedule, 100);
}
export function resumeMusic() { if (track && ctx && !timer) { const n = track; track = null; setMusic(n); } }
function schedule() {
  if (!ctx || !track) return;
  const T = TRACKS[track];
  const eighth = 60 / (T.bpm * intensity) / 2;
  while (nextTime < ctx.currentTime + 0.3) {
    const bar = Math.floor(step / 8) % T.chords.length;
    const ch = T.chords[bar];
    const s8 = step % 8;
    if (s8 === 0) {
      ch.forEach(n => tone(N(n), nextTime, eighth * 8.2, { type: 'triangle', gain: 0.035, attack: eighth * 2.5, bus: musicBus, filter: 1200 }));
      if (T.bass) tone(N(ch[0] - 12), nextTime, eighth * 1.6, { type: 'square', gain: 0.05, bus: musicBus, filter: 400 });
    }
    if (T.bass && s8 % 2 === 0 && s8) tone(N(ch[0] - 12), nextTime, eighth * 0.9, { type: 'square', gain: 0.04, bus: musicBus, filter: 380 });
    if (Math.random() < T.arp * (track === 'calm' ? 0.55 : 0.9)) {
      const n = ch[(step * 3 + bar) % ch.length] + 12 + (Math.random() < 0.3 ? 12 : 0);
      tone(N(n), nextTime, track === 'calm' ? 1.4 : 0.35, { type: 'sine', gain: track === 'calm' ? 0.03 : 0.035, bus: musicBus });
    }
    if (T.kick && s8 % 4 === 0) tone(110, nextTime, 0.18, { type: 'sine', gain: 0.12, bus: musicBus, slideTo: 40, attack: 0.004 });
    if (T.lead && s8 % 2 === 0) { const ln = T.lead[(step / 2) % T.lead.length]; if (ln) tone(N(ln), nextTime, eighth * 1.8, { type: 'triangle', gain: 0.028, bus: musicBus, attack: 0.02, filter: 2400 }); }
    if (T.hat) {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf;
      const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
      const g = ctx.createGain(); g.gain.setValueAtTime(s8 % 2 ? 0.015 : 0.03, nextTime); g.gain.exponentialRampToValueAtTime(0.0001, nextTime + 0.05);
      s.connect(f); f.connect(g); g.connect(musicBus); s.start(nextTime, Math.random()); s.stop(nextTime + 0.06);
    }
    nextTime += eighth; step++;
  }
}
