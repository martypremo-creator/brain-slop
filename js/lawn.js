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
const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const GR = [[111, 200, 78], [99, 187, 68], [123, 210, 88]], hex = c => `rgb(${c})`;

GAMES.lawn = { title: 'Lawn, the Whole Planet', blurb: 'Start with one square foot of grass. Do not stop.', accent: '#7bcf4a',
  poster(x, w, h, t) {
    world(); x.fillStyle = '#221a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) x.fillRect(h2(i, 1) * w, h2(i, 2) * h, 2, 2);
    globe(x, w / 2, h * .29, w * .4, 20, -100 + t * 9, 89, 74, (q, id) => h2(id, 9) < .5);
  },
  make(sv, api) {
    world();
    const s = Object.assign({ sq: 0, cash: 0, lv: {}, start: null, mark: 0, won: false, t: 0, laps: 0 }, sv?.s);
    let order = null, cum = null, dist = null, left = null, done = new Uint8Array(GW * GH), nd = 0, countries = 0, view = [800, 600], pops = [], shown = 1, zoomR = 3, spin = 0, quiet = true;
    function plan() { // sort every land cell by (wobbly) distance from the first square foot
      const [la, lo] = s.start, sl = Math.sin(la * RAD), cl = Math.cos(la * RAD), ids = []; dist = new Float32Array(GW * GH); left = new Uint32Array(NAMES.length + 1);
      const n = noise(rng(7), GW + 1, GH + 1, 9);
      for (let q = 0; q < grid.length; q++) if (grid[q]) { const j = q / GW | 0, i = q % GW, a = (90 - (j + .5) / 4) * RAD, o = ((i + .5) / 4 - 180 - lo) * RAD, d = Math.acos(clamp(sl * Math.sin(a) + cl * Math.cos(a) * Math.cos(o), -1, 1)); dist[q] = d * (1 + (n(i, j) - .5) * .35); ids.push(q); left[grid[q]]++; }
      ids.sort((a, b) => dist[a] - dist[b]); order = Uint32Array.from(ids); cum = new Float64Array(ids.length); let c = 0; ids.forEach((q, i) => cum[i] = c += rowA[q / GW | 0]);
      nd = 0; countries = 0; done.fill(0); quiet = true; cover(); quiet = false;
    }
    function cover() { if (!order) return; while (nd < order.length && cum[nd] <= s.sq * 1.0000001) { const q = order[nd++]; done[q] = 1; if (!--left[grid[q]]) { countries++; if (!quiet) { api.toast(`${NAMES[grid[q] - 1]} is all lawn now.`); Sfx.blip(660, .15, 'triangle', .1, 0); } } } }
    const rate = () => TIERS.reduce((a, [id], i) => a + lvl(g, id) * RATE[i], 0) * 2 ** lvl(g, 'fert');
    const RATE = TIERS.map((_, i) => 30 ** i / (1 + i * .15)), tap = () => 3 ** lvl(g, 'hand') + rate() * .12;
    function lay(n) { n = Math.min(n, LAND - s.sq); if (n > 0) { s.sq += n; s.cash += n; } }
    const g = { s, ptr: { x: 0, y: 0, down: false },
      shop: [
        { id: 'hand', name: 'Bigger armful', desc: () => `Each tap lays ${fmt(tap())} sq ft.`, base: 12, mul: 7, cur: 'cash', max: 25 },
        { id: 'fert', name: 'Fertilizer', desc: () => 'All helpers work twice as fast.', base: 1500, mul: 36, cur: 'cash', max: 11, show: () => lvl(g, 'roller') > 0 },
        ...TIERS.map(([id, name, d], i) => ({ id, name, desc: () => lvl(g, id) ? `You have ${lvl(g, id)}. ${d}` : d, base: 10 * 32 ** i, mul: 1.155, cur: 'cash', max: 200, show: () => !i || lvl(g, TIERS[i - 1][0]) > 0 })),
      ],
      heat: () => Math.log10(1 + s.sq) / 15,
      hud: () => s.start ? [`${fmt(s.sq)} sq ft`, `${fmt(rate())} a second`, s.sq / LAND < 1e-4 ? '0% of all land' : `${(s.sq / LAND * 100).toFixed(2)}% of all land`, ...(countries ? [`${countries} countries`] : [])] : ['Planet Earth'],
      hint: () => !s.start ? 'Tap the land where your first square foot goes.' : s.sq < 25 ? 'Tap anywhere to lay some grass.' : '',
      stats: () => ({ minutes: +(s.t / 60).toFixed(1), landPct: +(s.sq / LAND * 100).toPrecision(3), sqft: Math.floor(s.sq), countries, won: s.won, lv: s.lv }), tools: [],
      down(x, y) {
        if (!s.start) { const [mx, my, k] = flat(view[0], view[1]), i = Math.floor((x - mx) / k), j = Math.floor((y - my) / k); if (i < 0 || j < 0 || i >= GW || j >= GH || !grid[j * GW + i]) return api.toast('That is water. Grass hates that.');
          s.start = [90 - (j + .5) / 4, (i + .5) / 4 - 180]; s.sq = 1; s.cash = 1; plan(); api.toast(`One square foot of ${NAMES[grid[j * GW + i] - 1]}.`); Sfx.tune([440, 660]); return; }
        const n = tap(); lay(n); if (pops.length < 30) pops.push([x, y, 0, '+' + fmt(n)]); Sfx.blip(260 + Math.random() * 120, .06, 'triangle', .09, .02);
      },
      step(dt) {
        if (!s.start) return; s.t += dt; lay(rate() * dt); cover();
        while (s.mark < MARKS.length && s.sq >= MARKS[s.mark][0]) api.toast(`That is ${MARKS[s.mark++][1]} of grass.`);
        for (let i = pops.length; i--;) if ((pops[i][2] += dt) > .8) pops.splice(i, 1);
        shown += (s.sq - shown) * Math.min(1, dt * 6); spin += dt;
        if (s.sq >= LAND * .9999999 && !s.won) { s.won = true; Sfx.tune([523, 659, 784, 1047, 1319]); api.win('The whole planet is lawn!', 'Every bit of land on Earth. Now somebody has to mow it.'); }
      },
      draw(x, w, h) {
        view = [w, h]; x.imageSmoothingEnabled = false;
        if (!s.start) { x.fillStyle = '#3f93cf'; x.fillRect(0, 0, w, h); const [mx, my, k] = flat(w, h); x.drawImage(flatMap(), mx, my, GW * k, GH * k); return; }
        if (nd < 60) ground(x, w, h); else {
          x.fillStyle = '#221a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (let i = 0; i < 90; i++) x.fillRect(h2(i, 1) * w, h2(i, 2) * h, 2, 2);
          const a = Math.min(1.5708, dist[order[nd - 1]] * 1.7), base = Math.min(w, h - 60) * .47, R = base / Math.sin(a), away = clamp((a - 1.2) / .37, 0, 1);
          globe(x, w / 2, h / 2 + 18, R, s.start[0] * (1 - away * .7), s.start[1] + spin * 9 * away, w, h, q => done[q]);
        }
        x.textAlign = 'center'; x.font = '800 22px Sniglet, sans-serif'; x.lineWidth = 6; x.lineJoin = 'round'; x.strokeStyle = '#2b1a10'; x.fillStyle = '#fff'; for (const p of pops) { x.globalAlpha = 1 - p[2]; x.strokeText(p[3], p[0], p[1] - p[2] * 60); x.fillText(p[3], p[0], p[1] - p[2] * 60); } x.globalAlpha = 1;
      },
      save: () => ({ s }),
      bot() { if (!s.start) { s.start = [39.7, -105]; s.sq = s.cash = 1; plan(); } g.bt = (g.bt || 0) + 1; if (g.bt % 2) g.down(300, 300); },
    };
    // Close up: made-up ground, one tile per u x u feet, so every square foot is really counted.
    function ground(x, w, h) {
      const rf = Math.sqrt(shown / Math.PI) + 1.2; zoomR += (rf * 1.55 - zoomR) * .06; const k = Math.min(w, h) / 2 / zoomR; let u = 1; while (u * k < 13) u *= 2;
      const T = u * k, cx = w / 2, cy = h / 2 + 10, nx = Math.ceil(w / 2 / T) + 1, ny = Math.ceil(h / 2 / T) + 1, L = Math.log2(u);
      const rr = Math.sqrt(s.sq / Math.PI) / u; x.fillStyle = '#c99a62'; x.fillRect(0, 0, w, h);
      for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
        const v = h2(i + L * 77, j), d = Math.hypot(i, j) + (v - .5) * .9 * Math.min(1, rr / 3), X = Math.round(cx + (i - .5) * T), Y = Math.round(cy + (j - .5) * T), q = Math.ceil(T);
        if (u === 1 && rr < 4 ? rank(i, j) < s.sq : d < rr) { x.fillStyle = hex(GR[v * 3 | 0]); x.fillRect(X, Y, q, q); x.fillStyle = '#4b8f2b'; x.fillRect(X + T * v * .7, Y + T * .3, T * .1, T * .3); x.fillRect(X + T * (.9 - v * .6), Y + T * .55, T * .1, T * .25); if (v > .985) { x.fillStyle = '#fff'; x.fillRect(X + T * .4, Y + T * .4, T * .25, T * .25); } }
        else { if (v < .3) { x.fillStyle = v < .15 ? '#bd8d55' : '#d4a86f'; x.fillRect(X, Y, q, q); }
          if (L < 5 ? v > .985 : 0) { x.fillStyle = '#8d867c'; x.fillRect(X + T * .2, Y + T * .3, T * .6, T * .5); }
          if (L >= 5 && L < 10 && v > .93) put(x, 'house', X + T / 2, Y + T / 2, T / 15);
          if (L >= 10) { if ((i + 400) % 9 === 0 || (j + 400) % 7 === 0) { x.fillStyle = '#8d867c'; x.fillRect(X, Y, q, q); } else if (v > .8) { x.fillStyle = v > .9 ? '#e8e0d0' : '#a8483a'; x.fillRect(X + T * .15, Y + T * .15, T * .7, T * .7); } } }
      }
    }
    const rk = (() => { const c = []; for (let j = -5; j < 6; j++) for (let i = -5; i < 6; i++) c.push([i * i + j * j + h2(i, j) * .5 + (i || j ? .1 : -1), i, j]); c.sort((a, b) => a[0] - b[0]); const m = {}; c.forEach((q, n) => m[q[1] + ',' + q[2]] = n); return m; })();
    const rank = (i, j) => rk[i + ',' + j] ?? 1e9;
    if (s.start) { shown = s.sq; zoomR = Math.sqrt(s.sq / Math.PI) * 1.6 + 2; plan(); }
    return g;
  } };

const flat = (w, h) => { const k = Math.min(w / GW, (h - 60) / GH); return [(w - GW * k) / 2, (h - GH * k) / 2 + 20, k]; };
const land = id => { const v = h2(id, 5); return [214 + v * 30, 168 + v * 36, 104 + h2(id, 6) * 34]; };
let fm; function flatMap() { if (fm) return fm; fm = document.createElement('canvas'); fm.width = GW; fm.height = GH; const x = fm.getContext('2d'), im = x.createImageData(GW, GH); for (let q = 0; q < grid.length; q++) { const c = grid[q] ? land(grid[q]) : [63, 147, 207]; im.data.set([c[0], c[1], c[2], 255], q * 4); } x.putImageData(im, 0, 0); return fm; }
let gc, gi; // Orthographic globe, drawn as chunky pixels: the look is on purpose and it keeps phones happy.
function globe(x, cx, cy, R, lat, lon, w, h, isDone) {
  const P = w > 200 ? 3 : 1, S = P === 1 ? R / 60 : P, n = Math.ceil((P === 1 ? R * 2 : w) / S), m = Math.ceil((P === 1 ? R * 2 : h) / S), x0 = P === 1 ? cx - R : 0, y0 = P === 1 ? cy - R : 0;
  gc ??= document.createElement('canvas'); if (gc.width !== n || gc.height !== m) { gc.width = n; gc.height = m; gi = null; } const c = gc.getContext('2d'); gi ??= c.createImageData(n, m); const D = new Uint32Array(gi.data.buffer), sl = Math.sin(lat * RAD), cl = Math.cos(lat * RAD);
  for (let j = 0, o = 0; j < m; j++) for (let i = 0; i < n; i++, o++) {
    const X = (x0 + (i + .5) * S - cx) / R, Y = -(y0 + (j + .5) * S - cy) / R, r2 = X * X + Y * Y; if (r2 > 1) { D[o] = r2 < 1.03 ? 0x66f5d68f : 0; continue; }
    const Z = Math.sqrt(1 - r2), la = Math.asin(clamp(Z * sl + Y * cl, -1, 1)) / RAD, lo = lon + Math.atan2(X, Z * cl - Y * sl) / RAD, gx = ((Math.floor((lo + 180) * 4) % GW) + GW) % GW, gy = clamp((90 - la) * 4 | 0, 0, GH - 1), q = gy * GW + gx, id = grid[q], sh = r2 > .8 ? .82 : 1;
    const k = !id ? [63, 147, 207] : isDone(q, id) ? GR[h2(gx >> 1, gy >> 1) * 3 | 0] : land(id); D[o] = 0xff000000 | k[2] * sh << 16 | (k[1] * sh & 255) << 8 | k[0] * sh;
  }
  c.putImageData(gi, 0, 0); x.drawImage(gc, x0, y0, n * S, m * S);
}
}
