// FROZEN COPY of version 0.0.5, kept on purpose because Marty loves how empty it feels. Leave it alone.
// Turf the Planet: one small person, one square foot at a time, on an Earth at its real size.
// Units are feet. The person is always at the middle of the 3D world, and everything else moves around them.
{
const RAD = Math.PI / 180, R = 20902231, LAND = 1604e12; // Earth's radius and its land area in feet
const dirOf = (la, lo) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.sin(la * RAD), -Math.cos(la * RAD) * Math.sin(lo * RAD)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const h2 = (x, y, s = 0) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const land = c => { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(c); } catch { return c; } }, where = t => t.place ??= [t.name, t.region, t.cc && land(t.cc)].filter((v, i, a) => v && a.indexOf(v) === i).join(', ');
let towns = null; const allTowns = () => { if (towns) return towns; const rg = REGIONS.split(';'); return towns = TOWNS.split(';').map(t => { const [name, la, lo, pop, cc, r] = t.split('|'); return { name, cc, region: rg[parseInt(r, 36)], la: la / 100, lo: lo / 100, pop: pop * 100, v: dirOf(la / 100, lo / 100) }; }); };
const CURIOS = ['sock', 'duck', 'boot', 'key', 'remote', 'mug', 'bell', 'tooth', 'ball', 'bone', 'fish', 'helmet', 'skull', 'lamp', 'stick'];
const BARE = 0, GRASS = 1, STRAW = 2, ROCK = 3, HOUSE = 4, C = 32, WM = 1024; // WM: size of the turf map the ground shader reads
Object.assign(SPR, { sodroll: ['.nnnnn.', 'nNnnnNn', 'bnnnnnb', '.bbbbb.'] });
Music.SONGS.empty = { bpm: 72, root: 50, ch: [0, 7, 9, 5], sc: [0, 2, 4, 7, 9], lead: 'sine', seed: 71, amb: true };

// A town is a few small houses, some rocks, and a few things nobody explains.
function townPlan(T, done) {
  const seed = Math.round(T.la * 100) * 7 + Math.round(T.lo * 100) * 13, r = rng(seed), n = clamp(3 + (done / 2 | 0), 3, 9), houses = [], a0 = r() * 6.283;
  for (let k = 0; k < n; k++) for (let t = 0; t < 60; t++) { const a = a0 + k * 2.4 + r() * .6, d = 15 + k * 5.5 + r() * 6 + t * .8, w = 9 + (r() * 3 | 0), l = 8 + (r() * 3 | 0), x = Math.round(Math.cos(a) * d - w / 2), z = Math.round(Math.sin(a) * d - l / 2); if (houses.some(h => x < h.x + h.w + 6 && h.x < x + w + 6 && z < h.z + h.l + 6 && h.z < z + l + 6)) continue; houses.push({ x, z, w, l, k, h: 6 + r() * 2, c: ['#c9826b', '#8fa3b8', '#d8b26a', '#9db07c', '#b596b0'][r() * 5 | 0] }); break; }
  const far = (d, w = 10) => { const a = r() * 6.283; return [Math.cos(a) * (d + r() * w), Math.sin(a) * (d + r() * w)]; };
  const curios = []; for (let i = -6; i < 7; i++) for (let j = -6; j < 7; j++) { const e = h2(i, j, seed + 9); if (e < .6 && (i || j)) curios.push({ k: (i + 6) * 13 + j + 6, n: CURIOS[e * 9973 % CURIOS.length | 0], x: i * 34 + h2(i, j, seed + 10) * 26 - 13, z: j * 34 + h2(i, j, seed + 11) * 26 - 13 }); }
  const ring = far(150, 40); return { seed, houses, ring, curios, track: { a: r() * 3.14, d: 42 + r() * 14 }, finds: [['gnome', ...far(17, 5)], ['gnome', ...far(44)], ['mail', ...far(29)], ['door', ...far(62, 20)], ['gnome', ...far(95, 30)], ['shears', ...far(120, 30)]], chair: [...far(620, 200), r() * 6.28] };
}

GAMES.empty = { title: 'Nobody Home', blurb: 'Turf the Planet, version 0.0.5, left exactly as it was.', accent: '#7bcf4a',
  poster(x, w, h, t) {
    x.fillStyle = '#151030'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff3d0'; for (let i = 0; i < 110; i++) x.fillRect((i * 7919 % 997) / 997 * w, (i * 104729 % 991) / 991 * h, 2, 2);
    const cx = w > 640 ? w * .7 : w / 2, top = w > 640 ? h * .5 : h * .4, r = Math.max(w, h) * .9; x.fillStyle = '#7fb8e030'; x.beginPath(); x.arc(cx, top + r, r + 16, 0, 7); x.fill(); x.fillStyle = '#9b6a42'; x.beginPath(); x.arc(cx, top + r, r, 0, 7); x.fill();
    x.fillStyle = '#83532f'; for (let i = 0; i < 160; i++) { const a = (h2(i, 1) - .5) * 1.5, d = 8 + h2(i, 2) * h * .6; x.fillRect(cx + Math.sin(a) * (r - d), top + r - Math.cos(a) * (r - d), 7, 4); }
    for (let i = -2; i < 3; i++) put(x, i & 1 ? 'tuft1' : 'tuft2', cx + i * 24, top - 1 + i * i, 3.4); put(x, 'kid', cx, top - 32 - Math.abs(Math.sin(t * 3)) * 3, 4); put(x, 'sodroll', cx, top - 60 - Math.abs(Math.sin(t * 3)) * 3, 4);
  },
  make(sv, api) {
    const s = Object.assign({ coins: 0, lv: {}, town: null, laid: 0, total: 0, done: [], sod: 4, x: .5, z: .5, found: [], t: 0, won: false }, sv?.s);
    let chunks = new Map(), T = null, plan = null, laidList = [], now = 0, handT = 0, sodT = 0, face = 0, target = null, walkT = 0, moving = false, hover = null, fly = null, dread = 0, gl = null, dirty = true, maskDirty = true, stepT = 0, gloom = 1, wither = [], chainN = 0, view = [800, 600], out = false, pins = [], bestLight = 0, twinkle = 0;
    const cam = { yaw: .6, pitch: .5, dist: 17, la: 25, lo: -95, vy: 0, vx: 0 }; let want = null;
    const key = (i, j) => (Math.floor(i / C) + 4096) * 8192 + Math.floor(j / C) + 4096, idx = (i, j) => (i & 31) * 32 + (j & 31);
    const mask = new Uint8Array(WM * WM * 4);
    const hush = (t, m, v) => { if (s.t < (s.hush || 0)) return; s.hush = s.t + 1500; dread = t; Sfx.motor(m, v); }; // The light only ever fades, slowly, and not again for a long while. Never a flicker.
    const paint = (i, j, v) => { if (Math.abs(i) < WM / 2 && Math.abs(j) < WM / 2) { mask[((j + WM / 2) * WM + i + WM / 2) * 4] = v === GRASS ? 255 : v === STRAW ? 128 : 0; maskDirty = true; } };
    const rock = (i, j) => i * i + j * j > 30 && h2(i, j, plan.seed) < .018, hits = new Map();
    const get = (i, j) => { const c = chunks.get(key(i, j)), v = c ? c[idx(i, j)] : 0; if (v) return v === 5 ? BARE : v; if (plan) { for (const h of plan.houses) if (i >= h.x && i < h.x + h.w && j >= h.z && j < h.z + h.l) return HOUSE; if (rock(i, j)) return ROCK; } return BARE; };
    const set = (i, j, v) => { const k = key(i, j); let c = chunks.get(k); if (!c) chunks.set(k, c = new Uint8Array(1024)); c[idx(i, j)] = v; paint(i, j, v); dirty = true; };
    // Two long strips where nothing takes. They keep going.
    const track = (i, j) => { const t = plan.track, u = (i + .5) * Math.cos(t.a) + (j + .5) * Math.sin(t.a), v = (j + .5) * Math.cos(t.a) - (i + .5) * Math.sin(t.a), a = Math.abs(u - t.d), b = Math.abs(u - t.d - 26); return Math.min(a, b) < 2.6 && ((v % 4) + 4) % 4 < 2.7; };
    const nb = (i, j) => (get(i + 1, j) === GRASS) + (get(i - 1, j) === GRASS) + (get(i, j + 1) === GRASS) + (get(i, j - 1) === GRASS);
    const open = (i, j) => { const v = get(i, j); return (v === BARE || v === ROCK) && nb(i, j) > 0; };
    const reach = () => 3 + .7 * lvl(g, 'arms'), speed = () => 5.5 * (1 + .15 * lvl(g, 'boots')), hand = () => .62 * .87 ** lvl(g, 'hands'), carry = () => 4 + 2 * lvl(g, 'stack'), grow = () => 1.15 * .86 ** lvl(g, 'grow'), roll = () => 1 + lvl(g, 'roll');
    const yard = h => { let n = 0, all = 0; for (let i = h.x - 2; i < h.x + h.w + 2; i++) for (let j = h.z - 2; j < h.z + h.l + 2; j++) if (!(i >= h.x && i < h.x + h.w && j >= h.z && j < h.z + h.l)) { all++; if (get(i, j) === GRASS) n++; } return n / all; };
    const lit = () => plan ? plan.houses.filter(h => h.on).length : 0;
    function arrive(t, fresh) {
      T = t; plan = townPlan(t, s.done.length); s.town = [t.la, t.lo]; chunks = new Map(); mask.fill(0); hits.clear(); rise.length = 0;
      if (fresh) { s.x = .5; s.z = .5; s.laid = 0; s.found = []; s.got = []; s.lit = []; s.sod = carry(); set(0, 0, GRASS); s.laid = 1; s.total++; }
      for (const h of plan.houses) h.on = s.lit?.includes(h.k) || false; cam.la = t.la; cam.lo = t.lo; gl?.build(); dirty = true;
    }
    const rise = [];
    function lay(i, j, free) {
      const v = get(i, j); if (v === ROCK) { const k = i + ',' + j, n = (hits.get(k) || 0) + 1; hits.set(k, n); Sfx.blip(190 - n * 25, .08, 'square', .06, 0); if (n < 3) return false; set(i, j, 5); gl?.build(); s.coins += 4; return false; }
      if (v !== BARE) return false; if (!free) s.sod--; set(i, j, GRASS); rise.push([i, j, now]); s.laid++; s.total++; const m = nb(i, j), pay = (1 + (m - 1) * .5) * (1 + .12 * s.done.length); s.coins += pay;
      Sfx.blip(150 + m * 22 + Math.random() * 16, .09, 'triangle', .11, 0); if (track(i, j)) wither.push([i, j, 1.6 + Math.random()]);
      for (const h of plan.houses) if (!h.on && i >= h.x - 2 && i < h.x + h.w + 2 && j >= h.z - 2 && j < h.z + h.l + 2) { const y = yard(h); h.y = y; if (y >= .5) { h.on = true; (s.lit ||= []).push(h.k); const b = 40 * 1.5 ** s.done.length * (1 + h.k * .3); s.coins += b; Sfx.tune([392, 523, 659]); api.toast(`Somebody's home. +${fmt(b)}`); gl?.lights(); if (lit() === plan.houses.length) finish(); } }
      return true;
    }
    function finish() { s.done.push([T.la, T.lo, T.name]); const b = 150 * 1.6 ** (s.done.length - 1); s.coins += b; Sfx.tune([523, 659, 784, 1047]); api.toast(`${T.name} is done. +${fmt(b)}`); s.free = true; }
    function nearTowns(la, lo, n, here) { const v = dirOf(la, lo), d = new Set(here ? [] : s.done.map(q => q[0] + ',' + q[1])); return allTowns().filter(t => !d.has(t.la + ',' + t.lo)).map(t => [dot(t.v, v), t]).sort((a, b) => b[0] - a[0]).slice(0, n).map(q => q[1]); }
    const alt = () => out ? 1 : clamp((Math.log(cam.dist) - Math.log(3e4)) / (Math.log(3e6) - Math.log(3e4)), 0, 1);
    const g = { s, ptr: { x: 0, y: 0, down: false },
      shop: [
        { id: 'hands', name: 'Quicker hands', desc: () => `Lay a square every ${hand().toFixed(2)} seconds.`, base: 20, mul: 2.3, cur: 'coins', max: 12 },
        { id: 'stack', name: 'Bigger stack', desc: () => `Carry ${carry()} pieces of sod.`, base: 25, mul: 2.1, cur: 'coins', max: 12 },
        { id: 'grow', name: 'Good soil', desc: () => `Standing on grass gives a new piece every ${grow().toFixed(2)} seconds.`, base: 30, mul: 2.4, cur: 'coins', max: 12 },
        { id: 'arms', name: 'Longer arms', desc: () => `Reach ${reach().toFixed(1)} feet.`, base: 40, mul: 2.5, cur: 'coins', max: 8 },
        { id: 'boots', name: 'Better boots', desc: () => 'Walk 15% faster.', base: 35, mul: 2.4, cur: 'coins', max: 10 },
        { id: 'roll', name: 'Wider roll', desc: () => roll() > 1 ? `Each piece covers ${roll()} squares.` : 'Each piece covers one more square.', base: 700, mul: 9, cur: 'coins', max: 5 },
      ],
      tools: [['Look from space', () => { if (!s.town) return; want = cam.dist > 5e4 ? 17 : 4.2e7; }]],
      gloom: () => gloom, finds: () => plan.finds.filter(f => f[0] === 'gnome'), dark: () => dread > 0, heat: () => clamp(s.done.length / 10, .1, 1),
      place: () => s.town ? where(T) : '',
      hud: () => s.town ? [`${fmt(s.coins)} coins`, `${s.total.toLocaleString('en-US')} sq ft of grass`, `${(LAND - s.total).toLocaleString('en-US')} to go`, `${lit()} of ${plan.houses.length} homes lit`] : [`${LAND.toLocaleString('en-US')} sq ft of dirt`],
      hint: () => !s.town ? 'Pick your starting town. Drag to spin the Earth, scroll to zoom, click to land.' : s.free ? 'Look from space and click a white dot to walk somewhere new.' : s.laid < 6 ? 'Hold the mouse on dirt next to grass. You walk over and lay sod.' : s.laid < 16 ? 'WASD walks. Right-drag looks around. Scroll all the way out if you dare.' : s.sod < 1 && s.laid < 60 ? 'Out of sod. Stand on your grass to cut more.' : !s.lit?.length && s.laid < 110 ? 'Put grass around a house and see who is home.' : '',
      stats: () => ({ minutes: +(s.t / 60).toFixed(1), town: T?.name, laid: s.laid, total: s.total, homes: lit(), of: plan?.houses.length, done: s.done.length, found: s.found.length, picked: s.got?.length || 0, won: s.won, lv: s.lv }),
      drag(dx, dy) { if (cam.dist > 3e5 || !s.town) { const k = clamp((cam.dist - 1e5) / 4e7, .02, 1) * .28; cam.lo -= dx * k / Math.max(.3, Math.cos(cam.la * RAD)); cam.la = clamp(cam.la + dy * k, -80, 80); } else { cam.yaw -= dx * .006; cam.pitch = clamp(cam.pitch + dy * .005, .1, 1.45); } },
      wheel(x, y, d) {
        if (fly) return; const c = want ?? cam.dist, f = c > 200 ? c > 3e6 ? 1.3 : 1.7 : 1.18; want = clamp(c * (d > 0 ? f : 1 / f), 6, 4.2e7); const choosing = !s.town || s.free;
        if (d < 0 && cam.dist > 3e5 && choosing) { const v = under(x, y); if (v) { const la = Math.asin(v[1]) / RAD, lo = Math.atan2(-v[2], v[0]) / RAD, dl = ((lo - cam.lo) % 360 + 540) % 360 - 180; cam.la += (la - cam.la) * .25; cam.lo += dl * .25; } if (want < 9e5) { want = null; land0(nearTowns(cam.la, cam.lo, 1, true)[0]); } } // keep scrolling and you land
      },
      down(x, y) { drag0 = { x, y, m: 0 }; },
      step(dt) {
        now += dt; s.t += dt; dread = Math.max(0, dread - dt); gloom += clamp((dread > 1 && !matchMedia('(prefers-reduced-motion:reduce)').matches ? .62 : 1) - gloom, -.12 * dt, .12 * dt); const space = !s.town || cam.dist > 3e5, P = g.ptr;
        if (want != null) { cam.dist *= Math.exp(Math.log(want / cam.dist) * (1 - Math.exp(-dt * 3))); if (Math.abs(cam.dist / want - 1) < .003) { cam.dist = want; want = null; } }
        if (!s.town && !fly && cam.dist > 3.6e7 && !P.down && !drag0?.m) cam.lo -= dt * 2;
        if (s.town && !space && !fly) { const k = 1 - Math.exp(-dt * 4); cam.la += (T.la - cam.la) * k; cam.lo += (T.lo - cam.lo) * k; }
        if (fly) { const u = Math.min(1, (fly.t += dt) / 2.2), e = u * u * (3 - 2 * u); cam.la = fly.a[0] + (fly.b.la - fly.a[0]) * e; cam.lo = fly.a[1] + fly.dl * e; if (u >= 1) { arrive(fly.b, true); s.free = false; fly = null; cam.dist = Math.min(cam.dist, 4e6); want = 17; } return; }
        if (space) { if (P.down && drag0) { const dx = P.x - drag0.x, dy = P.y - drag0.y; drag0.m += Math.abs(dx) + Math.abs(dy); drag0.x = P.x; drag0.y = P.y; if (drag0.m > 6) g.drag(dx, dy); } else if (drag0) { if (drag0.m <= 6) pick(P.x, P.y); drag0 = null; } return; }
        // Walking: keys first, otherwise toward whatever you are holding the mouse on.
        const H = g.held || new Set(), on = (a, b) => H.has(a) || H.has(b) ? 1 : 0; let kx = on('d', 'arrowright') - on('a', 'arrowleft'), kz = on('s', 'arrowdown') - on('w', 'arrowup'), mx = 0, mz = 0, togo = 1; if (H.has('q')) cam.yaw += dt * 2; if (H.has('e')) cam.yaw -= dt * 2;
        if (kx || kz) { const c = Math.cos(cam.yaw), n = Math.sin(cam.yaw), l = Math.hypot(kx, kz); mx = (kx * c + kz * n) / l; mz = (-kx * n + kz * c) / l; }
        hover = null; const p = g.aim || ground(P.x, P.y); if (p) { let b = null, bd = 9; const ci = Math.floor(p[0]), cj = Math.floor(p[1]); for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) { const d = Math.hypot(i + .5 - p[0], j + .5 - p[1]); if (d < bd && open(i, j)) { bd = d; b = [i, j]; } } hover = b; }
        handT -= dt; const hold = P.down || H.has(' ');
        if (hold && p) { const q = hover ? [hover[0] + .5, hover[1] + .5] : p, dx = q[0] - s.x, dz = q[1] - s.z, d = Math.hypot(dx, dz);
          if (hover && d <= reach()) { face = Math.atan2(dx, dz); if (s.sod >= 1 && handT <= 0) { handT = hand(); const [i, j] = hover, r = Math.abs(dx) > Math.abs(dz); if (lay(i, j)) for (let k = 1; k < roll(); k++) { const o = (k & 1 ? 1 : -1) * Math.ceil(k / 2), a = r ? i : i + o, b = r ? j + o : j; if (get(a, b) === BARE) lay(a, b, true); } }
            else if (s.sod < 1 && !mx && !mz && !onGrass()) { const h = home(); if (h) { togo = Math.hypot(h[0] - s.x, h[1] - s.z) || 1; mx = (h[0] - s.x) / togo; mz = (h[1] - s.z) / togo; } } }
          else if (!mx && !mz && d > .4) { mx = dx / d; mz = dz / d; togo = d; } }
        if ((mx || mz) && !kx && !kz) { const q = around(s.x + mx * togo, s.z + mz * togo); mx = q[0] - s.x; mz = q[1] - s.z; }
        const l = Math.hypot(mx, mz); moving = false; if (l > .01) { const v = Math.min(speed() * dt, kx || kz ? 9 : l), ok = (x, z) => get(Math.floor(x), Math.floor(z)) !== HOUSE, nx = s.x + mx / l * v, nz = s.z + mz / l * v; if (ok(nx, s.z)) { s.x = nx; moving = true; } if (ok(s.x, nz)) { s.z = nz; moving = true; } if (!moving && !kx && !kz) { s.x += (Math.floor(s.x) + .5 - s.x) * .2; s.z += (Math.floor(s.z) + .5 - s.z) * .2; route = null; } if (!hover || !hold || kx || kz || togo > reach()) face = Math.atan2(mx, mz); }
        if (moving && (stepT += dt * speed()) > 2.6) { stepT = 0; Sfx.blip(onGrass() ? 95 : 70, .04, 'triangle', .05, 0); } walkT += moving ? dt * speed() * 1.7 : 0;
        if (s.sod < carry() && (sodT += dt * (onGrass() ? 1 : .15)) > grow()) { sodT = 0; s.sod++; }
        for (let i = wither.length; i--;) if ((wither[i][2] -= dt) < 0) { const [a, b] = wither[i]; wither.splice(i, 1); set(a, b, STRAW); s.laid--; hush(8, 3, .04); }
        for (const q of plan.curios) if (Math.hypot(q.x - s.x, q.z - s.z) < 2.6 && !(s.got ||= []).includes(q.k)) { s.got.push(q.k); const b = 6 * 1.4 ** s.done.length * (1 + Math.hypot(q.x, q.z) / 40); s.coins += b; Sfx.tune([523, 784]); api.toast(`+${fmt(b)}`); }
        plan.finds.forEach((f, k) => { if (!s.found.includes(k) && Math.hypot(f[1] - s.x, f[2] - s.z) < 5) { s.found.push(k); const b = 25 * 1.5 ** s.done.length * (1 + k); s.coins += b; api.toast(`+${fmt(b)}`); Sfx.tune(k > 2 ? [220, 208, 165] : [440, 587, 660]); if (k > 2) hush(7, 2, .02); } });
      },
      draw, save() { const o = {}; for (const [k, c] of chunks) { let q = ''; for (let i = 0; i < 1024; i += 4) q += String.fromCharCode(...[0, 1].map(h => 48 + c[i + h * 2] * 6 + c[i + h * 2 + 1])); o[k] = q; } return { s, grid: o }; },
      dispose() { if (gl) { gl.dom.remove(); gl.scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); gl.r.dispose(); gl.r.forceContextLoss(); gl = null; } },
      bot() { if (!s.town) return arrive(nearTowns(39.75, -105.2, 1)[0], true); if (s.free) { arrive(nearTowns(T.la, T.lo, 1)[0], true); s.free = false; } cam.dist = 17; want = null; const h = plan.houses.filter(q => !q.on).sort((a, b) => (b.y || 0) - (a.y || 0) || Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0]; if (!h) return; let b = null, bd = 1e9; for (const [k, c] of chunks) for (let q = 0; q < 1024; q++) if (c[q] === GRASS) { const i = (Math.floor(k / 8192) - 4096) * C + (q >> 5), j = (k % 8192 - 4096) * C + (q & 31); for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + e; if (get(x, z) !== BARE || track(x, z)) continue; const ox = Math.max(h.x - x, 0, x - h.x - h.w + 1), oz = Math.max(h.z - z, 0, z - h.z - h.l + 1), d = Math.max(0, Math.max(ox, oz) - 2) * 10 + Math.hypot(x + .5 - s.x, z + .5 - s.z); if (d < bd) { bd = d; b = [x + .5, z + .5]; } } } g.aim = b; g.ptr.down = true; },
      peek: () => ({ cam, plan, T, get, lay, set }), start: (la, lo) => { arrive(nearTowns(la, lo, 1)[0], true); cam.dist = 17; want = null; },
    };
    let drag0 = null, route = null; const onGrass = () => get(Math.floor(s.x), Math.floor(s.z)) === GRASS;
    // Straight there if nothing is in the way, otherwise the shortest walk around the houses.
    const clear = (a, b, c, d) => { const n = Math.ceil(Math.hypot(c - a, d - b) * 10); for (let i = 1; i <= n; i++) if (get(Math.floor(a + (c - a) * i / n), Math.floor(b + (d - b) * i / n)) === HOUSE) return false; return true; };
    function around(tx, tz) {
      if (clear(s.x, s.z, tx, tz)) { route = null; return [tx, tz]; } const N = 192, H = 96, ox = Math.floor(s.x) - H, oz = Math.floor(s.z) - H, A = clamp(Math.floor(tx) - ox, 0, N - 1), Z = clamp(Math.floor(tz) - oz, 0, N - 1);
      if (!route || route.k !== (A + ox) + ',' + (Z + oz) || now - route.t > 1) { const from = new Int32Array(N * N).fill(-1), q = [A * N + Z]; from[q[0]] = q[0]; for (let h = 0; h < q.length && from[H * N + H] < 0; h++) { const c = q[h], a = c / N | 0, b = c % N; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + u, z = b + v, e = x * N + z; if (x < 0 || z < 0 || x >= N || z >= N || from[e] >= 0 || get(x + ox, z + oz) === HOUSE) continue; from[e] = c; q.push(e); } }
        if (from[H * N + H] < 0) return [s.x, s.z]; const p = []; for (let c = H * N + H; p.length < 400; c = from[c]) { p.push([(c / N | 0) + ox + .5, c % N + oz + .5]); if (from[c] === c) break; } route = { p, k: (A + ox) + ',' + (Z + oz), t: now }; }
      for (let i = route.p.length; i--;) if (clear(s.x, s.z, ...route.p[i])) return route.p[i]; return route.p[0];
    }
    const home = () => { for (let r = 1; r < 14; r++) for (let a = 0; a < 16; a++) { const x = s.x + Math.cos(a * .3927) * r, z = s.z + Math.sin(a * .3927) * r; if (get(Math.floor(x), Math.floor(z)) === GRASS) return [Math.floor(x) + .5, Math.floor(z) + .5]; } return null; };
    // Camera. Close in it looks over the person's shoulder. Far out it looks at the whole Earth.
    const FOV = 50; let B = null;
    function basis() {
      const u = s.town ? clamp((Math.log(cam.dist) - Math.log(3e3)) / (Math.log(3e6) - Math.log(3e3)), 0, 1) : 1, pt = cam.pitch + (1.5607 - cam.pitch) * u, yw = cam.yaw * (1 - u), d = cam.dist, cy = [Math.sin(yw) * Math.cos(pt), Math.sin(pt), Math.cos(yw) * Math.cos(pt)], ty = cam.dist < 3e3 ? 3.2 : 0;
      const pos = [cy[0] * d, cy[1] * d + ty, cy[2] * d], fw = cy.map(v => -v), rt = norm(cross(fw, [0, 1, 0])), up = cross(rt, fw); return B = { pos, fw, rt, up, f: view[1] / 2 / Math.tan(FOV / 2 * RAD) };
    }
    const ray = (x, y) => { const b = basis(); return norm([0, 1, 2].map(i => b.fw[i] * b.f + b.rt[i] * (x - view[0] / 2) - b.up[i] * (y - view[1] / 2))); };
    function ground(x, y) { if (!x && !y) return null; const d = ray(x, y); if (d[1] > -.03) return null; const t = -B.pos[1] / d[1]; return [s.x + B.pos[0] + d[0] * t, s.z + B.pos[2] + d[2] * t]; }
    // Local axes at the point under the camera, for the globe.
    const axes = () => { const v = dirOf(cam.la, cam.lo), e = norm(cross([0, 1, 0], v)); return { v, e, n: cross(v, e) }; };
    const onGlobe = q => { const A = axes(), b = B || basis(), p = [dot(q, A.e) * R, (dot(q, A.v) - 1) * R, -dot(q, A.n) * R], d = p.map((v, i) => v - b.pos[i]), z = dot(d, b.fw); if (z < 1 || dot([p[0], p[1] + R, p[2]], [b.pos[0], b.pos[1] + R, b.pos[2]]) < R * R) return null; return [view[0] / 2 + dot(d, b.rt) / z * b.f, view[1] / 2 - dot(d, b.up) / z * b.f]; };
    // Which spot on the Earth is under the cursor.
    function under(x, y) { const o = ray(x, y), c = [B.pos[0], B.pos[1] + R, B.pos[2]], b = dot(c, o), q = b * b - dot(c, c) + R * R; if (q < 0) return null; const t = -b - Math.sqrt(q), h = norm(c.map((v, i) => v + o[i] * t)), A = axes(); return norm([0, 1, 2].map(i => A.e[i] * h[0] + A.v[i] * h[1] - A.n[i] * h[2])); }
    function land0(best) { if (s.town && best.la === T.la && best.lo === T.lo) { want = 17; return; } if (s.done.some(q => q[0] === best.la && q[1] === best.lo)) best = nearTowns(best.la, best.lo, 1)[0]; const dl = ((best.lo - cam.lo) % 360 + 540) % 360 - 180; fly = { a: [cam.la, cam.lo], b: best, dl, t: 0 }; Sfx.tune([330, 440, 660]); api.toast(where(best)); }
    let tip = null, tipK = ''; // the town you would get if you clicked now
    function pick(x, y) {
      if (s.town && !s.free) return; const v = under(x, y); if (!v) return;
      let best = null; if (s.free) { let bd = 40; for (const p of pins) { const e = onGlobe(p.v); if (e && Math.hypot(e[0] - x, e[1] - y) < bd) { bd = Math.hypot(e[0] - x, e[1] - y); best = p; } } } if (!best) best = nearTowns(Math.asin(v[1]) / RAD, Math.atan2(-v[2], v[0]) / RAD, 1)[0]; if (dot(best.v, v) < .985) return api.toast('Nobody lives there.'); land0(best);
    }

    if (s.town) { const t = allTowns().find(q => q.la === s.town[0] && q.lo === s.town[1]) || { name: 'Somewhere', la: s.town[0], lo: s.town[1], v: dirOf(...s.town) }; const n = s.done.length; if (s.free) s.done.length = n - 1; arrive(t, false); s.done.length = n; if (s.free) s.done[n - 1] = [t.la, t.lo, t.name];
      for (const [k, q] of Object.entries(sv.grid || {})) { const I = (Math.floor(k / 8192) - 4096) * C, J = (k % 8192 - 4096) * C; for (let i = 0; i < 512; i++) { const v = q.charCodeAt(i) - 48, a = i * 2; for (const [o, w] of [[a, v / 6 | 0], [a + 1, v % 6]]) if (w) set(I + (o >> 5), J + (o & 31), w); } } for (const h of plan.houses) h.y = yard(h); }
    else cam.dist = 4.2e7;

    // Drawing.
    function setup() {
      const T3 = THREE, r = new T3.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true }), dom = r.domElement; dom.id = 'gl'; document.getElementById('cv').before(dom); r.setClearColor('#0d0a20');
      const scene = new T3.Scene(), c = new T3.PerspectiveCamera(FOV, 1, .5, 3e8), world = new T3.Group(); scene.add(world); const hemi = new T3.HemisphereLight('#a9a4e0', '#8a5a40', 1.7), sun = new T3.DirectionalLight('#ffd2a0', 2.1); sun.position.set(-.6, .55, .35); scene.add(hemi, sun);
      const fog = new T3.FogExp2('#6d5578', .0011); scene.fog = fog; const L = c => new T3.MeshLambertMaterial({ color: c, flatShading: true });
      // One sheet covers the whole Earth: rings that start a foot wide and grow until they meet on the far side.
      const NR = 190, NA = 128, P = [], D = [], I = []; for (let i = 0; i <= NR; i++) { const th = i === 0 ? 0 : Math.min(Math.PI, Math.exp(Math.log(2 / R) + (Math.log(Math.PI) - Math.log(2 / R)) * i / NR)), q = Math.sin(th / 2), y = -2 * q * q; for (let a = 0; a <= NA; a++) { const f = a / NA * 6.283185307, x = Math.sin(th) * Math.cos(f), z = Math.sin(th) * Math.sin(f); P.push(x * R, y * R, z * R); D.push(x, y, z); if (i < NR && a < NA) { const k = i * (NA + 1) + a; I.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); } } }
      const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); geo.setAttribute('d', new T3.Float32BufferAttribute(D, 3)); geo.setIndex(I);
      const em = new T3.CanvasTexture(earthPicture()); em.minFilter = em.magFilter = T3.LinearFilter; em.generateMipmaps = false; const mt = new T3.DataTexture(mask, WM, WM, T3.RGBAFormat); mt.magFilter = mt.minFilter = T3.NearestFilter; mt.needsUpdate = true;
      const U = { earth: { value: em }, turf: { value: mt }, E: { value: new T3.Vector3() }, V: { value: new T3.Vector3() }, N: { value: new T3.Vector3() }, off: { value: new T3.Vector2() }, dist: { value: 17 }, fogC: { value: new T3.Color() }, fogD: { value: .0011 }, dim: { value: 1 }, cp: { value: new T3.Vector3() } };
      const gm = new T3.Mesh(geo, new T3.ShaderMaterial({ side: T3.DoubleSide, uniforms: U, vertexShader: `#include <common>
          #include <logdepthbuf_pars_vertex>
          attribute vec3 d;varying vec3 vd,vp;void main(){vd=d;vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          #include <logdepthbuf_vertex>
          }`, fragmentShader: `#include <common>
          #include <logdepthbuf_pars_fragment>
          uniform sampler2D earth,turf;uniform vec3 E,V,N,fogC,cp;uniform vec2 off;uniform float dist,fogD,dim;varying vec3 vd,vp;
          float h(vec2 p){p=mod(p,997.);return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
          float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
          void main(){
          #include <logdepthbuf_fragment>
          vec3 w=normalize(V+E*vd.x+V*vd.y-N*vd.z);float la=asin(clamp(w.y,-1.,1.)),lo=atan(-w.z,w.x);vec3 c=texture2D(earth,vec2(lo/6.2831853+.5,la/3.14159265+.5)).rgb;float land=step(c.b,c.r+.06);
          vec2 p=vp.xz+off;float px=length(fwidth(p));
          if(px<4000.){float a=0.,s=1.;for(int i=0;i<7;i++){float z=pow(5.,float(i));a+=(ns(p/(z*1.7)+float(i)*17.)-.5)*(1.-smoothstep(z*.5,z*1.6,px));}c*=1.+a*.2*(1.-smoothstep(800.,4000.,px));}
          if(px<.5){vec2 q=floor(p*8.)/8.;float a=h(q*8.),k=1.-smoothstep(.06,.4,px);c*=1.+(a-.5)*.2*k;if(h(floor(p*4.)+7.)>.965)c*=1.-.28*k;if(h(floor(p*5.)+31.)>.985)c=mix(c,vec3(.72,.66,.62),.6*k);}
          vec2 t=(floor(p)+${WM / 2}.+.5)/${WM}.;if(px<30.&&abs(p.x)<${WM / 2 - 1}.&&abs(p.y)<${WM / 2 - 1}.){float m=texture2D(turf,t).r;if(m>.9){float a=h(floor(p*4.)),b=ns(p*.13);c=vec3(.25+.1*b,.53+.1*b,.2)*(.8+a*.4);}else if(m>.3)c=vec3(.62,.52,.3)*(.8+h(floor(p*4.))*.4);}
          float up=dot(normalize(vp-vec3(0.,-${R}.,0.)),normalize(vec3(-.6,.55,.35)));c*=(.45+.85*max(0.,up))*dim;c*=vec3(1.08,.97,.92);
          float r=length(vp-cp),f=1.-exp(-r*r*fogD*fogD);c=mix(c,fogC,f);gl_FragColor=vec4(c,1.);}` })); gm.frustumCulled = false; scene.add(gm);
      const sky = new T3.Mesh(new T3.SphereGeometry(1e8, 32, 24), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, depthTest: false, uniforms: { a: { value: 1 }, dim: { value: 1 } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float a,dim;varying vec3 d;void main(){vec3 n=normalize(d);float y=n.y;float s=pow(max(0.,dot(n,normalize(vec3(-.9,.06,.42)))),5.);vec3 c=mix(vec3(.43,.333,.47),vec3(.11,.09,.24),smoothstep(0.,.42,y));c=mix(c,vec3(.98,.56,.36),s*(1.-smoothstep(0.,.4,y))*.75);c=mix(c,vec3(.05,.04,.125),smoothstep(.3,1.,y));gl_FragColor=vec4(mix(vec3(.05,.04,.125),c*dim,a),1.);}' })); sky.renderOrder = -3; scene.add(sky);
      const sp = [], rr = rng(9); for (let i = 0; i < 1500; i++) { const y = rr() * 2 - 1, a = rr() * 6.283, q = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * q * 9e7, y * 9e7, Math.sin(a) * q * 9e7); } const sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.Float32BufferAttribute(sp, 3)); const stars = new T3.Points(sg, new T3.PointsMaterial({ color: '#fff3d0', size: 2, sizeAttenuation: false, blending: T3.AdditiveBlending, fog: false, depthTest: false, depthWrite: false })); stars.renderOrder = -2; scene.add(stars);
      const air = new T3.Mesh(new T3.SphereGeometry(R * 1.05, 80, 50), new T3.ShaderMaterial({ side: T3.BackSide, blending: T3.AdditiveBlending, depthWrite: false, depthTest: false, uniforms: { a: { value: 1 } }, vertexShader: 'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float a;varying vec3 n,v;void main(){float q=pow(clamp(dot(n,v)*3.1,0.,1.),2.);gl_FragColor=vec4(.55,.75,1.,q*.7*a);}' })); air.position.y = -R; air.renderOrder = -1; scene.add(air);
      // Sod: a slab with blades on it.
      const gp = [], gc = [], tri = (a, b, d, col, k = 1) => { for (const v of [a, b, d]) { gp.push(...v); gc.push(...col.map(q => q * k)); } }, qd = (a, b, d, e, col, k) => { tri(a, b, d, col, k); tri(a, d, e, col, k); }, h = .485, y = .13, br = [.15, .06, .025], gn = [.12, .42, .06];
      qd([-h, y, h], [h, y, h], [h, y, -h], [-h, y, -h], gn, .8); qd([-h, 0, h], [h, 0, h], [h, y, h], [-h, y, h], br); qd([h, 0, h], [h, 0, -h], [h, y, -h], [h, y, h], br, .85); qd([h, 0, -h], [-h, 0, -h], [-h, y, -h], [h, y, -h], br, .7); qd([-h, 0, -h], [-h, 0, h], [-h, y, h], [-h, y, -h], br, .8);
      const br2 = rng(5); for (let i = 0; i < 26; i++) { const x = (br2() - .5) * .86, z = (br2() - .5) * .86, a = br2() * 6.283, w = .045 + br2() * .03, t = .2 + br2() * .26, lx = (br2() - .5) * .2, lz = (br2() - .5) * .2, k = .85 + br2() * .4; tri([x - Math.cos(a) * w, y, z - Math.sin(a) * w], [x + Math.cos(a) * w, y, z + Math.sin(a) * w], [x + lx, y + t, z + lz], gn, k); }
      const sodG = new T3.BufferGeometry(); sodG.setAttribute('position', new T3.Float32BufferAttribute(gp, 3)); sodG.setAttribute('color', new T3.Float32BufferAttribute(gc, 3)); const nn = []; for (let i = 0; i < gp.length / 3; i++) { const side = i >= 6 && i < 30; nn.push(side ? .5 : 0, side ? .5 : 1, side ? .5 : 0); } sodG.setAttribute('normal', new T3.Float32BufferAttribute(nn, 3));
      const MAX = 5200, sod = new T3.InstancedMesh(sodG, new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide }), MAX); sod.frustumCulled = false; sod.count = 0; sod.setColorAt(0, new T3.Color(1, 1, 1)); world.add(sod);
      const inst = (geo, mat, n) => { const m = new T3.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; world.add(m); return m; }, rocks = inst(new T3.DodecahedronGeometry(.42), L('#8d8580'), 900); const wg = new T3.BufferGeometry(), wp = []; for (let i = 0; i < 6; i++) { const a = i * 1.05, q = .32 + (i % 3) * .1; wp.push(-.02, 0, 0, .02, 0, 0, Math.cos(a) * q, .5 + (i % 2) * .3, Math.sin(a) * q); } wg.setAttribute('position', new T3.Float32BufferAttribute(wp, 3)); wg.computeVertexNormals(); const weeds = inst(wg, new T3.MeshLambertMaterial({ color: '#c2a36a', side: T3.DoubleSide }), 1400);
      const box = (par, w, h, d, col, x, y, z) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), typeof col === 'string' ? L(col) : col); m.position.set(x, y, z); par.add(m); return m; };
      // The person, about five and a half feet tall, feet on the ground.
      const me = new T3.Group(); scene.add(me); const legs = [-.32, .32].map(x => { const q = new T3.Group(); q.position.set(x, 1.8, 0); me.add(q); box(q, .5, 1.6, .55, '#3f6ea5', 0, -.8, 0); box(q, .56, .3, .8, '#3a2a20', 0, -1.65, .1); return q; }); box(me, 1.35, 1.7, .75, '#d9483a', 0, 2.6, 0); box(me, 1.1, 1.05, 1, '#d79a6b', 0, 4, 0); box(me, 1.3, .35, 1.2, '#7a4a2a', 0, 4.65, 0); box(me, 1.7, .14, 1.7, '#e6c878', 0, 4.55, .05); box(me, 1, .45, 1, '#e6c878', 0, 4.8, 0); for (const x of [-.25, .25]) box(me, .13, .2, .06, '#2b1a10', x, 4.05, .52);
      const arms = [-.88, .88].map(x => { const q = new T3.Group(); q.position.set(x, 3.3, 0); me.add(q); box(q, .4, 1.4, .45, '#c23d31', 0, -.6, 0); box(q, .36, .3, .4, '#d79a6b', 0, -1.4, 0); return q; }); const stack = []; for (let i = 0; i < 12; i++) { const m = new T3.Mesh(sodG, sod.material); m.position.set(0, 2.5 + i * .16, -.85); m.scale.set(1.05, 1, .85); me.add(m); stack.push(m); }
      const shade = new T3.Mesh(new T3.CircleGeometry(1.1, 20), new T3.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .28, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.position.y = .16; scene.add(shade);
      const cursor = new T3.LineSegments(new T3.EdgesGeometry(new T3.BoxGeometry(1, .2, 1)), new T3.LineBasicMaterial({ color: '#fff', transparent: true, fog: false })); world.add(cursor);
      const things = new T3.Group(); world.add(things); let homes = [], gnomes = [], door = null, bits = []; const tex = {};
      function gnome(x, z) { const q = new T3.Group(); q.position.set(x, 0, z); const M = (g, c, y, z = 0) => { const m = new T3.Mesh(g, L(c)); m.position.set(0, y, z); q.add(m); }; M(new T3.CylinderGeometry(.3, .42, .8, 8), '#77706a', .4); M(new T3.SphereGeometry(.28, 8, 6), '#c9a58c', 1); M(new T3.ConeGeometry(.34, .8, 8), '#6e2a26', 1.5); M(new T3.ConeGeometry(.2, .45, 6), '#d8d4cc', .82, .2); things.add(q); gnomes.push({ q, a: 0 }); }
      function build() {
        things.traverse(o => { if (o !== things) o.geometry?.dispose(); }); things.clear(); homes = []; gnomes = []; bits = []; door = null; if (!plan) return;
        for (const q of plan.curios) { const im = sprite(q.n), m = tex[q.n] ||= (() => { const t = new T3.CanvasTexture(im); t.magFilter = t.minFilter = T3.NearestFilter; t.generateMipmaps = false; t.colorSpace = T3.SRGBColorSpace; return new T3.SpriteMaterial({ map: t, alphaTest: .5, color: '#d8c4c4' }); })(), o = new T3.Sprite(m); o.scale.set(im.width * .15, im.height * .15, 1); o.position.set(q.x, im.height * .066, q.z); things.add(o); bits.push([o, q.k]); }
        for (let i = 0; i < 7; i++) gnome(plan.ring[0] + Math.cos(i * .8976) * 9, plan.ring[1] + Math.sin(i * .8976) * 9);
        for (const h of plan.houses) { const q = new T3.Group(); q.position.set(h.x + h.w / 2, 0, h.z + h.l / 2); things.add(q); box(q, h.w - .4, h.h, h.l - .4, h.c, 0, h.h / 2, 0); const rf = new T3.Mesh(new T3.ConeGeometry(1, 1, 4), L('#5d4038')); rf.rotation.y = Math.PI / 4; const rg = new T3.Group(); rg.add(rf); rg.scale.set((h.w + 1.4) * .72, 3.6, (h.l + 1.4) * .72); rg.position.y = h.h + 1.8; q.add(rg); box(q, 1.1, 2.4, 1.1, '#6d5550', h.w * .25, h.h + 2.4, 0); const m = new T3.MeshBasicMaterial({ color: '#241d33' }); homes.push({ h, m, q }); for (const sg of [1, -1]) { for (const x of [-.27, .27]) box(q, 1.6, 1.7, .1, m, h.w * x, h.h * .58, sg * (h.l / 2 - .17)); box(q, .1, 1.7, 1.6, m, sg * (h.w / 2 - .17), h.h * .58, 0); } box(q, 1.7, 3.8, .16, '#4a3228', 0, 1.9, h.l / 2 - .16); }
        for (const [t, x, z] of plan.finds) { if (t === 'gnome') gnome(x, z); else { const q = new T3.Group(); q.position.set(x, 0, z); q.rotation.y = x; things.add(q); if (t === 'mail') { box(q, .25, 3, .25, '#5b4634', 0, 1.5, 0); box(q, .8, .8, 1.5, '#8b929c', 0, 3.3, 0); box(q, .1, .7, .2, '#c23d31', .46, 3.7, .3); } else if (t === 'door') { for (const e of [-1.6, 1.6]) box(q, .3, 7.2, .4, '#5b4634', e, 3.6, 0); box(q, 3.5, .3, .4, '#5b4634', 0, 7.2, 0); const glow = box(q, 2.9, 7, .05, new T3.MeshBasicMaterial({ color: '#ffd98a', fog: false }), 0, 3.5, 0), leaf = new T3.Group(); leaf.position.set(-1.45, 0, .1); q.add(leaf); box(leaf, 2.9, 7, .15, '#7a3b2e', 1.45, 3.5, 0); box(leaf, .2, .2, .3, '#d8b26a', 2.6, 3.4, .1); door = { q, leaf, glow, x, z, a: 1.2 }; } else { for (const e of [-1, 1]) { const b = box(q, 1.1, 22, .5, '#9aa3ad', e * 2.2, 10, 0); b.rotation.z = e * .22; } box(q, 1.6, 1.6, .8, '#6d7480', 0, 6, 0); } } }
        const [cx, cz, ca] = plan.chair, q = new T3.Group(); q.position.set(cx, 0, cz); q.rotation.y = ca; things.add(q); for (const a of [-90, 90]) for (const b of [-80, 80]) box(q, 7, 190, 7, '#b9c0c9', a, 95, b); for (let i = 0; i < 7; i++) box(q, 186, 3, 18, i & 1 ? '#7fae7a' : '#d8d2c0', 0, 190, -78 + i * 26); for (const a of [-90, 90]) { box(q, 7, 230, 7, '#b9c0c9', a, 300, -100).rotation.x = -.2; box(q, 12, 5, 150, '#d8d2c0', a, 260, 0); } for (let i = 0; i < 7; i++) { const m = box(q, 186, 18, 3, i & 1 ? '#7fae7a' : '#d8d2c0', 0, 225 + i * 26, -86 - i * 5); m.rotation.x = -.2; }
        const M = new T3.Matrix4(), Q = new T3.Quaternion(), S = new T3.Vector3(), V = new T3.Vector3(), up = new T3.Vector3(0, 1, 0); let a = 0, b = 0; for (let i = -110; i < 110; i++) for (let j = -110; j < 110; j++) { const e = h2(i, j, plan.seed + 5); if (a < 900 && get(i, j) === ROCK) { const k = .8 + h2(i, j, 3) * .5; M.compose(V.set(i + .5, .16, j + .5), Q.setFromAxisAngle(up, e * 6), S.set(k, k * .75, k)); rocks.setMatrixAt(a++, M); } else if (b < 1400 && e < .028 && get(i, j) === BARE) { const k = .6 + e * 22; M.compose(V.set(i + .5, 0, j + .5), Q.setFromAxisAngle(up, e * 900), S.set(k, k, k)); weeds.setMatrixAt(b++, M); } } rocks.count = a; weeds.count = b; rocks.instanceMatrix.needsUpdate = weeds.instanceMatrix.needsUpdate = true; lights();
      }
      const lights = () => { for (const h of homes) h.m.color.set(h.h.on ? '#ffd27a' : '#241d33'); };
      let sx = 1e9, sz = 0; const M = new T3.Matrix4(), col = new T3.Color(), slot = new Map();
      function refresh() { sx = s.x; sz = s.z; slot.clear(); let n = 0; const rr = 38; for (let i = Math.floor(s.x - rr); i <= s.x + rr; i++) for (let j = Math.floor(s.z - rr); j <= s.z + rr && n < MAX; j++) { const v = get(i, j); if (v !== GRASS && v !== STRAW) continue; if ((i - s.x) ** 2 + (j - s.z) ** 2 > rr * rr) continue; const e = h2(i, j, 1), t = (e * 4 | 0) * Math.PI / 2; M.makeRotationY(t); M.setPosition(i + .5, 0, j + .5); sod.setMatrixAt(n, M); if (v === STRAW) col.setRGB(3.6, .72, 1.4); else col.setRGB(.9 + e * .25, .9 + h2(i, j, 2) * .2, .9); sod.setColorAt(n, col); slot.set(i + ',' + j, n++); } sod.count = n; sod.instanceMatrix.needsUpdate = true; if (sod.instanceColor) sod.instanceColor.needsUpdate = true; dirty = false; }
      gl = { r, dom, scene, c, U, mt, build, lights, W: 0, H: 0, frame() {
        const b = basis(), A = axes(), up = clamp((Math.log(cam.dist) - Math.log(2e3)) / (Math.log(4e5) - Math.log(2e3)), 0, 1), near = cam.dist < 6e4 && s.town; c.position.set(...b.pos); c.up.set(...b.up); c.lookAt(b.pos[0] + b.fw[0], b.pos[1] + b.fw[1], b.pos[2] + b.fw[2]); c.near = Math.max(.5, cam.dist * .01); c.updateProjectionMatrix(); sky.position.copy(c.position); stars.position.copy(c.position);
        U.E.value.set(...A.e); U.V.value.set(...A.v); U.N.value.set(...A.n); U.off.value.set(s.x, s.z); U.dist.value = cam.dist; U.cp.value.copy(c.position); const fd = .0011 / (1 + cam.dist / 220); U.fogD.value = fd; fog.density = fd; const dm = gloom; U.dim.value = dm; hemi.intensity = 1.7 * dm; sun.intensity = 2.1 * dm; fog.color.set('#6d5578').multiplyScalar(dm ** 2.2); U.fogC.value.copy(fog.color).convertLinearToSRGB(); sky.material.uniforms.dim.value = dm; sky.material.uniforms.a.value = 1 - up; air.material.uniforms.a.value = up; stars.material.opacity = .45 + .55 * up;
        world.visible = me.visible = shade.visible = !!near; if (maskDirty) { mt.needsUpdate = true; maskDirty = false; }
        if (near) { world.position.set(-s.x, 0, -s.z); if (dirty || Math.hypot(s.x - sx, s.z - sz) > 4) refresh(); for (let i = rise.length; i--;) { const [a, e, t] = rise[i], u = (now - t) / .28, k = slot.get(a + ',' + e); if (k == null) { rise.splice(i, 1); continue; } const v = Math.min(1, u), y = u < 1 ? 1 + Math.sin(v * 3.14) * .5 : 1; M.makeRotationY((h2(a, e, 1) * 4 | 0) * Math.PI / 2); M.scale(new T3.Vector3(.5 + .5 * v, y, .5 + .5 * v)); M.setPosition(a + .5, (1 - v) * 1.2, e + .5); sod.setMatrixAt(k, M); sod.instanceMatrix.needsUpdate = true; if (u >= 1) rise.splice(i, 1); }
          let df = face - me.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); me.rotation.y += df * .25; const sw = moving ? Math.sin(walkT) * .6 : 0, bend = handT > 0 ? Math.sin(clamp(handT / hand(), 0, 1) * 3.14) : 0; legs[0].rotation.x = sw; legs[1].rotation.x = -sw; arms[0].rotation.x = -sw - bend * 1.3; arms[1].rotation.x = sw - bend * 1.3; me.rotation.x = 0; me.position.y = (onGrass() ? .13 : 0) + (moving ? Math.abs(Math.cos(walkT)) * .08 : 0) - bend * .12; stack.forEach((m, i) => { m.visible = i < s.sod; });
          cursor.visible = !!hover && cam.dist < 80; if (hover) { cursor.position.set(hover[0] + .5, .12, hover[1] + .5); cursor.material.color.set(s.sod < 1 ? '#ff8a70' : Math.hypot(hover[0] + .5 - s.x, hover[1] + .5 - s.z) <= reach() ? '#ffffff' : '#ffd65c'); }
          for (const [o, k] of bits) o.visible = !s.got?.includes(k);
          for (const q of gnomes) { const dx = s.x - q.q.position.x, dz = s.z - q.q.position.z, d = [q.q.position.x - s.x - b.pos[0], 0, q.q.position.z - s.z - b.pos[2]], f = dot(norm(d), norm([b.fw[0], 0, b.fw[2]])); if (f < .5) q.a = Math.atan2(dx, dz); q.q.rotation.y = q.a; }
          if (door) { const d = Math.hypot(door.x - s.x, door.z - s.z), t = d < 14 ? 0 : 1.2; door.a += (t - door.a) * (t ? .01 : .09); door.leaf.rotation.y = -door.a; } }
        r.render(scene, c); } };
      build();
    }
    function draw(x, w, h) {
      view = [w, h]; x.clearRect(0, 0, w, h); x.imageSmoothingEnabled = false; if (!gl) { try { setup(); } catch (e) { console.error(e); x.fillStyle = '#fff'; x.font = '800 18px Nunito'; x.textAlign = 'center'; x.fillText('This one needs 3D graphics (WebGL) turned on in your browser.', w / 2, h / 2); return; } }
      if (gl.W !== w || gl.H !== h) { gl.W = w; gl.H = h; gl.r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); gl.r.setSize(w, h, false); gl.c.aspect = w / h; } gl.frame();
      if (!s.town || cam.dist > 3e5) { basis(); const dot2 = (p, r, c) => { x.fillStyle = '#1a1230'; x.beginPath(); x.arc(p[0], p[1], r + 2, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); };
        if (s.free) { if (!pins.length || pins.for !== T) { pins = nearTowns(T.la, T.lo, 60).filter((t, i) => i % 6 === 0); pins.for = T; } } else pins = []; if (!s.town || s.free) { const p = g.ptr; let best = null, bd = 34; if (s.free) for (const q of pins) { const e = onGlobe(q.v); if (!e) continue; dot2(e, 4 + Math.sin(now * 4) * .8, '#fff'); const d = Math.hypot(e[0] - p.x, e[1] - p.y); if (d < bd) { bd = d; best = [e, q]; } } if (best) label(x, best[0], where(best[1])); else if (!s.town && !fly && !p.down) { const k = [p.x, p.y, cam.la.toFixed(2), cam.lo.toFixed(2), cam.dist.toFixed(0)].join(); if (k !== tipK && now - (tip?.at || 0) > .08) { tipK = k; const v = p.x || p.y ? under(p.x, p.y) : null, t = v && nearTowns(Math.asin(v[1]) / RAD, Math.atan2(-v[2], v[0]) / RAD, 1)[0]; tip = { at: now, t: t && dot(t.v, v) > .985 ? t : null }; } const e = tip?.t && onGlobe(tip.t.v); if (e) { dot2(e, 5, '#ffd65c'); label(x, e, 'Start in ' + where(tip.t)); } } }
        for (const [la, lo, nm] of s.done) { const e = onGlobe(dirOf(la, lo)); if (e) { dot2(e, 5, '#8fe35a'); x.fillStyle = `rgba(255,210,122,${.35 + .2 * Math.sin(now * 3 + la)})`; x.beginPath(); x.arc(e[0], e[1], 11, 0, 7); x.fill(); if (Math.hypot(e[0] - g.ptr.x, e[1] - g.ptr.y) < 14) label(x, e, nm); } } if (s.town && !s.free) { const e = onGlobe(T.v || dirOf(T.la, T.lo)); if (e) { dot2(e, 3, '#7bcf4a'); label(x, e, 'You'); } } }
      else { const N = Math.min(carry(), 14); for (let i = 0; i < N; i++) { x.globalAlpha = i < s.sod ? 1 : .25; put(x, 'sodroll', w - 24 - i * 26, h - 24, 3); } x.globalAlpha = 1; }
    }
    const label = (x, e, t) => { x.font = '800 15px Nunito, sans-serif'; x.textAlign = 'left'; const w = x.measureText(t).width; if (e[0] + w + 34 > view[0]) e = [Math.max(0, e[0] - w - 42), e[1]]; x.fillStyle = '#2b1a10'; x.beginPath(); x.roundRect(e[0] + 12, e[1] - 14, w + 18, 28, 9); x.fill(); x.fillStyle = '#fff6df'; x.fillText(t, e[0] + 21, e[1] + 5); };
    return g;
  } };
// The Earth picture, with deserts and rivers drawn on.
let pic; function earthPicture() { if (pic) return pic; const src = window.earthCanvas(); pic = document.createElement('canvas'); pic.width = 2880; pic.height = 1440; const x = pic.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, 2880, 1440); return pic; }
}
