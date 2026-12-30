// Still Nobody Home: the horror game on today's engine and the same real maps, a little after sundown, and with people to hire who are not quite right.
// It is GAMES.walk.make with its third argument on (SCARY in js/walk.js), and its own save, slop.still. js/empty.js stays frozen.
// It is not on the front page. The way in is in Turf the Planet's own menu; `row` below draws it. Please keep it out of release notes.
// Safety, same as everywhere: nothing flashes, nothing jumps out, every change of light takes seconds, and no sudden loud sound.
{
const $ = i => document.getElementById(i), ease = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, key = T => T.la + ',' + T.lo;
const mixed = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// Slow air, not a tune: one held chord at a time, about a third of them left out, and never the same order twice.
const ROOTS = [0, -4, 3, -7, 1, -2, 5]; Music.SONGS.still = { bpm: 38, root: 45, sc: [0, 2, 3, 7, 10], lead: 'sine', seed: 71, amb: true, day: Math.random() * 1e6 | 0, get ch() { const k = Music.step - 1 >> 5, v = k % 7 && mixed(k, this.day) < .34 ? -70 : ROOTS[mixed(k, this.day + 1) * ROOTS.length | 0]; return [v, v, v, v]; } };

// The nearest night to now with a big moon well up at this place, so it is as blue as Turf the Planet by night. The stars, the moon and the weather are the real ones.
const nights = {}; const night = (la, lo) => nights[la + ',' + lo] ??= (() => { let best = Date.now(), bd = 1e9; const t0 = best - 13e8; for (let t = t0; t < t0 + 26e8; t += 12e5) { const o = Heavens.above(t), sun = Heavens.altOf(o.sun.v, la, lo); if (sun > -6 && bd < 200) continue; const p = o.sun.v, q = o.moon.v, full = (1 - (p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / Math.hypot(...p) / Math.hypot(...q)) / 2, d = Math.max(0, sun + 14) * 9 + Math.abs(Heavens.altOf(q, la, lo) - 38) + (1 - full) * 120; if (d < bd) { bd = d; best = t; } } return best; })();

// Wind, as long as sound is on. Two layers of different lengths, so it never comes around the same way. It drops away when it shouldn't.
let air = null; const blow = secs => { const a = Sfx.ac, L = a.sampleRate * secs, n = a.createBufferSource(), b = a.createBuffer(1, L, a.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < L; i++) { v = v * .97 + (Math.random() * 2 - 1) * .1; d[i] = v * Math.min(1, i / 9e4, (L - i) / 9e4) * (.6 + .4 * Math.sin(i / L * 18.85)); } n.buffer = b; n.loop = true; return n; };
const wind = level => { const a = Sfx.ac; if (!Sfx.on || document.hidden) level = 0; if (!air) { if (!level || !a || a.state !== 'running') return; const f = a.createBiquadFilter(), g = a.createGain(), l = [blow(23), blow(31)]; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; l.forEach((n, i) => { n.connect(f); n.start(0, i * 11); }); f.connect(g).connect(a.destination); air = { l, g, at: 0 }; } if (Math.abs(air.at - level) < .004) return; air.g.gain.setTargetAtTime(level, a.currentTime, level > air.at ? 3 : 1.4); air.at = level; };
const calmAir = () => { if (!air) return; const q = air; air = null; try { q.g.gain.setTargetAtTime(0, Sfx.ac.currentTime, .2); q.l.forEach(n => n.stop(Sfx.ac.currentTime + 1.5)); } catch {} }; document.addEventListener('visibilitychange', () => { if (document.hidden && air) wind(0); });

// What there is to come across. Every few streets something has been left out in the open, always at the same spot in the same town. Lay grass all the way around one and its light comes up slowly, and stays, and can be seen from high above. Once there is a real lawn, deer come to it. They never let you get close.
// The Earth is dark in this game. The only lights on it are the towns where you have laid grass, a little brighter the more there is.
const CELL = 380, LAMP = ['#241d18', '#ffcf86'];
function scenes(w) {
  const { s } = w, spots = new Map(), herd = []; let T3 = null, all = null, kit = null, tex = null, pix = null, glowT = null, last = s.t, lookT = 0, herdT = 0, wind = 0, chartT = 0, seen = -1;
  const town = () => key(w.T()), lit = () => (s.hearth ||= {})[town()] ||= [], mats = {}, col = c => mats[c] ||= new T3.MeshLambertMaterial({ color: c });
  const soft = () => { if (glowT) return glowT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,196,120,1)'); g.addColorStop(.35, 'rgba(255,170,90,.35)'); g.addColorStop(1, 'rgba(255,150,70,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return glowT = new T3.CanvasTexture(c); };
  const still = o => o.traverse(m => { m.frustumCulled = false; });
  function make(q) {
    const g = q.g = new T3.Group(), R = i => mixed(q.k * 7 + i, 91), box = (a, b, c, k, x, y, z, p = g) => kit.box(p, a, b, c, col(k), x, y, z), tube = (r0, r1, h, k, x, y, z) => { const m = new T3.Mesh(new T3.CylinderGeometry(r0, r1, h, 14), col(k)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    q.chairs = []; const chair = (x, z, a) => { const c = kit.seat(g, x, z, a); q.chairs.push(c); return c; }, bulb = (m, x, y, z, r = 8) => { q.bulb = m; m.position.set(x, y, z); g.add(m); const h = q.halo = new T3.Mesh(new T3.PlaneGeometry(2, 2), new T3.MeshBasicMaterial({ map: soft(), transparent: true, depthWrite: false, blending: T3.AdditiveBlending, fog: false, opacity: 0 })); h.rotation.x = -Math.PI / 2; h.position.set(x, .35, z); q.r = r; g.add(h); }, shine = () => new T3.MeshBasicMaterial({ color: LAMP[0], fog: false });
    const lamp = (x, z, h = 5.4) => { tube(.55, .65, .14, '#4a443e', x, .07, z); tube(.06, .06, h, '#6d6458', x, h / 2, z); bulb(new T3.Mesh(new T3.CylinderGeometry(.45, .85, 1.1, 18, 1, true), Object.assign(shine(), { side: T3.DoubleSide })), x, h + .2, z); };
    if (q.t === 0) { box(4.6, .2, 3, '#6b5644', 0, 2.5, 0); for (const a of [-2, 2]) for (const b of [-1.2, 1.2]) box(.2, 2.4, .2, '#5a4838', a, 1.2, b); chair(-3.4, 0, Math.PI / 2); chair(4.6, 1.2, -2.2); for (const a of [-1.4, 1.4]) { tube(.42, .36, .06, '#cfcabd', a, 2.63, 0); tube(.13, .1, .4, '#b9c4c6', a, 2.8, .7); } lamp(0, -3); }
    else if (q.t === 1) { for (let i = 0; i < 9; i++) if (i !== 4) { const a = i * .6981; chair(Math.sin(a) * 7, Math.cos(a) * 7, a + Math.PI); } lamp(0, 0, 6.4); }
    else if (q.t === 2) { box(5, .7, 7.2, '#54483d', 0, .9, 0); box(4.8, .8, 6.9, '#b8b2a4', 0, 1.6, 0); box(4.9, .3, 4.4, '#7d8478', 0, 2.05, 1.2); box(3.4, .4, 1.3, '#d2cdbf', 0, 2.2, -2.5).rotation.x = .12; box(5, 3.4, .25, '#54483d', 0, 1.9, -3.7); box(1.5, 2.1, 1.5, '#5d4f42', 3.8, 1.05, -2.8); tube(.2, .3, .7, '#8c8377', 3.8, 2.45, -2.8); bulb(new T3.Mesh(new T3.CylinderGeometry(.3, .6, .75, 18, 1, true), Object.assign(shine(), { side: T3.DoubleSide })), 3.8, 3.1, -2.8); }
    else if (q.t === 3) { box(4, 2.6, 3.2, '#a9a497', 0, 1.3, 0); const r = new T3.Mesh(new T3.CylinderGeometry(0, 2.9, 1.9, 4, 1), col('#4d4642')); r.position.y = 3.5; r.rotation.y = Math.PI / 4; r.castShadow = true; g.add(r); box(.7, 1.4, .1, '#5a3f34', .9, .7, 1.62); box(.5, 1.1, .5, '#6b5f57', -1, 4, -.4); bulb(new T3.Mesh(new T3.BoxGeometry(.9, .8, .1), shine()), -.8, 1.5, 1.63, 5); q.halo.position.z = 3; }
    else if (q.t === 4) { const h = 46 + R(1) * 30; for (const e of [-.9, .9]) box(.22, h, .22, '#7a6a58', e, h / 2, 0); for (let i = 0; i < h / 1.4 - 1; i++) box(1.7, .13, .13, '#857562', 0, 1.2 + i * 1.4, 0); bulb(new T3.Mesh(new T3.SphereGeometry(.5, 14, 10), shine()), 0, h + .6, 0, 9); }
    else { for (const e of [-2.4, 2.4]) box(.35, 7, .35, '#ada697', e, 3.5, 0); box(5.1, .35, .35, '#ada697', 0, 7, 0); box(5.4, .3, .9, '#ada697', 0, 2.1, 0); box(.14, 4.7, .16, '#ada697', 0, 4.6, 0); box(4.6, .14, .16, '#ada697', 0, 4.6, 0); bulb(new T3.Mesh(new T3.PlaneGeometry(4.5, 4.7), Object.assign(shine(), { side: T3.DoubleSide })), 0, 4.6, -.06, 8); chair(0, 5, Math.PI); }
    g.position.set(q.x, 0, q.z); g.rotation.y = q.a; still(g); all.add(g); show(q);
  }
  // `v` runs from dark to lit over about eight seconds.
  function show(q) { const e = q.v * q.v * (3 - 2 * q.v), d = clamp(w.dist() / 260, 1, 14); q.bulb.material.color.set(LAMP[0]).lerp(shade ||= new T3.Color(LAMP[1]), e); q.halo.material.opacity = e * .8; q.halo.scale.setScalar(q.r * d); q.halo.visible = e > .002; } let shade = null;
  const drop = q => { if (!q.g) return; q.g.traverse(m => m.geometry?.dispose()); all?.remove(q.g); q.g = null; };
  function find(m) {
    const I = Math.floor(s.x / CELL), J = Math.floor(s.z / CELL); for (let a = I - 2; a <= I + 2; a++) for (let b = J - 2; b <= J + 2; b++) { const k = a + ',' + b; if (spots.has(k)) continue; if (mixed(a * 31 + 7, b * 17 + 3) < .3) { spots.set(k, null); continue; }
      const X = Math.floor((a + .2 + .6 * mixed(a, b * 3 + 1)) * CELL), Z = Math.floor((b + .2 + .6 * mixed(a * 5 + 2, b)) * CELL); if (![[0, 0], [70, 70], [70, -70], [-70, 70], [-70, -70]].every(([u, v]) => m.known(X + u, Z + v))) continue;
      const ok = (x, z) => { for (let i = -9; i <= 9; i += 1.5) for (let j = -9; j <= 9; j += 1.5) { const e = Math.floor(x + i), f = Math.floor(z + j), c = m.cover(e, f); if (m.cell(e, f) || c === 7 || c === 4) return false; } return true; }; let at = null; for (let q = 0; q < 14 && !at; q++) for (let n = 0; n < Math.max(1, q * 5); n++) { const t = n / Math.max(1, q * 5) * 6.2832, x = X + Math.round(Math.cos(t) * q * 5), z = Z + Math.round(Math.sin(t) * q * 5); if (ok(x, z)) { at = [x, z]; break; } }
      const n = Math.imul(a, 7349) + b; spots.set(k, at && { id: k, k: n, x: at[0] + .5, z: at[1] + .5, a: mixed(n, 5) * 6.2832, t: mixed(n, 11) * 6 | 0, v: lit().includes(k) ? 1 : 0, on: lit().includes(k), turnAt: 0 }); return; }
  }
  // A deer, about four feet at the back, in the colors of dead grass.
  function deer(i) {
    const g = new T3.Group(), c = ['#7b6a58', '#6f6153', '#85745f'][i % 3], P = (r, h, x, y, z, rx = 0, k = c, p = g) => { const m = new T3.Mesh(new T3.CapsuleGeometry(r, h, 5, 12), col(k)); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; p.add(m); return m; };
    P(.66, 2.1, 0, 3.15, 0, Math.PI / 2); P(.7, .5, 0, 3.2, .95, Math.PI / 2); P(.16, .3, 0, 3.4, -1.85, .5, '#c9c0ae'); const legs = [[-.36, 1.15], [.36, 1.15], [-.36, -1.2], [.36, -1.2]].map(([x, z]) => { const l = new T3.Group(); l.position.set(x, 2.9, z); g.add(l); P(.2, .8, 0, -.6, 0, 0, c, l); P(.1, 1.5, 0, -1.95, 0, 0, '#5b4d40', l); return l; });
    const neck = new T3.Group(); neck.position.set(0, 3.5, 1.45); g.add(neck); P(.33, 1.35, 0, .85, 0, 0, c, neck); const head = new T3.Group(); head.position.set(0, 1.85, 0); neck.add(head); P(.27, .45, 0, 0, .3, Math.PI / 2, c, head); P(.15, .4, 0, -.08, .8, Math.PI / 2, '#4d4238', head); for (const e of [-1, 1]) { const q = P(.1, .4, e * .34, .3, 0, 0, c, head); q.rotation.z = -e * .9; q.scale.z = .5; }
    if (i % 4 === 1) for (const e of [-1, 1]) { P(.05, 1.3, e * .4, .95, -.1, 0, '#a89a82', head).rotation.z = -e * .35; P(.04, .7, e * .75, 1.3, .2, .7, '#a89a82', head); P(.04, .6, e * .5, 1, .3, 1, '#a89a82', head); }
    g.scale.setScalar(.88 + mixed(i, 3) * .24); still(g); return { g, legs, neck, head, up: 0, t: i * 1.7 };
  }
  function graze(dt, back, look) {
    const want = s.laid < 1500 ? 0 : Math.min(9, 2 + Math.floor(Math.log2(s.laid / 1500) * .8)); if (!w.plan()?.map) return;
    if ((herdT -= dt) < 0) { herdT = 2; for (let i = herd.length - 1; i >= 0; i--) { const d = herd[i], x = d.x - s.x, z = d.z - s.z; if (Math.hypot(x, z) > 620 && back(x, z, .5)) { all.remove(d.o.g); d.o.g.traverse(m => m.geometry?.dispose()); herd.splice(i, 1); } }
      // They are only ever there already, never seen to arrive. The first picks a place and the rest stay near it.
      if (herd.length < want) for (let n = 0; n < 30; n++) { const lead = herd[0], a = Math.random() * 6.2832, r = lead ? 12 + Math.random() * 34 : 130 + Math.random() * 230, x = (lead ? lead.x : s.x) + Math.cos(a) * r, z = (lead ? lead.z : s.z) + Math.sin(a) * r, D = Math.hypot(x - s.x, z - s.z); if (D < 110 || !w.grass(x, z) || !back(x - s.x, z - s.z, .15) || herd.some(o => Math.hypot(o.x - x, o.z - z) < 7) || ![[3, 0], [-3, 0], [0, 3], [0, -3]].every(([u, v]) => w.free(x + u, z + v))) continue; const o = deer(herd.length ? herd.n = (herd.n || 0) + 1 : herd.n = 0); all.add(o.g); herd.push({ o, x, z, a: Math.random() * 6.28, to: null, up: 0, rest: 5 + Math.random() * 20 }); break; } }
    const close = Math.min(999, ...herd.map(d => Math.hypot(d.x - s.x, d.z - s.z)));
    for (const d of herd) { const o = d.o, away = Math.atan2(d.x - s.x, d.z - s.z), wary = close < 120 || !!look, flee = close < 85; let sp = 0, face = d.a; d.rest -= dt;
      if (flee) { sp = close < 45 ? 15 : 6; face = away; d.to = null; } else if (wary) face = look ? Math.atan2(look[0] - d.x, look[1] - d.z) : away + Math.PI; else if (d.to) { const x = d.to[0] - d.x, z = d.to[1] - d.z; if (Math.hypot(x, z) < 1.5) { d.to = null; d.rest = 9 + Math.random() * 30; } else { sp = 2.4; face = Math.atan2(x, z); } } else if (d.rest < 0) { const x = d.x + (Math.random() - .5) * 40, z = d.z + (Math.random() - .5) * 40; d.rest = 3; if (w.grass(x, z)) d.to = [x, z]; }
      let e = Math.atan2(Math.sin(face - d.a), Math.cos(face - d.a)); d.a += clamp(e, -1.5 * dt, 1.5 * dt); d.sp = (d.sp || 0) + clamp(sp - (d.sp || 0), -9 * dt, 9 * dt); if (d.sp > .05) { let went = false; for (const t of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const x = d.x + Math.sin(d.a + t) * d.sp * dt, z = d.z + Math.cos(d.a + t) * d.sp * dt; if (w.free(x + Math.sin(d.a + t) * 3, z + Math.cos(d.a + t) * 3) && w.free(x, z)) { d.x = x; d.z = z; d.a += clamp(t, -2 * dt, 2 * dt); went = true; break; } } if (!went) { d.to = null; d.sp = 0; } }
      const up = wary || d.sp > .5 ? 1 : 0; d.up += clamp(up - d.up, -dt / 1.6, dt / .8); o.t += dt * (d.sp || 0) * .95; const k = d.up * d.up * (3 - 2 * d.up); o.neck.rotation.x = 2.05 - 1.55 * k + (k < .1 && !calm.matches ? Math.sin(s.t * 1.1 + o.t) * .05 : 0); o.head.rotation.x = .1 - .55 * k + (1 - k) * -.5; const st = Math.min(.55, d.sp * .13); o.legs.forEach((l, i) => { l.rotation.x = Math.sin(o.t + [0, 3.14, 3.14, 0][i]) * st; }); o.g.position.set(d.x, 0, d.z); o.g.rotation.y = d.a; }
  }
  // The door. Stand by it, turn away, and it is open when you look back. One that has been used stays shut, but it is not quiet behind it.
  let near = 0, knockAt = 0; function porch(back) { const st = w.door(); if (!st || !w.plan().map || !w.plan().set) return; const [x, z] = w.doorAt(), dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz); if (st === 'closed') { if (d < 14 && !near) near = s.t; else if (near && s.t > near + 4 && d < 160 && (back(dx, dz, -.1) || d > 60)) { near = 0; w.swing(); Sfx.creak(1.4); } else if (d >= 160) near = 0; } else if (st === 'shut' && d < 9 && s.t > knockAt) { knockAt = s.t + 420 + Math.random() * 400; [2500, 3300, 4100].forEach(t => setTimeout(() => { if (!document.hidden && ghost) Sfx.blip(68, .22, 'triangle', .09, 0); }, t)); } }
  // The chair keeps its distance until there is grass beneath it. Then it stays where it is, for good. Once there is grass under most of it, somebody is sitting there.
  let seatT = 0, sitter = null; const kept = () => (s.chairs ||= {})[town()];
  function giant() { const g = new T3.Group(), c = '#6c7078', P = (r, h, x, y, z, rx = 0, k = c, p = g) => { const m = new T3.Mesh(new T3.CapsuleGeometry(r, h, 6, 18), col(k)); m.position.set(x, y, z); m.rotation.x = rx; p.add(m); return m; }; for (const e of [-1, 1]) { P(20, 92, e * 32, 212, 24, Math.PI / 2, '#4c4a50'); P(16, 118, e * 34, 134, 84, 0, '#4c4a50'); P(15, 22, e * 34, 58, 96, Math.PI / 2, '#38353a'); P(14, 58, e * 66, 306, -42, .1).rotation.z = e * .28; P(12, 72, e * 86, 276, 8, Math.PI / 2 - .06); P(12, 8, e * 88, 274, 62, Math.PI / 2, '#8b7c70'); } P(44, 74, 0, 278, -46); P(38, 40, 0, 326, -46, 0).rotation.z = Math.PI / 2; P(15, 26, 0, 376, -44, 0, '#8b7c70'); const head = new T3.Group(); head.position.set(0, 424, -40); g.add(head); P(33, 14, 0, 0, 0, 0, '#8b7c70', head); const cap = new T3.Mesh(new T3.SphereGeometry(37, 24, 12, 0, 6.2832, 0, 1.5), col('#5d4a4a')); cap.position.y = 8; head.add(cap); const peak = new T3.Mesh(new T3.CylinderGeometry(26, 26, 3, 20), col('#5d4a4a')); peak.position.set(0, 10, 32); head.add(peak); g.head = head; still(g); return g; }
  function court(dt, back) { const p = w.plan(), chair = all.getObjectByName('chair'); if (!p?.map || !p.sat || !chair) return; const [x, z, r] = p.chair, dx = x - s.x, dz = z - s.z; if ((seatT -= dt) <= 0) { seatT = 2; let n = 0; for (let i = -80; i <= 80; i += 16) for (let j = -72; j <= 72; j += 16) if (w.grass(x + i * Math.cos(r) + j * Math.sin(r), z - i * Math.sin(r) + j * Math.cos(r))) n++; const k = kept(); if (n > 5 && !k) s.chairs[town()] = [x, z, r, 0]; else if (k && !k[3] && n > 55 && back(dx, dz)) k[3] = 1; }
    if (kept()?.[3]) { if (sitter?.parent !== chair) chair.add(sitter = giant()); const a = Math.atan2(-dx, -dz) - r, e = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.1, 1.1), o = sitter.head.rotation; o.y += clamp(e - o.y, -.12 * dt, .12 * dt); } }
  const own = {
    held: () => !!s.chairs?.[town()], seat: () => s.chairs?.[town()],
    sway: () => calm.matches ? 0 : wind,
    // Which towns are lit from space: a dark Earth, and one soft light for each of yours.
    chart(t3) { if (t3 && !tex) { T3 = t3; pix = new Uint8Array(2048 * 1024); tex = new T3.DataTexture(pix, 2048, 1024, T3.RedFormat); tex.minFilter = tex.magFilter = T3.LinearFilter; tex.wrapS = T3.RepeatWrapping; } if (!tex) return null; pix.fill(0); const put = (k, laid) => { const [la, lo] = k.split(',').map(Number), r = clamp(1 + Math.log10(Math.max(1, laid)) * .45, 1, 4), x0 = (lo / 360 + .5) * 2048 - .5, y0 = (la / 180 + .5) * 1024 - .5; for (let y = Math.floor(y0 - r); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r); x <= x0 + r + 1; x++) { if (y < 0 || y > 1023) continue; const v = 340 * Math.max(0, 1 - Math.hypot(x - x0, y - y0) / (r + .5)) ** 1.4, i = y * 2048 + (x + 2048) % 2048; if (v > pix[i]) pix[i] = Math.min(255, v); } }; for (const [k, q] of Object.entries(s.towns || {})) if (q.laid > 1) put(k, q.laid); if (s.town && s.laid > 1) put(s.town.join(), s.laid); tex.needsUpdate = true; seen = s.laid; return tex; },
    dress(t3, things, k) { T3 = t3; all = things; kit = k; for (const q of spots.values()) if (q) q.g = null; for (const d of herd) { d.o = deer(herd.indexOf(d)); all.add(d.o.g); } },
    moved() { spots.clear(); herd.length = 0; near = seatT = 0; last = s.t; chartT = 0; seen = -1; },
    frame(back, look) {
      const dt = clamp(s.t - last, 0, .1), m = w.plan()?.map; last = s.t; if (!all) return; wind = (wind + dt * .035) % 4096; if ((chartT -= dt) <= 0) { chartT = 30; if (seen !== s.laid) this.chart(); } const inside = w.inside(); for (const d of herd) d.o.g.visible = !inside; if (inside) return;
      if (m && (lookT -= dt) <= 0) { lookT = .25; find(m); for (const [k, q] of spots) { if (!q) continue; const x = q.x - s.x, z = q.z - s.z, d = Math.hypot(x, z); if (d > 1500) { drop(q); spots.delete(k); continue; } if (!q.g && kit && (d > 260 || back(x, z) || q.old)) { make(q); q.old = true; }
          if (q.g && !q.on && d < 60) { let n = 0; for (let i = 0; i < 24; i++) { const a = i * .2618; if (w.grass(q.x + Math.cos(a) * 9.5, q.z + Math.sin(a) * 9.5)) n++; } if (n > 17) { q.on = true; lit().push(k); [57, 64, 69].forEach((p, i) => setTimeout(() => { if (!document.hidden && ghost) Sfx.blip(110 * 2 ** ((p - 45) / 12), 1.6, 'sine', .035, 0); }, 1200 + i * 1500)); } }
          // Someone has been moving the chairs.
          if (q.g && q.chairs.length && d > 28 && d < 240 && s.t > q.turnAt && back(x, z)) { if (q.turnAt) for (const c of q.on ? q.chairs : [q.chairs[s.t % q.chairs.length | 0]]) { const lx = z * Math.sin(q.a) - x * Math.cos(q.a), lz = -x * Math.sin(q.a) - z * Math.cos(q.a); c.rotation.y = Math.atan2(lx - c.position.x, lz - c.position.z); } q.turnAt = s.t + 100 + Math.random() * 160; } } }
      for (const q of spots.values()) if (q?.g) { if (q.on && q.v < 1) q.v = Math.min(1, q.v + dt / 8); show(q); }
      graze(dt, back, look); porch(back); court(dt, back);
    },
    peek: () => ({ spots, herd, chart: () => pix, frame: (back = () => true, look) => own.frame(back, look) }),
  };
  return own;
}

// One of these per game. `w` is what js/walk.js lends it.
let ghost = null; const chime = Sfx.tune;
function haunt(w) {
  const { s } = w, out = new Map(), left = new Set(), shine = new Map(), away = 45; let came = s.t, lookT = 0, hushT = 0, lure = null, lureAt = 0, gnomeAt = 0, chairAt = 0, stepAt = s.t + 60, stood = 0, went = 0, gazeAt = s.t + 200 + Math.random() * 200, gazeT = 0, gazeTo = null, veil = 1, hold = .6, moving2 = false, gusts = Math.random() * 99;
  const own = scenes(w);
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
    const [ax, az] = p.base || []; if (ax == null) return; if (own.held()) { p.sat = true; p.chair = own.seat().slice(0, 3); return settle(p, chair); } if (!know(m, ax, az, 900)) return; let best = null, bs = -1e9; for (let k = 0; k < 48; k++) for (const d of [860, 980, 1100]) { const a = k * .1309, x = ax + Math.sin(a) * d, z = az + Math.cos(a) * d; if (!back(x - s.x, z - s.z)) continue; let n = 0; for (let t = 10; t < 620; t += 10) if (m.cell(Math.floor(ax + Math.sin(a) * t), Math.floor(az + Math.cos(a) * t)) !== 1) n++; else if (t < 200) n -= 2; const c = Math.cos(a), i = Math.sin(a); for (const u of [-90, 90]) for (const v of [-80, 80]) if (m.cell(Math.floor(x + u * c - v * i), Math.floor(z - u * i - v * c)) === 1) n -= 6; { const h = [[-90, -80], [90, -80], [-90, 80], [90, 80]].map(([u, v]) => m.height(x + u, z + v)), h0 = m.height(ax, az), lo = Math.min(...h), hi = Math.max(...h); n -= (hi - lo) / 3 + Math.max(0, hi - h0 - 30) / 6 + Math.max(0, h0 - lo - 60) / 6; } if (n > bs) { bs = n; best = [x, z]; } }
    if (!best) return; p.sat = true; p.chair = [...best, Math.atan2(ax - best[0], az - best[1])]; settle(p, chair);
  }
  const settle = (p, c) => { c.position.set(p.chair[0], 0, p.chair[1]); c.rotation.y = p.chair[2]; };
  const H = {
    clock() { const T = w.T(); return T ? night(T.la, T.lo) + Math.min(1, (s.t - came) / 5400) * 18e5 : null; }, // it gets a little later the longer you stay, and the moon keeps it blue, never black
    level: (b, v) => out.has(b.uid) ? 0 : lure?.uid === b.uid ? Math.max(v, .6) : v,
    glow: b => shine.get(b.uid) ?? 1, busy: () => moving2, dark: () => veil > .98,
    chart: own.chart, dress: own.dress, sway: own.sway,
    moved() { own.moved(); out.clear(); left.clear(); shine.clear(); lure = null; came = s.t; veil = 1; hold = .6; soon(); const p = w.plan(), b = p.map && s.base?.[key(w.T())]; if (b) p.base = b; },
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
      const p = w.plan(), chair = things.getObjectByName('chair'), l0 = Math.hypot(fw[0], fw[2]) || 1, back = (x, z, c = .1) => (x * fw[0] + z * fw[2]) / l0 / (Math.hypot(x, z) || 1) < c; own.frame(back, gazeT > 0 ? gazeTo : null); if (w.inside()) return;
      if (chair) { chair.visible = !p.map || !!p.sat; if (p.map && p.set && !p.sat && (this.n = (this.n || 0) + 1) % 40 === 0) sit(p, p.map, chair, back); }
      if (s.t > gnomeAt) { const g = gnomes[Math.random() * gnomes.length | 0]?.q.position, a = Math.atan2(fw[0], fw[2]) + 3.14 + (Math.random() - .5) * 1.4, d = 26 + Math.random() * 26, x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d; if (g && Math.hypot(g.x - s.x, g.z - s.z) > 60 && back(g.x - s.x, g.z - s.z, .2) && w.free(x, z)) { g.x = x; g.z = z; gnomeAt = s.t + 180 + Math.random() * 300; } }
      if (chair?.visible && s.t > chairAt && !own.held()) { const x = p.chair[0] - s.x, z = p.chair[1] - s.z, d = Math.hypot(x, z); if (back(x, z)) { const to = d > 1500 ? 1100 : Math.max(420, d * .94); if (d > 420) p.chair = [s.x + x / d * to, s.z + z / d * to, 0]; p.chair[2] = Math.atan2(s.x - p.chair[0], s.z - p.chair[1]); settle(p, chair); chairAt = s.t + 200 + Math.random() * 200; } }
    },
    // Now and then they all stop, and look the same way.
    gaze: () => gazeT > 0 ? gazeTo : null,
    stop() { calmAir(); pane.remove(); if (ghost === H) { ghost = null; Sfx.tune = chime; document.body.classList.remove('still'); } },
    peek: () => ({ door: w.door, own: own.peek(), out, lure, left, veil, soon() { lureAt = gnomeAt = chairAt = gazeAt = 0; } }),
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
function towns(v) { const s = v?.s, o = {}; if (!s) return o; for (const [k, q] of Object.entries(s.towns || {})) o[k] = { ...q }; if (s.town) o[s.town.join()] = { name: '', g: v.grid || {}, low: s.low, n: s.n, pv: s.pv, laid: s.laid, map: s.map, found: s.found, got: s.got, lit: s.lit, awake: s.awake, trod: s.trod, st: s.st, by: s.by, homes: s.homes, owe: s.due || 0, at: [Math.floor(s.x) + .5, Math.floor(s.z) + .5] }; return o; }
// Two lawns in the same town become one, and no laid square is ever left out. A lawn is measured in feet from its map's own spot, so when the spots differ `b` is moved by exactly that much. One from before its map had loaded keeps its numbers, as it would have when the map came.
function both(a, b) {
  if (!a) return b; if (!b) return a; const owe = (a.owe || 0) + (b.owe || 0); if (!b.g && !b.low) return { ...a, owe }; if (!a.g) return { ...b, owe: owe + (a.laid || 0) }; // a town finished before its grass was written down: that much grows back
  const u0 = a.map && b.map ? b.map.dx - a.map.dx : 0, v0 = a.map && b.map ? b.map.dz - a.map.dz : 0; let more = 0;
  const join = (p, q) => { const A = Turf.plain(p), B = Turf.plain(q), hot = {}, val = (s, i) => { const v = s.charCodeAt(i >> 1) - 48; return i & 1 ? v % 6 : v / 6 | 0; };
    for (const k in B) { if (!u0 && !v0 && A[k] === B[k]) continue; const X = (Math.floor(k / 8192) - 4096) * 32 + u0, Z = (k % 8192 - 4096) * 32 + v0; for (let i = 0; i < 1024; i++) { const v = val(B[k], i); if (!v) continue; const x = X + (i >> 5), z = Z + (i & 31), n = (Math.floor(x / 32) + 4096) * 8192 + Math.floor(z / 32) + 4096, c = hot[n] ||= A[n] ? Uint8Array.from({ length: 1024 }, (_, e) => val(A[n], e)) : new Uint8Array(1024), e = (x & 31) * 32 + (z & 31), laid = q => q === 1 || q === 2 || q === 4; if (laid(c[e]) || (c[e] && !laid(v))) continue; if (laid(v)) more++; c[e] = v; } }
    for (const n in hot) { let q = ''; for (let e = 0; e < 1024; e += 2) q += String.fromCharCode(48 + hot[n][e] * 6 + hot[n][e + 1]); A[n] = q; }
    // Written the short way when there is much of it, exactly as js/walk.js does, so that a joined lawn takes no more room than either would.
    const g = {}, all = [], full = '7'.repeat(512), some = Object.keys(A).map(Number).sort((x, y) => x - y), short = some.filter(k => A[k] !== full).length > Turf.many; let was = 0, t = '';
    for (const k of some) { if (A[k] === full) all.push(k); else if (short && !/[^0167]/.test(A[k])) { const d = k - was; was = k; t += (d < 8192 ? '' : String.fromCharCode(0x5000 + (d >> 13))) + String.fromCharCode(0x2800 + (d & 8191)) + Turf.tight(Uint8Array.from({ length: 1024 }, (_, e) => val(A[k], e))); } else g[k] = A[k].replace(/(.)\1{4,}/g, (m, c) => `${c}{${m.length}}`); } if (t) g.z = t; if (all.length) { const o = []; for (let i = 0, n; i < all.length; i += n) { n = 1; while (all[i + n] === all[i] + n) n++; o.push(n > 1 ? all[i] + '+' + n : all[i]); } g.all = o.join(); } return g; };
  const g = join(a.g, b.g), low = a.low || b.low ? join(a.low, b.low) : undefined, awake = { ...a.awake }; for (const k in b.awake) awake[k] = Math.max(awake[k] || 0, b.awake[k]);
  return { ...a, g, ...(low ? { low } : {}), awake, owe, map: a.map || b.map, st: [...new Set([...(a.st || []), ...(u0 || v0 ? [] : b.st || [])])], lit: [...new Set([...(a.lit || []), ...(b.lit || [])])], laid: (a.laid || 0) + more, at: b.at ? [b.at[0] + u0, b.at[1] + v0] : a.at }; }
// 0.0.37 left out the grass of a town whose two maps differed, or where one had none yet, and anything laid under water. The game as it was before is still in slop.still.first, so that comes back, on top of everything laid since.
const HERE = ['town', 'laid', 'n', 'pv', 'map', 'low', 'lit', 'awake', 'homes', 'due', 'seen', 'gift', 'x', 'z', 'got', 'found', 'trod', 'st', 'by', 'rr'];
function mend(sv) { try {
  const v = JSON.parse(localStorage.getItem('slop.still.first')); if (!v?.s || !sv.s.town) return null; const now = towns(sv), was = towns(v), s = { ...sv.s, from: 2, towns: now }; let hit = false;
  for (const k in was) { const a = now[k], b = was[k], q = both(a, b); if (a && q.laid === a.laid) continue; now[k] = { ...q, owe: a?.owe || 0, at: a?.at || b.at, found: a?.found || b.found || [], got: a?.got || b.got || [], homes: a?.homes || [] }; hit = true; }
  if (!hit) return null; for (const q of HERE) delete s[q]; return { at: sv.s.town, sv: { s } }; } catch { return null; } }
// Who laid what is counted afresh in each game, so people who come along start here without the number they had.
const anew = h => { h = h.slice(0, 6); if (h[4]?.who != null) { h[4] = { ...h[4] }; delete h[4].who; } return h; };
function bring(old) {
  let v; try { v = JSON.parse(localStorage.getItem('slop.walk')); } catch {} const m = v?.s, k = m?.town?.join(); if (!k) return null;
  const mine = towns(old), theirs = towns(v), o = old?.s || {}, s = { ...o, from: 2, crew: 1, t: o.t || 0, lv: {} }; for (const q of KEEP) if (m[q] !== undefined && s[q] === undefined) s[q] = m[q]; s.total = o.from ? Math.max(m.total || 0, o.total || 0) : (m.total || 0) + (o.total || 0); s.done = [...(m.done || []), ...(o.done || []).filter(q => !m.done?.some(d => d[0] === q[0] && d[1] === q[1]))]; for (const q of new Set([...Object.keys(m.lv || {}), ...Object.keys(o.lv || {})])) { const a = m.lv?.[q] || 0, b = o.lv?.[q] || 0, n = HIRES.includes(q) ? a + b : Math.max(a, b); if (n) s.lv[q] = n; } s.coins = Math.max(m.coins || 0, o.coins || 0); s.more = { ...o.more, ...m.more }; s.towns = {};
  for (const q of HERE) delete s[q];
  for (const q of new Set([...Object.keys(theirs), ...Object.keys(mine)])) { const a = theirs[q], r = both(a && { ...a, found: [], got: [] }, mine[q]); s.towns[q] = { ...r, found: mine[q]?.found || [], got: mine[q]?.got || [], by: mine[q]?.by, homes: [...(a?.homes || []).map(anew), ...(mine[q]?.homes || [])], owe: (o.from ? 0 : a?.owe || 0) + (mine[q]?.owe || 0) }; if (!s.towns[q].name) s.towns[q].name = s.more[q]?.[0] || ''; }
  s.streets = Object.values(s.towns).reduce((n, q) => n + (q.st?.length || 0), 0); s.saw = marks(theirs);
  // You stay where you are, unless nobody works there and someone does in the town you came from.
  const crew = q => s.towns[q]?.homes?.length; return { at: o.town && (crew(o.town.join()) || !crew(k)) ? o.town : m.town, sv: { s } }; }
// After that first time, whatever has been laid in Turf the Planet since comes over by itself each time this game opens: grass, finished streets and lights, never coins or people, which would count twice. It is only ever added. Every square laid here stays as it is, on this game's own map, and Turf the Planet's save is only read.
// `saw` is what each town over there looked like last time, so an unchanged one isn't gone through again.
const mark = q => [q.laid || 0, q.st?.length || 0, Object.values(q.awake || {}).reduce((n, v) => n + v, 0)].join(), marks = o => Object.fromEntries(Object.entries(o).map(([k, q]) => [k, mark(q)]));
function follow(sv) { try {
  const v = JSON.parse(localStorage.getItem('slop.walk')); if (!v?.s?.town) return null; const theirs = towns(v), saw = marks(theirs), old = sv.s, fresh = Object.keys(theirs).filter(k => old.saw?.[k] !== saw[k]); if (!fresh.length) return null;
  const here = old.town.join(), mine = towns(sv), s = { ...old, saw, towns: { ...old.towns } }; let grid = sv.grid, n = 0;
  for (const k of fresh) { const a = mine[k], b = { ...theirs[k], owe: 0, homes: [], found: [], got: [], by: undefined, trod: undefined }; if (!a) { s.towns[k] = { ...b, name: b.name || v.s.more?.[k]?.[0] || '' }; n += b.laid || 0; continue; }
    if (!a.g) { delete saw[k]; continue; } const q = both(a, b); n += q.laid - (a.laid || 0);
    if (k === here) { grid = q.g; for (const f of ['low', 'laid', 'awake', 'st', 'lit', 'map']) if (q[f] !== undefined) s[f] = q[f]; } else s.towns[k] = { ...a, g: q.g, ...(q.low ? { low: q.low } : {}), laid: q.laid, awake: q.awake, st: q.st, lit: q.lit, map: q.map }; }
  s.total = (old.total || 0) + n; s.more = { ...v.s.more, ...old.more }; s.streets = (s.st?.length || 0) + Object.values(s.towns).reduce((m, q) => m + (q.st?.length || 0), 0); return { sv: { ...sv, s, grid }, n }; } catch { return null; } }
const LATER = 'There is not enough room in this browser to bring over what you have laid in Turf the Planet since last time. Nothing is lost, and it will come once there is room.';
// Said more quietly here: what you earned, and no cheering.
const plain = t => /home\.|flowers|porch|woke|buildings lit|light is on|light on the block/i.test(t) ? t.match(/\+\S+$/)?.[0] || '' : /^That's |, as it really is$|is green again$/.test(t) ? '' : t;
GAMES.still = { title: 'Still Nobody Home', accent: '#8a9a78', ring: true, under: 'walk', poster() {},
  make(sv, api) {
    const news = sv?.s?.from === 2 && sv.s.town && !sv.at ? follow(sv) : null, fits = news && (!news.n || room(JSON.stringify(news.sv))); if (fits) sv = news.sv;
    let first = sv?.at ? { at: sv.at, sv: { s: sv.s } } : sv?.s?.from === 1 ? mend(sv) : sv?.s?.town || sv?.s?.from ? null : bring(sv); const fresh = first && !sv?.at && !sv?.s, bare = fresh && !room(JSON.stringify(first.sv)) && first.at; if (bare) first = null; const say = (t, hold) => { t = plain(t); if (t) api.toast(t, hold); }, g = GAMES.walk.make(first?.sv || sv || null, { ...api, toast: say }, true), H = ghost, { more, dispose } = g; if (first) g.start(...first.at); else if (bare) { g.start(...bare); api.toast(BARE, 14000); } else if (g.s.from === 1) g.s.from = 2;
    const main = !g.s.crew && !!localStorage.getItem('slop.walk'); const over = () => { const v = g.save(), f = bring(v); return f && { now: JSON.stringify({ ...f.sv, at: f.at }), first: JSON.stringify(v) }; }, no = () => { tool[0] = 'Bring your lawn over: not enough room in this browser'; api.toast(FULL, 9000); };
    const tool = ['Bring your lawn over', () => { const f = over(); if (!f) return api.toast('There is nothing to bring yet.'); if (!room(f.now, f.first)) return no(); tool[0] = 'Bring your lawn over'; api.ask('Bring your lawn over?', 'Every town, all the grass and everyone who works for you in Turf the Planet come into this game. What you have here stays, and Turf the Planet does not change.', 'Not now', 'Bring it', () => {
      const f = over(); if (!f || !room(f.now, f.first) || !swap(f.now, f.first)) return no(); g.nosave = true; SLOP.open('still'); }); }, () => main && !g.s.crew && !!g.s.town && !g.peek().inside]; g.tools.push(tool);
    document.body.classList.add('still'); g.haunt = H; g.say = say; if (g.s.town && !g.s.homes?.length && Object.values(g.s.towns || {}).some(q => q.homes?.length)) api.toast('The people who work for you are all in other towns. People, at the top, takes you to them.', 9000); g.tools[6][2] = () => false;
    if (news?.n) api.toast(fits ? `${news.n.toLocaleString('en-US')} sq ft you laid in Turf the Planet has come over` : LATER, 9000);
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
body.still.ring{--dusk:12,11,18}.still :is(#rstats,#stage .ver){display:none!important}</style>`);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
window.Still = { haunt, night, row, both, follow };
}
