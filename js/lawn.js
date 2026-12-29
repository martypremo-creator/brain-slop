// Lay grass on the real planet. Coastlines and borders are Natural Earth data on a quarter-degree grid.
{
const { w: GW, h: GH, names: NAMES } = WORLD, RAD = Math.PI / 180, SQFT_KM2 = 10763910.4, RKM = 6371;
let grid = null, LAND = 0; const rowA = new Float64Array(GH);
function world() {
  if (grid) return; grid = new Uint8Array(GW * GH); const b = atob(WORLD.rle); let i = 0, p = 0;
  while (p < b.length) { const v = b.charCodeAt(p++); let n = 0, sh = 0, c; do { c = b.charCodeAt(p++); n |= (c & 127) << sh; sh += 7; } while (c & 128); if (v) grid.fill(v, i, i + n); i += n; }
  for (let j = 0; j < GH; j++) rowA[j] = RKM * RKM * (.25 * RAD) * (Math.sin((90 - j / 4) * RAD) - Math.sin((90 - (j + 1) / 4) * RAD)) * SQFT_KM2;
  for (let q = 0; q < grid.length; q++) if (grid[q]) LAND += rowA[q / GW | 0];
}
const MARKS = [[6, 'a doormat'], [160, 'a parking spot'], [2808, 'a tennis court'], [57600, 'a football field'], [6.5e6, 'a golf course'], [3.67e7, 'Central Park'], [6.36e8, 'Manhattan'], [4.27e9, 'Denver'], [2.88e10, 'Rhode Island']];
const TIERS = [['kid', 'Neighbor kid', 'Lays one square foot at a time. Wants a popsicle.'], ['roller', 'Sod roller', 'It rolls. That is the whole idea.'], ['truck', 'Sod truck', 'Backs up. Beeps.'], ['gnome', 'Gnome crew', 'Nobody hired them.'], ['plane', 'Crop duster', 'Seeds everything, including the parking lot.'], ['goat', 'Reverse goats', 'Grass comes out.'], ['cloud', 'Lawn cloud', 'Forecast: mostly lawn.'], ['whale', 'Sky whale', 'Migrates. Sheds turf.'], ['moon', 'Second moon', 'It is also grass.'], ['idea', 'The idea of grass', 'It is spreading.']];
const WHO = ['kid', 'roller', 'truck', 'gnome', 'plane', 'goat', 'cloud', 'whale', 'moon', 'idea'];
const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const GR = [[111, 200, 78], [99, 187, 68], [123, 210, 88]], hex = c => `rgb(${c})`;

GAMES.lawn = { title: 'Lawn, the Whole Planet', blurb: 'Start with one square foot of grass. Do not stop.', accent: '#7bcf4a',
  poster(x, w, h, t) {
    world(); x.fillStyle = '#221a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) x.fillRect(h2(i, 1) * w, h2(i, 2) * h, 2, 2);
    globe(x, w / 2, h * .29, w * .4, 20, -100 + t * 9, 89, 74, (q, id) => h2(id, 9) < .5);
  },
  make(sv, api) {
    world();
    const s = Object.assign({ sq: 0, cash: 0, lv: {}, start: null, mark: 0, won: false, t: 0, gifts: 0, boost: 0 }, sv?.s);
    // The lawn is a set of tiles. Close up a tile is u x u feet and u doubles as the lawn grows.
    // Past a few hundred miles the same thing happens on the real map's grid cells.
    const L = 201, C = 100; let tiles = new Uint8Array(L * L), u = 1, n = 0, front = [], inF = new Uint8Array(L * L), box = [C, C, C, C];
    const done = new Uint8Array(GW * GH); let globeOn = false, area = 0, countries = 0, left = null, near = null, hop = 0, far = 0;
    const cosLa = new Float32Array(GH), sinLa = new Float32Array(GH), cosLo = new Float32Array(GW), sinLo = new Float32Array(GW);
    for (let j = 0; j < GH; j++) { const a = (90 - (j + .5) / 4) * RAD; cosLa[j] = Math.cos(a); sinLa[j] = Math.sin(a); } for (let i = 0; i < GW; i++) { const a = ((i + .5) / 4 - 180) * RAD; cosLo[i] = Math.cos(a); sinLo[i] = Math.sin(a); }
    const vec = q => { const j = q / GW | 0, i = q % GW; return [cosLa[j] * cosLo[i], cosLa[j] * sinLo[i], sinLa[j]]; }, vecOf = (la, lo) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)];
    const ang = (q, v) => { const j = q / GW | 0, i = q % GW; return Math.acos(clamp(cosLa[j] * cosLo[i] * v[0] + cosLa[j] * sinLo[i] * v[1] + sinLa[j] * v[2], -1, 1)); };
    const cellAt = (la, lo) => clamp((90 - la) * 4 | 0, 0, GH - 1) * GW + ((Math.floor((lo + 180) * 4) % GW) + GW) % GW;
    let origin = null, target = null, view = [800, 600], pops = [], crew = [], crewKey = '', gift = null, giftT = 6, tapT = 0, fresh = [], turn = 0;
    const cam = { x: C + .5, y: C + .5, k: 40, la: 0, lo: 0, a: .1 };

    const RATE = TIERS.map((_, i) => 2 * 30 ** i / (1 + i * .15));
    const rate = () => TIERS.reduce((a, [id], i) => a + lvl(g, id) * RATE[i], 0) * 2 ** lvl(g, 'fert') * (s.boost > 0 ? 2 : 1), tap = () => 3 ** lvl(g, 'hand') + rate() * .1;
    const around = q => globeOn ? [q % GW ? q - 1 : q + GW - 1, q % GW < GW - 1 ? q + 1 : q - GW + 1, q - GW, q + GW] : [q - 1, q + 1, q - L, q + L];
    const open = q => globeOn ? q >= 0 && q < done.length && grid[q] && !done[q] : q % L > 0 && q % L < L - 1 && q >= L && q < L * L - L && !tiles[q];
    const mark = q => { if (!inF[q] && open(q)) { inF[q] = 1; front.push(q); } };
    function lay(q) { // turn one tile green
      if (globeOn) { done[q] = 1; area += rowA[q / GW | 0]; const d = ang(q, origin); if (d > far) far = d; if (!--left[grid[q]]) { countries++; if (!quiet) { api.toast(`${NAMES[grid[q] - 1]} is all lawn now.`); Sfx.blip(660, .15, 'triangle', .1, 0); } } }
      else { tiles[q] = 1; const x = q % L, y = q / L | 0; box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]; }
      n++; for (const k of around(q)) mark(k); if (fresh.length < 60) fresh.push([q, 0]);
      if (gift && !quiet && reach(q)) collect();
    }
    let quiet = false;
    const dist = (q, t) => globeOn ? ang(q, t) / (.25 * RAD) : Math.hypot(q % L + .5 - t[0], (q / L | 0) + .5 - t[1]);
    // Picks the next bare tile: near the target if there is one, otherwise a loose scramble around the edge.
    function pick(t, loose = 6) {
      const home = t || (globeOn ? origin : [C + .5, C + .5]), wob = t ? loose : 9 + Math.sqrt(n) * .5; let b = -1, bd = 1e9;
      for (let i = 0; i < 16 && front.length; i++) { const k = Math.random() * front.length | 0, q = front[k]; if (!open(q)) { front[k] = front[front.length - 1]; front.pop(); inF[q] = 0; continue; } const d = dist(q, home) + Math.random() * wob; if (d < bd) { bd = d; b = q; } }
      if (b < 0 && globeOn) { while (hop < near.length && done[near[hop]]) hop++; if (hop < near.length) b = near[hop]; } // off to the next island
      return b;
    }
    const setBox = () => { box = [L, L, 0, 0]; n = 0; for (let q = 0; q < tiles.length; q++) if (tiles[q]) { n++; const x = q % L, y = q / L | 0; box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]; } };
    const refront = () => { front = []; inF.fill(0); const a = globeOn ? done : tiles; for (let q = 0; q < a.length; q++) if (a[q]) for (const k of around(q)) mark(k); };
    function coarsen() { // four tiles become one, and the camera does not notice
      const m = new Map(); for (let q = 0; q < tiles.length; q++) if (tiles[q]) { const x = Math.floor((q % L - C) / 2) + C, y = Math.floor(((q / L | 0) - C) / 2) + C, k = y * L + x; m.set(k, (m.get(k) || 0) + 1); }
      u *= 2; const keep = [...m].sort((a, b) => b[1] - a[1]).slice(0, Math.max(1, Math.floor(s.sq / u / u))); tiles.fill(0); for (const [k] of keep) tiles[k] = 1; setBox(); refront();
      const half = v => (v - C) / 2 + C; cam.x = half(cam.x); cam.y = half(cam.y); cam.k *= 2; if (target) target = target.map(half); for (const c of crew) { c.x = half(c.x); c.y = half(c.y); c.fx = half(c.fx); c.fy = half(c.fy); c.q = -1; } if (gift) { gift.x = half(gift.x); gift.y = half(gift.y); } fresh = [];
    }
    function toGlobe(shape) {
      globeOn = true; origin = vecOf(...s.start); left = new Uint32Array(NAMES.length + 1); const ds = new Float32Array(GW * GH), ids = []; for (let q = 0; q < grid.length; q++) if (grid[q]) { left[grid[q]]++; ds[q] = ang(q, origin); ids.push(q); } near = Uint32Array.from(ids).sort((a, b) => ds[a] - ds[b]);
      inF = new Uint8Array(GW * GH); front = []; n = 0; area = 0; far = 0; quiet = true; target = null; gift = null; crew = []; fresh = []; cam.la = s.start[0]; cam.lo = s.start[1];
      if (shape) { const m = new Map(), ft = u / 3280.84 / RKM / RAD; for (let q = 0; q < tiles.length; q++) if (tiles[q]) { const la = clamp(s.start[0] - ((q / L | 0) - C) * ft, -89.9, 89.9), k = cellAt(la, s.start[1] + (q % L - C) * ft / Math.cos(la * RAD)); if (grid[k]) m.set(k, (m.get(k) || 0) + 1); } for (const [k] of [...m].sort((a, b) => b[1] - a[1])) if (area + rowA[k / GW | 0] <= s.sq) lay(k); }
      if (!n) lay(cellAt(...s.start)); quiet = false; cam.a = far * 2.2 + .02;
    }
    function grow(max) {
      let c = 0; if (!globeOn) {
        while (n * u * u + u * u <= s.sq && c < max) { const q = place(); if (q < 0) { coarsen(); continue; } lay(q); c++; }
        if (n > 2600 || box[0] < 12 || box[1] < 12 || box[2] > L - 13 || box[3] > L - 13) coarsen();
        if (s.sq > 6e11) toGlobe(true);
      } else while (n < near.length && c < max) { const q = place(); if (q < 0) break; if (area + rowA[q / GW | 0] > s.sq * (1 + 1e-9) && s.sq < LAND) { held = q; break; } held = -1; lay(q); c++; }
    }
    let held = -1, handful = 0;
    function place() {
      if (held >= 0 && open(held)) return held;
      if (handful > 0 && hand) { handful--; return pick(hand, 3); }
      for (let i = 0; i < crew.length; i++) { const c = crew[(turn + i) % crew.length]; if (c.q >= 0 && open(c.q)) { turn = (turn + i + 1) % crew.length; const q = c.q; c.q = -1; c.p = 1; return q; } }
      return pick(target);
    }
    let hand = null;
    const add = v => { v = Math.min(v, LAND - s.sq); if (v > 0) { s.sq += v; s.cash += v; } };

    // Things lying around. Growing over one is worth steering for.
    const GIFTS = [['ufo', 'A crop circle? Crowded out.'], ['ball', 'Found a ball in the grass.'], ['duck', 'A duck approves of this lawn.'], ['bell', 'Ice cream truck! The kids work twice as fast.'], ['mug', 'Free lemonade! The kids work twice as fast.']];
    function drop() {
      const a = Math.random() * 6.283, k = GIFTS[Math.random() * GIFTS.length | 0];
      if (!globeOn) { const r = 5 + Math.random() * 5, w = (box[2] - box[0]) / 2, h = (box[3] - box[1]) / 2; gift = { k, x: (box[0] + box[2]) / 2 + .5 + Math.cos(a) * (w + r), y: (box[1] + box[3]) / 2 + .5 + Math.sin(a) * (h + r), t: 0 }; }
      else for (let i = 0; i < 60; i++) { const q = near[Math.min(near.length - 1, n + Math.random() * n * 1.5 | 0)]; if (!done[q]) { gift = { k, q, v: vec(q), t: 0 }; break; } }
    }
    const reach = q => globeOn ? ang(q, gift.v) < .012 : Math.hypot(q % L + .5 - gift.x, (q / L | 0) + .5 - gift.y) < 1.8;
    function collect() { const [sp, txt] = gift.k, fast = sp === 'bell' || sp === 'mug', b = rate() * 12 + tap() * 8; gift = null; giftT = 14; s.gifts++; if (fast) s.boost = 20; else add(b); Sfx.tune([523, 659, 880]); api.toast(fast ? txt : `${txt} +${fmt(b)} sq ft`); }

    const g = { s, ptr: { x: 0, y: 0, down: false },
      shop: [
        { id: 'hand', name: 'Bigger armful', desc: () => `You lay ${fmt(tap())} sq ft at a time.`, base: 12, mul: 7, cur: 'cash', max: 25 },
        { id: 'fert', name: 'Fertilizer', desc: () => 'All helpers work twice as fast.', base: 900, mul: 30, cur: 'cash', max: 12, show: () => lvl(g, 'roller') > 0 },
        ...TIERS.map(([id, name, d], i) => ({ id, name, desc: () => lvl(g, id) ? `You have ${lvl(g, id)}. ${d}` : d, base: 10 * 27 ** i, mul: 1.155, cur: 'cash', max: 250, show: () => !i || lvl(g, TIERS[i - 1][0]) > 0 })),
      ],
      heat: () => Math.log10(1 + s.sq) / 15,
      hud: () => s.start ? [`${fmt(s.sq)} sq ft`, `${fmt(rate())} a second${s.boost > 0 ? ' (x2)' : ''}`, s.sq / LAND < 1e-4 ? '0% of all land' : `${(s.sq / LAND * 100).toFixed(2)}% of all land`, ...(countries ? [`${countries} countries`] : [])] : ['Planet Earth'],
      hint: () => !s.start ? 'Tap the land where your first square foot goes.' : s.sq < 60 ? 'Hold and drag. The lawn grows where you pull it, and helpers follow your flag.' : '',
      stats: () => ({ minutes: +(s.t / 60).toFixed(1), landPct: +(s.sq / LAND * 100).toPrecision(3), sqft: Math.floor(s.sq), countries, gifts: s.gifts, won: s.won, lv: s.lv }),
      tools: [['Pick up the flag', () => { target = null; }]],
      down(x, y) {
        if (s.start) { tapT = 0; return press(); }
        const [mx, my, k] = flat(view[0], view[1]), i = Math.floor((x - mx) / k), j = Math.floor((y - my) / k); if (i < 0 || j < 0 || i >= GW || j >= GH || !grid[j * GW + i]) return api.toast('That is water. Grass hates that.');
        begin(90 - (j + .5) / 4, (i + .5) / 4 - 180); g.ptr.down = false; api.toast(`One square foot of ${NAMES[grid[j * GW + i] - 1]}.`); Sfx.tune([440, 660]);
      },
      step(dt) {
        if (!s.start) return; s.t += dt; if (s.boost > 0) s.boost -= dt;
        if (g.ptr.down) { aim(); if ((tapT += dt) > .2) { tapT -= .2; press(); } } else hand = null;
        add(rate() * dt); grow(4000);
        while (s.mark < MARKS.length && s.sq >= MARKS[s.mark][0]) api.toast(`That is ${MARKS[s.mark++][1]} of grass.`);
        if (gift) { if ((gift.t += dt) > 45) { gift = null; giftT = 8; } } else if ((giftT -= dt) <= 0 && s.sq > 15 && s.sq < LAND * .9) drop();
        for (let i = pops.length; i--;) if ((pops[i][2] += dt) > .8) pops.splice(i, 1); for (let i = fresh.length; i--;) if ((fresh[i][1] += dt) > .5) fresh.splice(i, 1);
        walk(dt); look(dt);
        if (s.sq >= LAND * .9999999 && !s.won) { s.won = true; Sfx.tune([523, 659, 784, 1047, 1319]); api.win('The whole planet is lawn!', 'Every bit of land on Earth. Now somebody has to mow it.'); }
      },
      draw, save: () => ({ v: 2, s, u, globeOn, cells: s.start ? pack(globeOn ? done : tiles) : null }),
      bot() { if (!s.start) begin(39.7, -105); if (!g.ptr.down) { g.ptr.down = true; } const p = gift && !globeOn ? [(gift.x - cam.x) * cam.k + view[0] / 2, (gift.y - cam.y) * cam.k + view[1] / 2] : [view[0] / 2 + Math.cos(s.t / 9) * 180, view[1] / 2 + Math.sin(s.t / 9) * 180]; g.ptr.x = p[0]; g.ptr.y = p[1]; },
      peek: () => ({ n, u, globeOn, area, box, crew: crew.length }),
    };
    const pack = a => { const b = new Uint8Array(Math.ceil(a.length / 8)); for (let i = 0; i < a.length; i++) if (a[i]) b[i >> 3] |= 1 << (i & 7); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); };
    function begin(la, lo) { s.start = [la, lo]; s.sq = s.cash = 1; quiet = true; lay(C * L + C); quiet = false; }
    function aim() { // where the pointer is, on the ground
      if (!globeOn) { const x = (g.ptr.x - view[0] / 2) / cam.k + cam.x, y = (g.ptr.y - view[1] / 2) / cam.k + cam.y; target = hand = [clamp(x, 4, L - 4), clamp(y, 4, L - 4)]; return; }
      const [cx, cy, R] = ball(), X = (g.ptr.x - cx) / R, Y = -(g.ptr.y - cy) / R, r = Math.hypot(X, Y), f = r > .98 ? .98 / r : 1, a = X * f, b = Y * f, Z = Math.sqrt(1 - a * a - b * b), sl = Math.sin(cam.la * RAD), cl = Math.cos(cam.la * RAD), la = Math.asin(clamp(Z * sl + b * cl, -1, 1)) / RAD, lo = cam.lo + Math.atan2(a, Z * cl - b * sl) / RAD;
      target = hand = vecOf(la, lo); const q = cellAt(la, lo); if (open(q)) mark(q); // press bare land anywhere and grass starts there too
    }
    function press() { aim(); const v = tap(); add(v); handful = Math.min(400, handful + Math.max(1, Math.ceil(globeOn ? v / rowA[180] : v / u / u))); if (pops.length < 12) pops.push([g.ptr.x + Math.random() * 30 - 15, g.ptr.y, 0, '+' + fmt(v)]); Sfx.blip(260 + Math.random() * 120, .06, 'triangle', .09, .02); }

    // Helpers you can see. Each one walks to a bare tile carrying a square of grass, and that is the tile that gets laid.
    function walk(dt) {
      const key = TIERS.map(([id]) => Math.min(6, lvl(g, id))).join(); if (key !== crewKey || (globeOn && !crew.length)) { crewKey = key; const want = []; for (let i = TIERS.length; i-- && want.length < 26;) for (let k = Math.min(globeOn ? 5 : 7, lvl(g, TIERS[i][0])); k-- && want.length < 26;) want.push(i); const at = globeOn ? 0 : 1; crew = want.map((t, i) => crew[i] ? Object.assign(crew[i], { t }) : { t, x: at ? C + .5 : 0, y: at ? C + .5 : 0, fx: at ? C + .5 : 0, fy: at ? C + .5 : 0, q: -1, p: 1 }); }
      if (!crew.length) return; const per = globeOn ? 1 : Math.max(.45, Math.min(3, crew.length * u * u / Math.max(rate(), 1e-9)));
      for (const c of crew) {
        if (c.q < 0 || !open(c.q)) { const q = pick(target); if (q < 0) { c.q = -1; continue; } c.q = q; c.p = 0; c.fx = c.x; c.fy = c.y; }
        c.p = Math.min(1, c.p + dt / per); const tx = c.q % (globeOn ? GW : L) + .5, ty = (c.q / (globeOn ? GW : L) | 0) + .5; if (globeOn && (Math.abs(tx - c.fx) > 200 || (!c.fx && !c.fy))) { c.fx = tx; c.fy = ty; }
        c.f = tx < c.fx ? -1 : 1; c.x = c.fx + (tx - c.fx) * c.p; c.y = c.fy + (ty - c.fy) * c.p;
      }
    }
    function look(dt) {
      const f = 1 - Math.exp(-dt * 3);
      if (!globeOn) { const w = box[2] - box[0] + 9, h = box[3] - box[1] + 9, k = Math.min(view[0] / w, (view[1] - 90) / h, 56); cam.k += (k - cam.k) * f; cam.x += ((box[0] + box[2] + 1) / 2 - cam.x) * f; cam.y += ((box[1] + box[3] + 1) / 2 - 30 / cam.k - cam.y) * f; return; }
      cam.a += (Math.min(1.5708, far * 1.35 + .02) - cam.a) * f; const away = clamp((cam.a - .9) / .5, 0, 1); let la = s.start[0], lo = s.start[1];
      if (away > 0 && target) { la += (Math.asin(target[2]) / RAD * .8 - la) * away; const t = Math.atan2(target[1], target[0]) / RAD; let d = ((t - cam.lo) % 360 + 540) % 360 - 180; cam.lo += d * f * .25 * away; lo = cam.lo; } else if (away >= 1) { la *= .4; cam.lo += dt * 9; lo = cam.lo; }
      cam.la += (la - cam.la) * f * .4; const d = ((lo - cam.lo) % 360 + 540) % 360 - 180; cam.lo += d * f * (away < 1 ? .5 : 0);
    }
    const ball = () => [view[0] / 2, view[1] / 2 + 18, Math.min(view[0], view[1] - 60) * .47 / Math.sin(cam.a)];
    const onBall = (la, lo) => { const [cx, cy, R] = ball(), a = la * RAD, o = (lo - cam.lo) * RAD, sl = Math.sin(cam.la * RAD), cl = Math.cos(cam.la * RAD); return Math.sin(a) * sl + Math.cos(a) * cl * Math.cos(o) < .05 ? null : [cx + R * Math.cos(a) * Math.sin(o), cy - R * (Math.sin(a) * cl - Math.cos(a) * sl * Math.cos(o))]; };
    const flag = (x, X, Y) => { put(x, 'flag', X + 9, Y - 14, 5); };
    function draw(x, w, h) {
      view = [w, h]; x.imageSmoothingEnabled = false;
      if (!s.start) { x.fillStyle = '#3f93cf'; x.fillRect(0, 0, w, h); const [mx, my, k] = flat(w, h); x.drawImage(flatMap(), mx, my, GW * k, GH * k); return; }
      const now = s.t; if (!globeOn) ground(x, w, h, now); else {
        x.fillStyle = '#221a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (let i = 0; i < 90; i++) x.fillRect(h2(i, 1) * w, h2(i, 2) * h, 2, 2);
        const [cx, cy, R] = ball(); globe(x, cx, cy, R, cam.la, cam.lo, w, h, q => done[q]);
        if (gift) { const j = gift.q / GW | 0, p = onBall(90 - (j + .5) / 4, (gift.q % GW + .5) / 4 - 180); if (p) { x.fillStyle = '#ffffff70'; x.beginPath(); x.arc(p[0], p[1], 22 + Math.sin(now * 5) * 4, 0, 7); x.fill(); put(x, gift.k[0], p[0], p[1], 3.4); } }
        if (target) { const p = onBall(Math.asin(clamp(target[2], -1, 1)) / RAD, Math.atan2(target[1], target[0]) / RAD); if (p) flag(x, ...p); }
        for (const c of crew) { if (c.q < 0) continue; const p = onBall(90 - c.y / 4, c.x / 4 - 180); if (p) put(x, WHO[c.t], p[0], p[1] - Math.abs(Math.sin(now * 5 + c.fx)) * 5 - 6, 2.4, c.f || 1); }
      }
      x.textAlign = 'center'; x.font = '800 20px Sniglet, sans-serif'; x.lineWidth = 6; x.lineJoin = 'round'; x.strokeStyle = '#2b1a10'; x.fillStyle = '#fff'; for (const p of pops) { x.globalAlpha = 1 - p[2]; x.strokeText(p[3], p[0], p[1] - 14 - p[2] * 60); x.fillText(p[3], p[0], p[1] - 14 - p[2] * 60); } x.globalAlpha = 1;
    }
    // Close up: made-up ground under real, counted square feet.
    function ground(x, w, h, now) {
      const T = cam.k, X0 = w / 2 - cam.x * T, Y0 = h / 2 - cam.y * T, i0 = Math.floor(-X0 / T), i1 = Math.ceil((w - X0) / T), j0 = Math.floor(-Y0 / T), j1 = Math.ceil((h - Y0) / T), z = Math.log2(u); x.fillStyle = '#c99a62'; x.fillRect(0, 0, w, h);
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
        const v = h2(i + z * 77, j), X = Math.floor(X0 + i * T), Y = Math.floor(Y0 + j * T), q = Math.ceil(T) + 1;
        if (i >= 0 && j >= 0 && i < L && j < L && tiles[j * L + i]) { x.fillStyle = hex(GR[v * 3 | 0]); x.fillRect(X, Y, q, q); if (T > 7) { x.fillStyle = '#4b8f2b'; x.fillRect(X + T * v * .7, Y + T * .3, T * .1, T * .3); x.fillRect(X + T * (.9 - v * .6), Y + T * .55, T * .1, T * .25); if (v > .985) { x.fillStyle = '#fff'; x.fillRect(X + T * .4, Y + T * .4, T * .25, T * .25); } } continue; }
        if (v < .3) { x.fillStyle = v < .15 ? '#bd8d55' : '#d4a86f'; x.fillRect(X, Y, q, q); }
        if (z < 4 ? v > .985 : 0) { x.fillStyle = '#8d867c'; x.fillRect(X + T * .2, Y + T * .3, T * .6, T * .5); }
        if (z >= 4 && z < 9 && v > .95) put(x, 'house', X + T / 2, Y + T / 2, T / 13);
        if (z >= 9) { if ((i + 400) % 9 === 0 || (j + 400) % 7 === 0) { x.fillStyle = '#8d867c'; x.fillRect(X, Y, q, q); } else if (v > .8) { x.fillStyle = v > .9 ? '#e8e0d0' : '#a8483a'; x.fillRect(X + T * .15, Y + T * .15, T * .7, T * .7); } }
      }
      x.fillStyle = '#ffffff'; for (const [q, t] of fresh) { x.globalAlpha = .5 - t; x.fillRect(X0 + (q % L) * T, Y0 + (q / L | 0) * T, T, T); } x.globalAlpha = 1;
      if (gift) { const X = X0 + gift.x * T, Y = Y0 + gift.y * T; x.fillStyle = '#ffffff70'; x.beginPath(); x.arc(X, Y, 24 + Math.sin(now * 5) * 4, 0, 7); x.fill(); put(x, gift.k[0], X, Y, 3.6); }
      if (target) flag(x, X0 + target[0] * T, Y0 + target[1] * T);
      for (const c of crew) { if (c.q < 0) continue; const X = X0 + c.x * T, Y = Y0 + c.y * T - Math.abs(Math.sin(now * 9 + c.fx * 7)) * 5; put(x, WHO[c.t], X, Y - 8, 3.2, c.f || 1); if (c.t < 4 && c.p < .97) { x.fillStyle = '#6fc84e'; x.fillRect(X - 7, Y - 31, 14, 6); x.fillStyle = '#7a5230'; x.fillRect(X - 7, Y - 25, 14, 3); } }
    }
    if (s.start) { // load: a new save has its shape, an old one gets a fresh blob of the same size
      const raw = sv.v === 2 && sv.cells ? atob(sv.cells) : null, get = i => raw.charCodeAt(i >> 3) >> (i & 7) & 1;
      if (raw && !sv.globeOn) { u = sv.u; for (let i = 0; i < tiles.length; i++) tiles[i] = get(i); setBox(); refront(); }
      else if (raw) { toGlobe(false); quiet = true; for (let i = 0; i < done.length; i++) if (get(i) && !done[i]) lay(i); quiet = false; refront(); }
      else if (s.sq > 6e11) { toGlobe(false); quiet = true; grow(1e9); quiet = false; }
      else { while (s.sq / u / u > 1200) u *= 2; quiet = true; lay(C * L + C); grow(5000); quiet = false; }
      if (!globeOn) { cam.x = (box[0] + box[2] + 1) / 2; cam.y = (box[1] + box[3] + 1) / 2; cam.k = 20; } else cam.a = Math.min(1.5708, far * 1.35 + .02);
    }
    return g;
  } };

window.landGrid = () => { world(); return grid; };
window.globeArt = (x, cx, cy, R, la, lo) => { world(); globe(x, cx, cy, R, la, lo, 100, 100, (q, id) => h2(id, 9) < .35); };
const flat = (w, h) => { const k = Math.min(w / GW, (h - 60) / GH); return [(w - GW * k) / 2, (h - GH * k) / 2 + 20, k]; };
const land = id => { const v = h2(id, 5); return [214 + v * 30, 168 + v * 36, 104 + h2(id, 6) * 34]; };
let fm; function flatMap() { if (fm) return fm; fm = document.createElement('canvas'); fm.width = GW; fm.height = GH; const x = fm.getContext('2d'), im = x.createImageData(GW, GH); for (let q = 0; q < grid.length; q++) { const c = grid[q] ? land(grid[q]) : [63, 147, 207]; im.data.set([c[0], c[1], c[2], 255], q * 4); } x.putImageData(im, 0, 0); return fm; }
let gc, gi; // Orthographic globe, drawn as chunky pixels: the look is on purpose and it keeps phones happy.
function globe(x, cx, cy, R, lat, lon, w, h, isDone, on = GR) {
  const P = w > 200 ? 3 : 1, S = P === 1 ? R / 60 : P, n = Math.ceil((P === 1 ? R * 2 : w) / S), m = Math.ceil((P === 1 ? R * 2 : h) / S), x0 = P === 1 ? cx - R : 0, y0 = P === 1 ? cy - R : 0;
  gc ??= document.createElement('canvas'); if (gc.width !== n || gc.height !== m) { gc.width = n; gc.height = m; gi = null; } const c = gc.getContext('2d'); gi ??= c.createImageData(n, m); const D = new Uint32Array(gi.data.buffer), sl = Math.sin(lat * RAD), cl = Math.cos(lat * RAD);
  for (let j = 0, o = 0; j < m; j++) for (let i = 0; i < n; i++, o++) {
    const X = (x0 + (i + .5) * S - cx) / R, Y = -(y0 + (j + .5) * S - cy) / R, r2 = X * X + Y * Y; if (r2 > 1) { D[o] = r2 < 1.03 ? 0x66f5d68f : 0; continue; }
    const Z = Math.sqrt(1 - r2), la = Math.asin(clamp(Z * sl + Y * cl, -1, 1)) / RAD, lo = lon + Math.atan2(X, Z * cl - Y * sl) / RAD, gx = ((Math.floor((lo + 180) * 4) % GW) + GW) % GW, gy = clamp((90 - la) * 4 | 0, 0, GH - 1), q = gy * GW + gx, id = grid[q], sh = r2 > .8 ? .82 : 1;
    const k = !id ? [63, 147, 207] : isDone(q, id) ? on[h2(gx >> 1, gy >> 1) * 3 | 0] : land(id); D[o] = 0xff000000 | k[2] * sh << 16 | (k[1] * sh & 255) << 8 | k[0] * sh;
  }
  c.putImageData(gi, 0, 0); x.drawImage(gc, x0, y0, n * S, m * S);
}
}
