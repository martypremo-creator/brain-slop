// Still Nobody Home: the horror game on today's engine and the same real maps, a little after sundown, and with people to hire who are not quite right.
// It is GAMES.walk.make with its third argument on (SCARY in js/walk.js), and its own save, slop.still. js/empty.js stays frozen.
// It is not on the front page. The way in is in Turf the Planet's own menu; `row` below draws it. Please keep it out of release notes.
// Safety, same as everywhere: nothing flashes, nothing jumps out, every change of light takes seconds, and no sudden loud sound.
{
const $ = i => document.getElementById(i), ease = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, key = T => T.la + ',' + T.lo;
const mixed = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// Slow air, not a tune: one held chord at a time, about a third of them left out, and never the same order twice.
const ROOTS = [0, -4, 3, -7, 1, -2, 5]; Music.SONGS.still = { bpm: 38, root: 45, sc: [0, 2, 3, 7, 10], lead: 'sine', seed: 71, amb: true, day: Math.random() * 1e6 | 0, get ch() { const k = Music.step - 1 >> 5, v = k % 7 && mixed(k, this.day) < .34 ? -70 : ROOTS[mixed(k, this.day + 1) * ROOTS.length | 0]; return [v, v, v, v]; } };

// The evening nearest to now when the sun is just under the horizon at this place. The stars, the moon and the weather are the real ones.
const evenings = {}; const dusk = (la, lo) => evenings[la + ',' + lo] ??= (() => { const alt = t => Heavens.altOf(Heavens.above(t).sun.v, la, lo), t0 = Date.now() - 432e5; let best = t0, bd = 1e9; for (let t = t0; t < t0 + 864e5; t += 3e5) { const a = alt(t), d = Math.abs(a + 4) + (alt(t + 3e5) > a ? 40 : 0); if (d < bd) { bd = d; best = t; } } return best; })();

// Wind, as long as sound is on. Two layers of different lengths, so it never comes around the same way. It drops away when it shouldn't.
let air = null; const blow = secs => { const a = Sfx.ac, L = a.sampleRate * secs, n = a.createBufferSource(), b = a.createBuffer(1, L, a.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < L; i++) { v = v * .97 + (Math.random() * 2 - 1) * .1; d[i] = v * Math.min(1, i / 9e4, (L - i) / 9e4) * (.6 + .4 * Math.sin(i / L * 18.85)); } n.buffer = b; n.loop = true; return n; };
const wind = level => { const a = Sfx.ac; if (!Sfx.on || document.hidden) level = 0; if (!air) { if (!level || !a || a.state !== 'running') return; const f = a.createBiquadFilter(), g = a.createGain(), l = [blow(23), blow(31)]; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; l.forEach((n, i) => { n.connect(f); n.start(0, i * 11); }); f.connect(g).connect(a.destination); air = { l, g, at: 0 }; } if (Math.abs(air.at - level) < .004) return; air.g.gain.setTargetAtTime(level, a.currentTime, level > air.at ? 3 : 1.4); air.at = level; };
const calmAir = () => { if (!air) return; const q = air; air = null; try { q.g.gain.setTargetAtTime(0, Sfx.ac.currentTime, .2); q.l.forEach(n => n.stop(Sfx.ac.currentTime + 1.5)); } catch {} }; document.addEventListener('visibilitychange', () => { if (document.hidden && air) wind(0); });

// One of these per game. `w` is what js/walk.js lends it.
let ghost = null; const chime = Sfx.tune;
function haunt(w) {
  const { s } = w, out = new Map(), left = new Set(), shine = new Map(), away = 45; let came = s.t, lookT = 0, hushT = 0, lure = null, lureAt = 0, gnomeAt = 0, chairAt = 0, stepAt = s.t + 60, stood = 0, went = 0, gazeAt = s.t + 200 + Math.random() * 200, gazeT = 0, gazeTo = null, veil = 1, hold = .6, moving2 = false, gusts = Math.random() * 99;
  const box = b => Math.hypot(Math.max(b.box[0] - s.x, 0, s.x - b.box[2]), Math.max(b.box[1] - s.z, 0, s.z - b.box[3])), soon = () => { lureAt = s.t + 240 + Math.random() * 300; gnomeAt = s.t + 120 + Math.random() * 200; chairAt = s.t + 240 + Math.random() * 120; }; soon();
  const pane = document.createElement('div'); pane.id = 'veil'; $('stage')?.append(pane);
  // The things nobody explains stand around the spot where you first came to this town, not around its middle, which can be miles off. They wait until the streets there are known, and nothing stands where it can't be walked to.
  const know = (m, x, z, r) => [[0, 0], [r, r], [r, -r], [-r, r], [-r, -r]].every(([a, b]) => m.known(Math.floor(x + a), Math.floor(z + b)));
  function place(p, m) {
    const [ax, az] = (s.base ||= {})[key(w.T())] ||= [Math.round(s.x), Math.round(s.z)]; p.base = [ax, az]; if (!know(m, ax, az, 230)) return; p.set = true; const far = Math.hypot(ax, az) > 60, open = (x, z, r) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const c = m.cover(x + i, z + j); if (m.cell(x + i, z + j) === 1 || c === 7 || (r > 1 && m.cell(x + i, z + j) === 2)) return false; } return true; };
    const near = (x, z, r) => { x = Math.floor(x); z = Math.floor(z); for (let q = 0; q < 90; q++) for (let k = 0, n = Math.max(1, q * 3); k < n; k++) { const a = k / n * 6.2832, X = x + Math.round(Math.cos(a) * q), Z = z + Math.round(Math.sin(a) * q); if (open(X, Z, r)) return [X + .5, Z + .5]; } return [x + .5, z + .5]; };
    if (far) { for (const q of p.curios) [q.x, q.z] = near(q.x + ax, q.z + az, 1); p.finds = p.finds.map(([t, x, z]) => [t, ...near(x + ax, z + az, 2)]); p.ring = near(p.ring[0] + ax, p.ring[1] + az, 7); Object.assign(p.track, { x: ax, z: az }); }
    // Every square you can walk to from the way out, so the way in is always one of them.
    p.out = m.free(ax, az, 4); const N = 200, X0 = Math.floor(p.out[0]) - 100, Z0 = Math.floor(p.out[1]) - 100, got = new Uint8Array(N * N), line = [100 * N + 100]; got[line[0]] = 1; for (let h = 0; h < line.length; h++) { const i = line[h] / N | 0, j = line[h] % N; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + u, b = j + v; if (a < 0 || b < 0 || a >= N || b >= N || got[a * N + b] || m.cell(X0 + a, Z0 + b) === 1 || m.cover(X0 + a, Z0 + b) === 7) continue; got[a * N + b] = 1; line.push(a * N + b); } }
    const d0 = p.finds.find(q => q[0] === 'door'), a0 = Math.atan2(d0[2] - az, d0[1] - ax); let best = null, bs = 1e9; for (const r of [6, 3]) if (!best) for (const q of line) { const i = q / N | 0, j = q % N, x = X0 + i, z = Z0 + j, d = Math.hypot(i - 100, j - 100); if (d < 55 || d > 95) continue; const a = Math.atan2(j - 100, i - 100) - a0, e = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 20 + Math.abs(d - 72); if (e < bs && open(x, z, r)) { bs = e; best = [x + .5, z + .5]; } } if (best) [d0[1], d0[2]] = best; w.build();
  }
  // The chair goes where a street opens a view of it, its legs clear of the houses, and only while your back is turned.
  function sit(p, m, chair, back) {
    const [ax, az] = p.base || []; if (ax == null || !know(m, ax, az, 900)) return; let best = null, bs = -1e9; for (let k = 0; k < 48; k++) for (const d of [860, 980, 1100]) { const a = k * .1309, x = ax + Math.sin(a) * d, z = az + Math.cos(a) * d; if (!back(x - s.x, z - s.z)) continue; let n = 0; for (let t = 10; t < 620; t += 10) if (m.cell(Math.floor(ax + Math.sin(a) * t), Math.floor(az + Math.cos(a) * t)) !== 1) n++; else if (t < 200) n -= 2; const c = Math.cos(a), i = Math.sin(a); for (const u of [-90, 90]) for (const v of [-80, 80]) if (m.cell(Math.floor(x + u * c - v * i), Math.floor(z - u * i - v * c)) === 1) n -= 6; { const h = [[-90, -80], [90, -80], [-90, 80], [90, 80]].map(([u, v]) => m.height(x + u, z + v)), h0 = m.height(ax, az), lo = Math.min(...h), hi = Math.max(...h); n -= (hi - lo) / 3 + Math.max(0, hi - h0 - 30) / 6 + Math.max(0, h0 - lo - 60) / 6; } if (n > bs) { bs = n; best = [x, z]; } }
    if (!best) return; p.sat = true; p.chair = [...best, Math.atan2(ax - best[0], az - best[1])]; settle(p, chair);
  }
  const settle = (p, c) => { c.position.set(p.chair[0], 0, p.chair[1]); c.rotation.y = p.chair[2]; };
  const H = {
    clock() { const T = w.T(); return T ? dusk(T.la, T.lo) + Math.min(1, (s.t - came) / 5400) * 18e5 : null; }, // it gets a little later the longer you stay, never all the way to black
    level: (b, v) => out.has(b.uid) ? 0 : lure?.uid === b.uid ? Math.max(v, .6) : v,
    glow: b => shine.get(b.uid) ?? 1, busy: () => moving2, dark: () => veil > .98,
    moved() { out.clear(); left.clear(); shine.clear(); lure = null; came = s.t; veil = 1; hold = .6; soon(); const p = w.plan(), b = p.map && s.base?.[key(w.T())]; if (b) p.base = b; },
    step(dt, moving) {
      const inside = w.inside(), p = w.plan(), door = p && (inside ? p.out || [.5, .5] : w.ajar() ? w.doorAt() : null);
      // Going through is a slow fade to dark and back, never a cut.
      { const d = door ? Math.hypot(door[0] - s.x, door[1] - s.z) : 99, to = (hold -= dt) > 0 || inside?.t > 300 ? 1 : 1 - ease(1.6, 8, d); veil += clamp(to - veil, -dt / 2.6, dt / 1.4); const v = veil.toFixed(3); if (pane.dataset.v !== v) { pane.dataset.v = v; pane.style.opacity = v; } }
      if (gazeT > 0) gazeT -= dt; else if (!inside && s.homes?.length && s.t > gazeAt) { gazeAt = s.t + 300 + Math.random() * 400; gazeT = 7; hushT = Math.max(hushT, 9); gazeTo = p?.sat ? [p.chair[0], p.chair[1]] : [s.x, s.z]; }
      gusts += dt; wind(inside ? 0 : hushT > 0 ? .02 : Math.round((.13 + .05 * Math.sin(gusts * .11) + .03 * Math.sin(gusts * .047 + 2)) * 100) / 100); hushT -= dt;
      moving2 = false; for (const [k, v] of shine) { const to = out.has(k) ? 0 : 1, n = v + clamp(to - v, -dt / 3, dt / 3); if (n !== v) moving2 = true; n === 1 && to ? shine.delete(k) : shine.set(k, n); }
      if (inside || !p) return;
      // You stop. Whoever was walking stops too, a moment later.
      if (moving) { if (stood > 1) went = 0; stood = 0; went += dt; } else { stood += dt; if (went > 4 && stood > .3) { if (s.t > stepAt && Math.random() < .3) { stepAt = s.t + 150 + Math.random() * 300; [420, 900, 1450].forEach((t, i) => setTimeout(() => { if (!document.hidden && ghost === H) Sfx.blip(64 - i * 3, .06, 'triangle', .05 - i * .012, 0); }, t)); } went = 0; } }
      const m = p.map; if ((lookT -= dt) > 0 || !m) return; lookT = .5; if (!p.set) place(p, m);
      // The lights you woke stay on until you have been away and come back to the door.
      const near = m.near(s.x, s.z, 170), seen = new Set(); for (const b of near) { if (seen.has(b.uid) || !((s.awake?.[b.uid] || 0) > 1 || lure?.uid === b.uid)) continue; const d = Math.min(...near.filter(q => q.uid === b.uid).map(box)); seen.add(b.uid); if (d > away || lure?.uid === b.uid) left.add(b.uid); if (d < 26 && left.has(b.uid) && !out.has(b.uid)) { out.set(b.uid, b); shine.set(b.uid, shine.get(b.uid) ?? 1); hushT = 9; w.light(b, 0); if (lure?.uid === b.uid) { lure = null; lureAt = s.t + 300 + Math.random() * 500; } } }
      for (const [k, b] of out) if (box(b) > 150) { out.delete(k); w.light(b, m.level(b)); }
      // Sometimes one comes on a few streets away, where you have never been.
      if (!lure && s.t > lureAt) { const l = m.blds.filter(b => !s.awake?.[b.uid] && b.h < 40 && b.a > 500 && box(b) > 260 && box(b) < 620); if (l.length) { lure = l[Math.random() * l.length | 0]; w.light(lure, .6); } else lureAt = s.t + 60; }
      else if (lure && box(lure) > 1100) { const b = lure; lure = null; w.light(b, m.level(b)); lureAt = s.t + 240 + Math.random() * 300; }
    },
    // Things only ever move while you are looking somewhere else.
    frame(fw, gnomes, things) {
      const p = w.plan(), chair = things.getObjectByName('chair'), l0 = Math.hypot(fw[0], fw[2]) || 1, back = (x, z, c = .1) => (x * fw[0] + z * fw[2]) / l0 / (Math.hypot(x, z) || 1) < c; if (w.inside()) return;
      if (chair) { chair.visible = !p.map || !!p.sat; if (p.map && p.set && !p.sat && (this.n = (this.n || 0) + 1) % 40 === 0) sit(p, p.map, chair, back); }
      if (s.t > gnomeAt) { const g = gnomes[Math.random() * gnomes.length | 0]?.q.position, a = Math.atan2(fw[0], fw[2]) + 3.14 + (Math.random() - .5) * 1.4, d = 26 + Math.random() * 26, x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d; if (g && Math.hypot(g.x - s.x, g.z - s.z) > 60 && back(g.x - s.x, g.z - s.z, .2) && w.free(x, z)) { g.x = x; g.z = z; gnomeAt = s.t + 180 + Math.random() * 300; } }
      if (chair?.visible && s.t > chairAt) { const x = p.chair[0] - s.x, z = p.chair[1] - s.z, d = Math.hypot(x, z); if (back(x, z)) { const to = d > 1500 ? 1100 : Math.max(420, d * .94); if (d > 420) p.chair = [s.x + x / d * to, s.z + z / d * to, 0]; p.chair[2] = Math.atan2(s.x - p.chair[0], s.z - p.chair[1]); settle(p, chair); chairAt = s.t + 200 + Math.random() * 200; } }
    },
    // Now and then they all stop, and look the same way.
    gaze: () => gazeT > 0 ? gazeTo : null,
    stop() { calmAir(); pane.remove(); if (ghost === H) { ghost = null; Sfx.tune = chime; document.body.classList.remove('still'); } },
    peek: () => ({ out, lure, left, veil, soon() { lureAt = gnomeAt = chairAt = gazeAt = 0; } }),
  };
  ghost = H; Sfx.tune = ns => chime.call(Sfx, ns.slice(0, 3).map(n => n / 4)); return H;
}

// The first time, everything you have in Turf the Planet comes along: each town, its grass, your coins, what you carry and whoever works for you, though not what you found.
// Turf the Planet's save is only read, never written, and if there is no room the game starts empty and says so. A game already under way is left alone unless its player picks it from the menu, and then it is added to, never replaced. `from` marks a save that has had this, and `crew` one whose people came too; Start over takes a fresh copy.
const HIRES = ['kid', 'gang', 'yard', 'cut', 'run', 'tag'], KEEP = ['coins', 'total', 'done', 'sod', 'first', 'who', 'more', 'free', 'owed', 'mended', 'green', 'nodots'];
// Every game on this page shares one small store in the browser, about 5 million letters. A lawn comes over whole or not at all, and only when both games could go on saving afterward: this counts the new save, the old one set aside, and GROW more for what is laid later. The copies set aside at updates count as room to grow, because js/shell.js drops them when a save needs the space. It asks the browser itself, by holding that much for a moment.
const GROW = 1e6, size = k => (localStorage.getItem('slop.' + k) || '').length;
function room(now, first = '') { const put = Math.max(0, now.length - size('still')) + Math.max(0, first.length - size('still.first')); let spare = 0; for (const k of Object.keys(localStorage)) if (/^slop\..+\.before$/.test(k)) spare += localStorage.getItem(k).length; try { localStorage.setItem('slop.room', 'x'.repeat(put + Math.max(0, GROW - spare))); return true; } catch { return false; } finally { localStorage.removeItem('slop.room'); } }
// Writes the new game and sets the old one aside. If either doesn't go in whole, both are put back exactly as they were.
function swap(now, first) { const put = [['slop.still.first', first], ['slop.still', now]], was = put.map(([k]) => [k, localStorage.getItem(k)]); try { for (const [k, v] of put) { localStorage.setItem(k, v); if (localStorage.getItem(k) !== v) throw 0; } return true; } catch { for (const [k, v] of was) if (localStorage.getItem(k) !== v) try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} return false; } }
const FULL = 'There is not enough room in this browser to bring your lawn over and keep saving both games. Nothing was changed.', BARE = 'There is not enough room in this browser for your lawn here as well, so this game starts empty. Your lawn in Turf the Planet has not changed.';
// A whole save as one list of towns, the one you are standing in included.
function towns(v) { const s = v?.s, o = {}; if (!s) return o; for (const [k, q] of Object.entries(s.towns || {})) o[k] = { ...q }; if (s.town) o[s.town.join()] = { name: '', g: v.grid || {}, low: s.low, n: s.n, pv: s.pv, laid: s.laid, map: s.map, found: s.found, got: s.got, lit: s.lit, awake: s.awake, homes: s.homes, owe: s.due || 0, at: [Math.floor(s.x) + .5, Math.floor(s.z) + .5] }; return o; }
// Two lawns in the same town become one, and no laid square is ever left out. A lawn is measured in feet from its map's own spot, so when the spots differ `b` is moved by exactly that much. One from before its map had loaded keeps its numbers, as it would have when the map came.
function both(a, b) {
  if (!a) return b; if (!b) return a; const owe = (a.owe || 0) + (b.owe || 0); if (!b.g && !b.low) return { ...a, owe }; if (!a.g) return { ...b, owe: owe + (a.laid || 0) }; // a town finished before its grass was written down: that much grows back
  const u0 = a.map && b.map ? b.map.dx - a.map.dx : 0, v0 = a.map && b.map ? b.map.dz - a.map.dz : 0; let more = 0;
  const join = (p, q) => { const A = Turf.plain(p), B = Turf.plain(q), hot = {}, val = (s, i) => { const v = s.charCodeAt(i >> 1) - 48; return i & 1 ? v % 6 : v / 6 | 0; };
    for (const k in B) { const X = (Math.floor(k / 8192) - 4096) * 32 + u0, Z = (k % 8192 - 4096) * 32 + v0; for (let i = 0; i < 1024; i++) { const v = val(B[k], i); if (!v) continue; const x = X + (i >> 5), z = Z + (i & 31), n = (Math.floor(x / 32) + 4096) * 8192 + Math.floor(z / 32) + 4096, c = hot[n] ||= A[n] ? Uint8Array.from({ length: 1024 }, (_, e) => val(A[n], e)) : new Uint8Array(1024), e = (x & 31) * 32 + (z & 31), laid = q => q === 1 || q === 2 || q === 4; if (laid(c[e]) || (c[e] && !laid(v))) continue; if (laid(v)) more++; c[e] = v; } }
    for (const n in hot) { let q = ''; for (let e = 0; e < 1024; e += 2) q += String.fromCharCode(48 + hot[n][e] * 6 + hot[n][e + 1]); A[n] = q; }
    // Written the short way when there is much of it, exactly as js/walk.js does, so that a joined lawn takes no more room than either would.
    const g = {}, all = [], full = '7'.repeat(512), some = Object.keys(A).map(Number).sort((x, y) => x - y), short = some.filter(k => A[k] !== full).length > Turf.many; let was = 0, t = '';
    for (const k of some) { if (A[k] === full) all.push(k); else if (short && !/[^0167]/.test(A[k])) { const d = k - was; was = k; t += (d < 8192 ? '' : String.fromCharCode(0x5000 + (d >> 13))) + String.fromCharCode(0x2800 + (d & 8191)) + Turf.tight(Uint8Array.from({ length: 1024 }, (_, e) => val(A[k], e))); } else g[k] = A[k].replace(/(.)\1{4,}/g, (m, c) => `${c}{${m.length}}`); } if (t) g.z = t; if (all.length) { const o = []; for (let i = 0, n; i < all.length; i += n) { n = 1; while (all[i + n] === all[i] + n) n++; o.push(n > 1 ? all[i] + '+' + n : all[i]); } g.all = o.join(); } return g; };
  const g = join(a.g, b.g), low = a.low || b.low ? join(a.low, b.low) : undefined, awake = { ...a.awake }; for (const k in b.awake) awake[k] = Math.max(awake[k] || 0, b.awake[k]);
  return { ...a, g, ...(low ? { low } : {}), awake, owe, map: a.map || b.map, lit: [...new Set([...(a.lit || []), ...(b.lit || [])])], laid: (a.laid || 0) + more, at: b.at ? [b.at[0] + u0, b.at[1] + v0] : a.at }; }
// 0.0.37 left out the grass of a town whose two maps differed, or where one had none yet, and anything laid under water. The game as it was before is still in slop.still.first, so that comes back, on top of everything laid since.
const HERE = ['town', 'laid', 'n', 'pv', 'map', 'low', 'lit', 'awake', 'homes', 'due', 'seen', 'gift', 'x', 'z', 'got', 'found'];
function mend(sv) { try {
  const v = JSON.parse(localStorage.getItem('slop.still.first')); if (!v?.s || !sv.s.town) return null; const now = towns(sv), was = towns(v), s = { ...sv.s, from: 2, towns: now }; let hit = false;
  for (const k in was) { const a = now[k], b = was[k], q = both(a, b); if (a && q.laid === a.laid) continue; now[k] = { ...q, owe: a?.owe || 0, at: a?.at || b.at, found: a?.found || b.found || [], got: a?.got || b.got || [], homes: a?.homes || [] }; hit = true; }
  if (!hit) return null; for (const q of HERE) delete s[q]; return { at: sv.s.town, sv: { s } }; } catch { return null; } }
function bring(old) {
  let v; try { v = JSON.parse(localStorage.getItem('slop.walk')); } catch {} const m = v?.s, k = m?.town?.join(); if (!k) return null;
  const mine = towns(old), theirs = towns(v), o = old?.s || {}, s = { ...o, from: 2, crew: 1, t: o.t || 0, lv: {} }; for (const q of KEEP) if (m[q] !== undefined && s[q] === undefined) s[q] = m[q]; s.total = o.from ? Math.max(m.total || 0, o.total || 0) : (m.total || 0) + (o.total || 0); s.done = [...(m.done || []), ...(o.done || []).filter(q => !m.done?.some(d => d[0] === q[0] && d[1] === q[1]))]; for (const q of new Set([...Object.keys(m.lv || {}), ...Object.keys(o.lv || {})])) { const a = m.lv?.[q] || 0, b = o.lv?.[q] || 0, n = HIRES.includes(q) ? a + b : Math.max(a, b); if (n) s.lv[q] = n; } s.coins = Math.max(m.coins || 0, o.coins || 0); s.more = { ...o.more, ...m.more }; s.towns = {};
  for (const q of HERE) delete s[q];
  for (const q of new Set([...Object.keys(theirs), ...Object.keys(mine)])) { const a = theirs[q], r = both(a && { ...a, found: [], got: [] }, mine[q]); s.towns[q] = { ...r, found: mine[q]?.found || [], got: mine[q]?.got || [], homes: [...(a?.homes || []), ...(mine[q]?.homes || [])], owe: (o.from ? 0 : a?.owe || 0) + (mine[q]?.owe || 0) }; if (!s.towns[q].name) s.towns[q].name = s.more[q]?.[0] || ''; }
  return { at: o.town || m.town, sv: { s } }; }
// Said more quietly here: what you earned, and no cheering.
const plain = t => /home\.|flowers|porch|woke|buildings lit|light is on|light on the block/i.test(t) ? t.match(/\+\S+$/)?.[0] || '' : /^That's |, as it really is$|is green again$/.test(t) ? '' : t;
GAMES.still = { title: 'Still Nobody Home', accent: '#8a9a78', ring: true, under: 'walk', poster() {},
  make(sv, api) {
    let first = sv?.at ? { at: sv.at, sv: { s: sv.s } } : sv?.s?.from === 1 ? mend(sv) : sv?.s?.town || sv?.s?.from ? null : bring(sv); const fresh = first && !sv?.at && !sv?.s, bare = fresh && !room(JSON.stringify(first.sv)) && first.at; if (bare) first = null; const say = (t, hold) => { t = plain(t); if (t) api.toast(t, hold); }, g = GAMES.walk.make(first?.sv || sv || null, { ...api, toast: say }, true), H = ghost, { more, dispose } = g; if (first) g.start(...first.at); else if (bare) { g.start(...bare); api.toast(BARE, 14000); } else if (g.s.from === 1) g.s.from = 2;
    const main = !g.s.crew && !!localStorage.getItem('slop.walk'); const over = () => { const v = g.save(), f = bring(v); return f && { now: JSON.stringify({ ...f.sv, at: f.at }), first: JSON.stringify(v) }; }, no = () => { tool[0] = 'Bring your lawn over: not enough room in this browser'; api.toast(FULL, 9000); };
    const tool = ['Bring your lawn over', () => { const f = over(); if (!f) return api.toast('There is nothing to bring yet.'); if (!room(f.now, f.first)) return no(); tool[0] = 'Bring your lawn over'; api.ask('Bring your lawn over?', 'Every town, all the grass and everyone who works for you in Turf the Planet come into this game. What you have here stays, and Turf the Planet does not change.', 'Not now', 'Bring it', () => {
      const f = over(); if (!f || !room(f.now, f.first) || !swap(f.now, f.first)) return no(); g.nosave = true; SLOP.open('still'); }); }, () => main && !g.s.crew && !!g.s.town && !g.peek().inside]; g.tools.push(tool);
    document.body.classList.add('still'); g.haunt = H; g.say = say; g.tools[6][2] = () => false;
    g.more = () => more().map(t => t.replace(/, [\d,]+ with flowers.*/, '')); g.dispose = () => { dispose(); H.stop(); }; return g; } };

// A row of houses at the foot of Turf the Planet's list. Nothing says what it is for. Put every light out and you are there; leave one on and they all come back after a while.
const HOUSES = [[30, 20, 0], [26, 26, 1], [34, 18, 0], [28, 22, 1], [32, 20, 0]];
function row(list, g) {
  const here = !!g.haunt; list.insertAdjacentHTML('beforeend', `<svg id="houses" viewBox="0 0 250 56" aria-hidden="true">${HOUSES.map(([w, h, flat], i) => { const x = 25 + i * 50, l = x - w / 2, t = 50 - h; return `<g><path d="M${l} 50V${t}h${w}V50z"/><path d="${flat ? `M${l - 2} ${t}h${w + 4}v-3h-${w + 4}z` : `M${l - 3} ${t + 1}L${x} ${t - 13}l${w / 2 + 3} 14z`}"/><rect class="w" x="${x - 8}" y="${t + 6}" width="6" height="7"/><path d="M${x + 3} 50v-10h5v10"/><rect class="hit" x="${x - 25}" width="50" height="56"/></g>`; }).join('')}<path d="M0 50h250"/></svg>`);
  const svg = list.querySelector('#houses'), all = [...svg.querySelectorAll('g')]; if (here) return all.forEach(q => q.classList.add('off')); let t = 0, gone = false;
  svg.onclick = e => { const q = e.target.closest('g'); if (!q || gone) return; q.classList.add('off'); clearTimeout(t); if (!all.every(q => q.classList.contains('off'))) { t = setTimeout(() => all.forEach(q => q.classList.remove('off')), 45e3); return; } gone = true; const v = document.createElement('div'); v.id = 'nightfall'; document.body.append(v); setTimeout(() => v.classList.add('on'), 2600); setTimeout(() => { SLOP.open('still'); setTimeout(() => v.classList.remove('on'), 300); setTimeout(() => v.remove(), 3200); }, 5400); };
}
document.head.insertAdjacentHTML('beforeend', `<style>
#veil,#nightfall{position:absolute;inset:0;background:#07060b;pointer-events:none;z-index:3}#nightfall{position:fixed;z-index:50;opacity:0;transition:opacity 2.4s;pointer-events:auto}#nightfall.on{opacity:1}
#houses{display:block;grid-column:1/-1;width:250px;height:56px;margin:26px 0 10px;opacity:.55}#houses path{fill:none;stroke:#ffe3a3;stroke-opacity:.55;stroke-width:1;stroke-linejoin:round}#houses .w{fill:#ffcf6b;transition:opacity 2.4s}#houses .off .w{opacity:0}#houses .hit{fill:transparent}
body.still.ring{--cream:#e4e0d6;--gold:#b9b6a4;--dusk:12,11,18}.still :is(#pane canvas,.coin,.art,#rsod){filter:saturate(.3) brightness(.85)}.still :is(#rstats,#stage .ver){display:none!important}.still #rlist button[data-i]>i::before,.still #rtown span:last-child::before{filter:saturate(.3)}
</style>`);
// Dust on everything they wear.
const dusty = {}, ash = c => typeof c !== 'string' ? c : dusty[c] ??= (() => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), m = v[0] * .3 + v[1] * .59 + v[2] * .11; return '#' + v.map((q, i) => Math.round((q * .22 + m * .78) * [.86, .84, .8][i] + 14).toString(16).padStart(2, '0')).join(''); })();
window.Still = { haunt, dusk, row, both, ash };
}
