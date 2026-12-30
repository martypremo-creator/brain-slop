// Still Nobody Home: the horror game on the same real maps as Turf the Planet, a little after sundown, with nobody to hire.
// It is GAMES.walk.make with its third argument on (SCARY in js/walk.js). What only this game does lives here; js/empty.js stays frozen.
// Safety, same as everywhere: nothing flashes, nothing jumps out, every change of light takes seconds, and no sudden loud sound.
{
Music.SONGS.still = { bpm: 60, root: 45, ch: [0], sc: [0, 2, 3, 7, 10], lead: 'sine', seed: 71, still: true };

// The evening nearest to now when the sun is just under the horizon at this place. The stars and the moon are the real ones for that minute.
let duskK = '', duskT = 0; const dusk = (la, lo) => { const day = Math.floor(Date.now() / 864e5), k = la + ',' + lo + ',' + day; if (k === duskK) return duskT; duskK = k; const alt = t => Heavens.altOf(Heavens.above(t).sun.v, la, lo), t0 = day * 864e5; let best = t0, bd = 1e9; for (let t = t0; t < t0 + 864e5; t += 3e5) { const a = alt(t), d = Math.abs(a + 4) + (alt(t + 3e5) > a ? 40 : 0); if (d < bd) { bd = d; best = t; } } return duskT = best; };

// Wind, as long as sound is on. It drops away when it shouldn't.
let air = null; const wind = level => { const a = Sfx.ac; if (!Sfx.on || document.hidden) level = 0; if (!air) { if (!level || !a || a.state !== 'running') return; const n = a.createBufferSource(), L = a.sampleRate * 23, b = a.createBuffer(1, L, a.sampleRate), d = b.getChannelData(0), f = a.createBiquadFilter(), g = a.createGain(); let v = 0; for (let i = 0; i < L; i++) { v = v * .97 + (Math.random() * 2 - 1) * .1; d[i] = v * Math.min(1, i / 9e4, (L - i) / 9e4) * (.55 + .3 * Math.sin(i / L * 18.85) + .15 * Math.sin(i / L * 43.98 + 1)); } n.buffer = b; n.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; n.connect(f).connect(g).connect(a.destination); n.start(); air = { n, g, at: 0 }; } if (air.at !== level) { air.at = level; air.g.gain.setTargetAtTime(level, a.currentTime, level ? 3 : 1.4); } };
const calmAir = () => { if (!air) return; const q = air; air = null; try { q.g.gain.setTargetAtTime(0, Sfx.ac.currentTime, .2); q.n.stop(Sfx.ac.currentTime + 1.5); } catch {} }; document.addEventListener('visibilitychange', () => { if (document.hidden && air) wind(0); });

// One of these per game. `w` is what js/walk.js lends it.
function haunt(w) {
  const { s } = w, out = new Map(); let lookT = 0, hushT = 0, lure = null, lureAt = s.t + 240 + Math.random() * 300, gnomeAt = s.t + 120 + Math.random() * 200, chairAt = s.t + 200, stepAt = 0, stood = 0, went = false;
  const off = b => Math.hypot(Math.max(b.box[0] - s.x, 0, s.x - b.box[2]), Math.max(b.box[1] - s.z, 0, s.z - b.box[3])), all = (b, v) => { for (const q of w.plan().map.near((b.box[0] + b.box[2]) / 2, (b.box[1] + b.box[3]) / 2, 400)) if (q.uid === b.uid) w.town().light(q.i, v); };
  return {
    clock: () => { const T = w.T(); return T ? dusk(T.la, T.lo) + Math.min(1, (s.t - (s.came ??= s.t)) / 5400) * 18e5 : null; }, // it gets a little later the longer you stay, never all the way to black
    level: (b, v) => out.has(b.uid) ? 0 : lure?.uid === b.uid ? Math.max(v, .6) : v,
    moved() { out.clear(); lure = null; lureAt = s.t + 240 + Math.random() * 300; },
    step(dt, moving, inside) {
      wind(inside ? 0 : hushT > 0 ? .02 : .13); hushT -= dt; if (inside) return;
      // You stop. Whoever was walking stops too, a moment later.
      if (moving) { stood = 0; went = (went || 0) + dt; } else { stood += dt; if (went > 4 && stood > .3) { if (s.t > stepAt && Math.random() < .3) { stepAt = s.t + 150 + Math.random() * 300; [420, 900, 1450].forEach((t, i) => setTimeout(() => { if (!document.hidden) Sfx.blip(64 - i * 3, .06, 'triangle', .05 - i * .012, 0); }, t)); } went = 0; } }
      const plan = w.plan(); if ((lookT -= dt) > 0 || !plan?.map || !w.town()) return; lookT = .5;
      // The lights you woke are on until you come to the door.
      const near = plan.map.near(s.x, s.z, 170), seen = new Set(); for (const b of near) { if (seen.has(b.uid) || !((s.awake?.[b.uid] || 0) > 1 || lure?.uid === b.uid)) continue; const parts = near.filter(q => q.uid === b.uid), d = Math.min(...parts.map(off)); seen.add(b.uid); if (d < 26 && !out.has(b.uid)) { out.set(b.uid, b); hushT = 9; all(b, 0); if (lure?.uid === b.uid) { lure = null; lureAt = s.t + 300 + Math.random() * 500; } } }
      for (const [k, b] of out) if (off(b) > 150) { out.delete(k); all(b, w.level(b)); }
      // Sometimes one comes on a few streets away, where you have never been.
      if (!lure && s.t > lureAt) { const l = plan.map.blds.filter(b => !s.awake?.[b.uid] && b.h < 40 && b.a > 500 && off(b) > 260 && off(b) < 620); if (l.length) { lure = l[Math.random() * l.length | 0]; all(lure, .6); } else lureAt = s.t + 60; }
    },
    // Things only ever move while you are looking somewhere else.
    frame(fw, gnomes, chair) {
      const aim = Math.atan2(fw[0], fw[2]), away = (x, z, c) => { const l = Math.hypot(x, z) || 1; return (x * Math.sin(aim) + z * Math.cos(aim)) / l < c; };
      if (s.t > gnomeAt) { const g = gnomes[Math.random() * gnomes.length | 0], p = g?.q.position, a = aim + 3.14 + (Math.random() - .5) * 1.4, d = 26 + Math.random() * 26, x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d; if (p && Math.hypot(p.x - s.x, p.z - s.z) > 60 && away(p.x - s.x, p.z - s.z, .2) && w.free(x, z)) { p.x = x; p.z = z; gnomeAt = s.t + 180 + Math.random() * 300; } }
      if (chair && s.t > chairAt) { const p = chair.position, x = p.x - s.x, z = p.z - s.z, d = Math.hypot(x, z); if (away(x, z, .1)) { const to = d > 1500 ? 1100 : Math.max(420, d * .94); if (d > 420) { p.x = s.x + x / d * to; p.z = s.z + z / d * to; } chair.rotation.y = Math.atan2(s.x - p.x, s.z - p.z); chairAt = s.t + 200 + Math.random() * 200; } }
    },
    stop: calmAir, peek: () => ({ out, lure, soon() { lureAt = gnomeAt = chairAt = 0; } }),
  };
}

GAMES.still = { title: 'Still Nobody Home', blurb: 'The horror one, on real streets, a little after sundown. Just you.', accent: '#8a9a78',
  poster(x, w, h, t) {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1020'); g.addColorStop(.62, '#4a3c52'); g.addColorStop(1, '#171420'); x.fillStyle = g; x.fillRect(0, 0, w, h); const y = h * .66; x.fillStyle = '#17141f'; for (let i = 0; i < 9; i++) { const a = w * (i + .1) / 9, b = w / 13, k = 16 + (i * 37 % 23); x.fillRect(a, y - k, b, k + 2); x.beginPath(); x.moveTo(a - 4, y - k); x.lineTo(a + b / 2, y - k - 14); x.lineTo(a + b + 4, y - k); x.fill(); } x.fillStyle = '#e0a860'; x.fillRect(w * 6.1 / 9 + w / 26 - 3, y - 14, 6, 8);
    x.fillStyle = '#14121a'; x.fillRect(0, y, w, h - y); x.fillStyle = '#3f5232'; x.fillRect(w * .16, y + h * .12, w * .2, 7); put(x, 'kid', w * .26, y + h * .12 - 13, 3);
  },
  make: (sv, api) => GAMES.walk.make(sv, api, true) };
window.Still = { haunt, dusk };
}
