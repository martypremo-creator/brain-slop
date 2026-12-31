// Shared bits: numbers, sprites, sound, random, upgrades.
const GAMES = {};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const fmt = n => {
  n = Math.floor(n);
  if (n < 1e4) return n.toLocaleString('en-US');
  const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi']; let i = 0;
  while (n >= 1000 && i < 6) { n /= 1000; i++; }
  return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i];
};
function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// Smooth 2D noise on a coarse lattice.
function noise(r, w, h, cell) {
  const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, g = new Float32Array(gw * gh);
  for (let i = 0; i < g.length; i++) g[i] = r();
  return (x, y) => { const X = x / cell, Y = y / cell, i = X | 0, j = Y | 0; let u = X - i, v = Y - j;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const k = j * gw + i;
    return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + gw] * (1 - u) + g[k + gw + 1] * u) * v; };
}
const PAL = { k: '#2b1a10', w: '#ffffff', c: '#fff0cf', g: '#9c9488', G: '#6d665e', p: '#ff9db0', b: '#8a5a33', B: '#6b4122',
  t: '#d79a5b', r: '#e2402f', R: '#a82a20', y: '#ffc83d', Y: '#e09a1c', u: '#4aa8e8', U: '#2b6fb0', n: '#7bcf4a', N: '#4b8f2b', v: '#a06bea', s: '#cfe6f2' };
const SPR = {
  mouse: ['.gg...gg.', '.gpg.gpg.', '..ggggg..', '..kgggkg.', '..ggggggp', 'p.gggggg.', '.pgggggg.', '..g.g.g..'],
  dog: ['.........bb...', '........btttb.', 'b.......btktt.', 'tb......bttttk', '.ttttttttttt..', '.ttttttttttc..', '.tttttttttc...', '.ttcccctttt...', '.tt.....tt....', '.cc.....cc....'],
  dog2: ['.........kk...', '........kwwwk.', 'k.......kwkww.', 'wk......kwwwwk', '.wwwkkkwwwww..', '.wwkkkkwwwww..', '.wwwkkwwwww...', '.wwwwwwwwww...', '.ww.....ww....', '.kk.....kk....'],
  boot: ['.bbbb...', '.bbbb...', '.bBbb...', '.bbbb...', '.bBbbbb.', '.bbbbbbb', '.BBBBBBB'],
  fish: ['...uuu...u', '.uuuuuu.uu', 'ukuuuuuuu.', 'uuuusuuuu.', '.uuuuuu.uu', '...uuu...u'],
  ufo: ['....sss....', '...sssss...', '..ggggggg..', 'ggyggyggygg', '.GGGGGGGGG.', '...G...G...'],
  duck: ['...yyy...', '..yykyy..', '..yyyyrr.', 'y..yyy...', 'yyyyyyyy.', 'yyYYYyyy.', '.yyyyyy..'],
  key: ['.yyy.......', 'yy.yy......', 'y...yyyyyyy', 'yy.yy..y.y.', '.yyy...y.y.'],
  cat: ['k..k....k', 'kkkk....k', 'kykyk..k.', 'kkkkkkkk.', '.kkkkkkk.', '.kkkkkkk.', '.k.k.k.k.'],
  stick: ['......b.', '.b...bb.', '..b.bb..', '..bbb...', '.bb.....', 'bb......'],
  bone: ['cc....cc', 'cccccccc', '.cccccc.', 'cccccccc', 'cc....cc'],
  ball: ['.nnnn.', 'nnnncn', 'nnncnn', 'nncnnn', 'ncnnnn', '.nnnn.'],
  sock: ['.wwww.', '.rrrr.', '.wwww.', '.rrrr.', '.wwwww', 'wwwwww', 'rrwww.'],
  remote: ['.kkkk.', '.krkk.', '.kkkk.', '.kwwk.', '.kwwk.', '.kwwk.', '.kkkk.'],
  skull: ['.ccccc.', 'ccccccc', 'ckkckkc', 'ckkckkc', 'ccckccc', '.ccccc.', '.c.c.c.'],
  gem: ['.vvvvv.', 'vwvvvvv', '.vwvvv.', '..vvv..', '...v...'],
  toy: ['..n.n..', '.nnnnn.', 'nknnnkn', 'nnnnnnn', '.nrrrn.', '..nnn..'],
  note: ['wwwwww.', 'wkkkkww', 'wwwwwww', 'wkkkkkw', 'wwwwwww', 'wkkkwww', 'wwwwwww'],
  flag: ['kyyyyy', 'kyyyyy', 'kyyyyy', 'k.....', 'k.....', 'k.....'],
  bell: ['...y...', '..yyy..', '..yyy..', '.yyyyy.', '.yyyyy.', 'yyyyyyy', '...Y...'],
  lamp: ['..g..', '.ggg.', '.yyy.', '.ywy.', '.yyy.', '.ggg.'],
  helmet: ['.sssss.', 'sswwwss', 'swuuuws', 'swuuuws', 'sswwwss', '.ggggg.'],
  tooth: ['wwwwwww', 'wwwwwww', 'wwwwwww', '.wwwww.', '.ww.ww.', '.w...w.'],
  mug: ['rrrrr..', 'rrrrrrr', 'rrrrr.r', 'rrrrrrr', 'rrrrr..'],
  corn: ['.yyy.', 'yyyyy', 'ywyyy', 'yyyyY', '.yYY.', '..c..'],
  rocket: ['.rrr.', 'rrrrr', 'rwrrr', 'rrrrR', '.rRR.', '.yYy.'],
  caramel: ['.ttt.', 'ttttt', 'twttt', 'ttttb', '.tbb.', '..b..'],
  grump: ['.ggg.', 'gkgkg', 'ggggg', 'gkkkG', '.gGG.', '..G..'],
  golden: ['.www.', 'wyyyw', 'ywyyy', 'yyyyw', 'wyyyw', '.www.'],
  popc: ['..ttt..', '.tttttt', 'ttbtttt', 'ttttytt', '.ttyyt.', '.tbttt.', '..tt...'],
  pop1: ['..www..', '.wwwwww', 'wwcwwww', 'wwwwyww', '.wwyyw.', '.wcwww.', '..ww...'],
  pop2: ['.ww.ww.', 'wwwwwww', 'wwywwcw', '.wyyww.', 'wwwwwww', 'wcw.ww.'],
  kid: ['.bbbb.', '.bttb.', '.tttt.', '.tktk.', 'rrrrr.', '.rrrrt', '.uuuu.', '.u..u.', '.k..k.'],
  roller: ['...r....', '...r....', 'rrrrr...', 'rkkrr.gg', 'rrrrrggg', 'rrrrrggG', '.kk..gGG'],
  truck: ['nnnnn....', 'nnnnn.uu.', 'bbbbbusu.', 'bbbbbuuuu', 'bbbbbuuuu', '.kk...kk.'],
  gnome: ['..r..', '.rrr.', 'rrrrr', '.tkt.', 'wwwww', '.www.', '.uuu.', '.k.k.'],
  plane: ['...yyyyy..', '.....k....', 'y...ykyy..', 'yyyyyyyyyr', '.yyyyyyyy.', '...yyyyy..'],
  goat: ['......k.k', '......www', 'w....wwkw', 'wwwwwwwww', 'wwwwwww.w', 'wwwwwww..', '.w.w.w...'],
  cloud: ['...www...', '.wwwwwww.', 'wwwwwwwww', 'wssswwsss', '.n..n..n.', 'n..n..n..'],
  whale: ['u........', 'uu..uuuu.', '.uuuuuuuu', '.uuuuuuku', '..ucccccu', '...ccccc.'],
  moon: ['..nnn..', '.nnnnn.', 'nnNnnnn', 'nnnnnNn', 'nNnnnnn', '.nnnNn.', '..nnn..'],
  idea: ['..n..', '.nnn.', 'nnwnn', '.nnn.', '..n..'],
  house: ['....RRRRRR....', '...RRRRRRRR...', '..RRRRRRRRRR..', '.RRRRRRRRRRRR.', '..rrrrrrrrrr..', '..rrrkkkkrrr..', '..rrkkkkkkrr..', '..rrkkkkkkrr..', '..rrkkkkkkrr..'],
};
const _spr = {};
function sprite(name) {
  if (_spr[name]) return _spr[name];
  const m = SPR[name], c = document.createElement('canvas'); c.width = Math.max(...m.map(r => r.length)); c.height = m.length;
  const x = c.getContext('2d');
  m.forEach((r, j) => [...r].forEach((ch, i) => { if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, j, 1, 1); } }));
  return _spr[name] = c;
}
// Centred sprite. flip: -1 mirrors, fy: -1 turns upside down.
function put(x, name, cx, cy, s, flip = 1, fy = 1, rot = 0) {
  const c = sprite(name); x.save(); x.translate(cx, cy); if (rot) x.rotate(rot); x.scale(flip * s, fy * s);
  x.drawImage(c, -c.width / 2, -c.height / 2); x.restore();
}
const Sfx = { on: true, ac: null, last: 0,
  vol: 1, loud(v) { this.vol = v; this.main?.gain.setTargetAtTime(v, this.ac.currentTime, .08); },
  wake() { try { this.ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (!this.main) { // everything that sounds goes through one volume
    const a = this.ac, out = a.destination; this.main = a.createGain(); this.main.gain.value = this.vol; this.main.connect(out); Object.defineProperty(a, 'destination', { value: this.main }); } if (this.ac.state === 'suspended') this.ac.resume().catch(() => {}); } catch {} },
  blip(f, d = .07, type = 'square', vol = .04, gap = .03) {
    const a = this.ac; if (!a || !this.on || a.state !== 'running' || a.currentTime - this.last < gap) return; this.last = a.currentTime;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = type; o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * .6, t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(a.destination); o.start(); o.stop(t + d); },
  // A soft chord that comes from one side: it swells in and dies away, so it never startles. pan runs from -1, left, to 1, right.
  swell(ns, pan = 0, vol = .05, d = 2) { const a = this.ac; if (!a || !this.on || a.state !== 'running') return; const p = a.createStereoPanner?.() || a.createGain(); if (p.pan) p.pan.value = pan; p.connect(a.destination); ns.forEach((n, i) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * .22; o.type = 'triangle'; o.frequency.value = n; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .3); g.gain.setTargetAtTime(0, t + .4, d / 4); o.connect(g).connect(p); o.start(t); o.stop(t + d + .6); }); setTimeout(() => p.disconnect(), (d + ns.length * .22 + 1) * 1000); },
  // Two fingers in the mouth: a quick rise, then a long one that falls off.
  whistle() { const a = this.ac; if (!a || !this.on || a.state !== 'running') return; const t = a.currentTime, g = a.createGain(), o = a.createOscillator(), v = a.createOscillator(), vg = a.createGain(), n = a.createBufferSource(), nb = a.createBuffer(1, a.sampleRate, a.sampleRate), nf = a.createBiquadFilter(), ng = a.createGain(), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; o.type = 'sine'; const f = o.frequency; f.setValueAtTime(1250, t); f.exponentialRampToValueAtTime(2300, t + .16); f.setValueAtTime(1500, t + .25); f.exponentialRampToValueAtTime(2750, t + .42); f.setValueAtTime(2750, t + .52); f.exponentialRampToValueAtTime(1350, t + .82); v.frequency.value = 27; vg.gain.value = 22; v.connect(vg).connect(f);
    const e = g.gain; e.setValueAtTime(.0001, t); e.linearRampToValueAtTime(.09, t + .03); e.setValueAtTime(.09, t + .15); e.linearRampToValueAtTime(.0001, t + .2); e.setValueAtTime(.0001, t + .25); e.linearRampToValueAtTime(.11, t + .3); e.setValueAtTime(.11, t + .62); e.exponentialRampToValueAtTime(.0001, t + .85); n.buffer = nb; nf.type = 'bandpass'; nf.frequency.value = 2300; nf.Q.value = 2; ng.gain.value = .25; n.connect(nf).connect(ng).connect(g); o.connect(g).connect(a.destination); for (const q of [o, v, n]) { q.start(t); q.stop(t + .9); } },
  creak(d = .6) { const a = this.ac; if (!a || !this.on || a.state !== 'running') return; const t = a.currentTime, o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(38, t); for (let i = 1; i < 7; i++) o.frequency.linearRampToValueAtTime(34 + Math.random() * 46, t + d * i / 6); f.type = 'bandpass'; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1500, t + d); f.Q.value = 9; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.16, t + d * .2); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(f).connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05); },
  thud() { const a = this.ac; if (!a || !this.on || a.state !== 'running') return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(24, t + .5); g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.0001, t + .8); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .85); },
  // The air on the other side.
  room(on, k = 0) { const a = this.ac, r = this.air; if (!on || !this.on) { if (r) { this.air = null; try { r.g.gain.setTargetAtTime(0, a.currentTime, .15); r.n.stop(a.currentTime + 1); r.o.stop(a.currentTime + 1); } catch {} } return; } if (r || !a || a.state !== 'running') return; const n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * 3, a.sampleRate), d = b.getChannelData(0), f = a.createBiquadFilter(), g = a.createGain(), o = a.createOscillator(), og = a.createGain(); let v = 0; for (let i = 0; i < d.length; i++) d[i] = (v = v * .985 + (Math.random() * 2 - 1) * .09); n.buffer = b; n.loop = true; f.type = 'lowpass'; f.frequency.value = 260; o.frequency.value = 41 + k * 3; og.gain.value = .35; g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(.16, a.currentTime + 2.5); n.connect(f).connect(g); o.connect(og).connect(g); g.connect(a.destination); n.start(); o.start(); this.air = { n, o, g }; },
  // A far-off engine that turns over, runs, and stops.
  motor(d = 3, vol = .1) { const a = this.ac; if (!a || !this.on || a.state !== 'running') return; const t = a.currentTime, o = a.createOscillator(), q = a.createOscillator(), m = a.createGain(), lg = a.createGain(), f = a.createBiquadFilter(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(28, t); o.frequency.linearRampToValueAtTime(58, t + d * .3); o.frequency.linearRampToValueAtTime(34, t + d); q.type = 'square'; q.frequency.setValueAtTime(5, t); q.frequency.linearRampToValueAtTime(17, t + d * .3); q.frequency.linearRampToValueAtTime(4, t + d); m.gain.value = .6; lg.gain.value = .4; f.type = 'lowpass'; f.frequency.value = 420; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * 2.4, t + d * .25); g.gain.setValueAtTime(vol * 2.4, t + d * .7); g.gain.exponentialRampToValueAtTime(.0001, t + d); q.connect(lg).connect(m.gain); o.connect(m).connect(f).connect(g).connect(a.destination); o.start(t); q.start(t); o.stop(t + d); q.stop(t + d); },
  tune(ns) { ns.forEach((n, i) => setTimeout(() => this.blip(n, .16, 'triangle', .1, 0), i * 90)); } };
const lvl = (g, id) => g.s.lv[id] || 0;
const costOf = (g, it) => Math.ceil(it.base * it.mul ** (it.n ? it.n() : lvl(g, it.id))); // `n` lets a game price something by more than how many were bought
const maxed = (g, it) => lvl(g, it.id) >= (it.max ?? Infinity);
const canBuy = (g, it) => !maxed(g, it) && (!it.show || it.show()) && !it.need?.() && g.s[it.cur] >= costOf(g, it);
function buy(g, it) {
  if (!canBuy(g, it)) return false;
  g.s[it.cur] -= costOf(g, it); g.s.lv[it.id] = lvl(g, it.id) + 1; it.on?.();
  return true;
}
// Tiny generated chiptunes, one per game. No audio files. Layers join in as you progress.
const Music = { on: true, song: null, step: 0, next: 0, heat: 0, out: null,
  // What plays while you lay sod: the same slow afternoon, seven ways. Which one comes next is left to chance.
  // Keep it warm: no two held notes a half step or a tritone apart, and no minor chords. That is what made some of these sound creepy.
  PIECES: [
    { root: 55, ch: [0, 5, 0, 7], pad: [12, 16, 19], sc: [0, 2, 4, 7, 9], up: 24, every: 8, odds: .2, run: 3, gap: 2, ring: 1.6, voice: 'triangle', v: .035 }, // the first one
    { root: 50, ch: [0, 9, 5, 7], pad: [12, 19, 24], sc: [0, 4, 7, 9, 11], up: 24, every: 16, odds: .42, run: 4, gap: 3, ring: 3.2, voice: 'sine', v: .04, follow: 0 },
    { root: 57, ch: [0, 5, 7, 5], pad: [7, 12, 16], sc: [0, 2, 4, 7, 9], follow: 1, up: 12, every: 16, odds: .34, run: 3, gap: 4, ring: 2.8, voice: 'triangle', v: .034 },
    { root: 52, ch: [0, 7, 5, 0], pad: [12, 16, 19], sc: [0, 2, 4, 7, 9], follow: 1, up: 24, every: 12, odds: .24, run: 5, gap: 1, ring: 1.3, voice: 'sine', v: .024, down: true },
    { root: 53, ch: [0, 7, 5, 7], pad: [12, 16, 19], sc: [0, 2, 4, 7, 9], follow: 1, up: 24, every: 16, odds: .4, run: 3, gap: 4, ring: 3.4, voice: 'sine', v: .036, bell: true },
    { root: 48, ch: [0, 5, 9, 7], pad: [12, 19, 28], sc: [0, 2, 4, 7, 9], up: 24, every: 32, odds: .7, run: 6, gap: 2, ring: 2.2, voice: 'triangle', v: .03, follow: 1 },
    { root: 55, ch: [0, 10, 5, 0], pad: [12, 16, 19], sc: [0, 2, 4, 7, 9], follow: 1, up: 12, every: 16, odds: .3, run: 4, gap: 3, ring: 2.4, voice: 'triangle', v: .036, down: true },
  ],
  SONGS: {
    menu: { bpm: 96, root: 57, ch: [0, 5, 3, 7], sc: [0, 2, 4, 7, 9], lead: 'triangle', seed: 3 },
    cheese: { bpm: 112, root: 55, ch: [0, 9, 5, 7], sc: [0, 2, 4, 7, 9], lead: 'square', seed: 11 },
    dog: { bpm: 100, root: 53, ch: [0, 5, 0, 7], sc: [0, 2, 4, 7, 9], lead: 'triangle', seed: 23 },
    popcorn: { bpm: 128, root: 57, ch: [0, 3, 5, 7], sc: [0, 3, 5, 7, 10], lead: 'square', seed: 31 },
    lawn: { bpm: 84, root: 52, ch: [0, 7, 9, 5], sc: [0, 2, 4, 7, 9], lead: 'sine', seed: 47 },
  },
  // Held notes last up to eleven seconds, so without this one game's music hangs on into the next.
  fade() { const o = this.out, a = Sfx.ac; if (!o) return; this.out = null; o.gain.setTargetAtTime(0, a.currentTime, .25); setTimeout(() => o.disconnect(), 2500); },
  play(name) { this.fade(); this.dark = false; this.song = this.SONGS[name]; this.step = 0; this.heat = 0; this.next = 0; const r = rng(this.song.seed);
    this.mel = Array.from({ length: 32 }, (_, i) => r() < (i % 4 === 0 ? .85 : i % 2 === 0 ? .5 : .16) ? r() * 5 | 0 : -1); for (let i = 16; i < 28; i++) this.mel[i] = this.mel[i - 16]; },
  note(t, midi, d, type, v) { const a = Sfx.ac, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d + .02); },
  pad(t, midi, d, v, up = 3) { const a = Sfx.ac, o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = 440 * 2 ** ((midi - 69) / 12); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + up); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d + .05); },
  bird(t) { const a = Sfx.ac, f = 2400 + Math.random() * 1500, n = 2 + Math.random() * 4 | 0, up = Math.random() < .5 ? 1.18 : .86; for (let k = 0; k < n; k++) { const o = a.createOscillator(), g = a.createGain(), b = t + k * (.1 + Math.random() * .05); o.frequency.setValueAtTime(f, b); o.frequency.exponentialRampToValueAtTime(f * up, b + .07); g.gain.setValueAtTime(.0001, b); g.gain.linearRampToValueAtTime(.011, b + .015); g.gain.exponentialRampToValueAtTime(.0001, b + .085); o.connect(g).connect(this.out); o.start(b); o.stop(b + .1); } },
  breeze(t, d) { const a = Sfx.ac; if (!this.air) { this.air = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const q = this.air.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; } const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); n.buffer = this.air; n.loop = true; f.type = 'bandpass'; f.frequency.value = 700 + Math.random() * 500; f.Q.value = .5; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.012, t + d * .4); g.gain.linearRampToValueAtTime(.0001, t + d); n.connect(f).connect(g).connect(this.out); n.start(t); n.stop(t + d + .1); },
  tick() {
    const a = Sfx.ac, s = this.song; if (!a || a.state !== 'running' || !s || !this.on || document.hidden) { this.next = 0; return; }
    if (!this.out) { this.out = a.createGain(); this.out.gain.value = 1.5; const k = a.createDynamicsCompressor(); this.out.connect(k).connect(a.destination); }
    if (this.next < a.currentTime) this.next = a.currentTime + .05; const six = 60 / s.bpm / 4;
    while (this.next < a.currentTime + .25) { const i = this.step++, t = this.next + (i % 2 ? six * .16 : 0), c = s.ch[(i >> 4) % 4], q = i % 16; this.next += six;
      if (s.sun) { // an afternoon outdoors: a light breeze, birds, and a few plucked notes with long gaps. A different piece every few minutes, with a quiet spell in between.
        if (this.piece == null || t > this.turn) { const was = this.piece; do this.piece = Math.random() * this.PIECES.length | 0; while (this.piece === was); if (was != null) this.hush = t + 14; this.turn = t + 210 + Math.random() * 120; }
        if (Date.now() < (this.rest || 0)) continue;
        const P = this.PIECES[this.piece]; if (i % 64 === 0) { if (t > (this.hush || 0)) for (const n of P.pad) this.pad(t, P.root + P.ch[(i >> 6) % P.ch.length] + n, 11, .011, 4); this.breeze(t, 13); } if (t < (this.hush || 0)) { if (i % 16 === 5 && Math.random() < .3) this.bird(t); continue; }
        if (i % P.every === 0 && Math.random() < P.odds) { const n = Math.random() * 4 | 0, L = P.sc.length; for (let k = 0, m = 1 + Math.random() * P.run | 0; k < m; k++) { const j = P.down ? n + m - k : n + k, at = t + k * six * P.gap, f = P.root + P.up + P.ch[(i >> 6) % P.ch.length] * (P.follow || 0) + P.sc[j % L] + 12 * (j / L | 0); this.note(at, f, P.ring, P.voice, P.v); if (P.bell) this.note(at, f + 12, P.ring * .6, 'sine', P.v * .4); } }
        if (i % 16 === 5 && Math.random() < .3) this.bird(t); continue; }
      if (s.amb) { // slow air instead of a tune: a held chord, and now and then one far note
        if (i % 32 === 0) for (const n of this.dark ? [-12, -5.9] : [0, 7, 14]) this.pad(t, s.root + s.ch[(i >> 5) % 4] + n, 9, this.dark ? .06 : .035 + .02 * this.heat);
        if (!this.dark && i % 8 === 4 && Math.random() < .3) this.pad(t, s.root + 24 + s.sc[Math.random() * 5 | 0], 3.5, .025, .4); continue; }
      if (q % 8 === 0 || q === 6) { this.note(t, s.root - 12 + c, .28, 'triangle', .2); this.note(t, s.root + c, .16, 'triangle', .09); } // the octave up is for small speakers
      if (this.heat > .12 && q % 4 === 2) for (const n of [0, 7, 12]) this.note(t, s.root + 12 + c + n, .12, 'sine', .06);
      if (this.heat > .4 && q % 2) this.note(t, 100 + i % 3, .025, 'square', .012);
      if (this.dark && q === 0) { this.note(t, s.root - 24, 2.4, 'sawtooth', .05); this.note(t, s.root - 17.9, 2.2, 'sine', .07); } // no tune when something is off
      const m = this.dark ? -1 : this.mel[i % 32]; if (m >= 0 && (i >> 6) % 4 !== 3) this.note(t, s.root + 12 + s.sc[m] + (i % 32 > 27 ? 12 : 0), .22, s.lead, s.lead === 'square' ? .06 : .16);
    } } };
setInterval(() => Music.tick(), 60);
