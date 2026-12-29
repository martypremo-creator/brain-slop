// Turf the Planet: grass over all the land on Earth. Each seed spreads in a chain, and where you plant it matters.
{
const RAD = Math.PI / 180, TOTAL = 400000, GAP = Math.sqrt(4 * Math.PI / TOTAL); // GAP: average space between patches, in radians
const SOIL = 0, PUFF = 1, RIVER = 2, FROZEN = 3, CLOVER = 4, MARK = 5, DRY = 6;
// Atlas order. The shader below uses these positions.
const ATLAS = ['clod', 'puff', 'pool', 'frost', 'clover', 'tuft1', 'tuft2', 'flower', 'cut', 'sand', 'stones', 'weeds'];
// Soil changes color from region to region: red, dark, pale. The shader has the same sum.
const tint = ([x, y, z]) => { const a = Math.sin(x * 6 + Math.sin(z * 5 + y * 3) * 2), b = Math.sin(z * 9 + Math.sin(x * 7 - y * 5) * 1.7); return [1 + a * .1 + b * .13, 1 - a * .07 + b * .13, 1 - a * .16 + b * .12]; };
const SPOTS = [[48.86, 2.29, 'tower'], [29.98, 31.13, 'pyramid'], [40.69, -74.04, 'statue'], [51.5, -.12, 'clock'], [-33.86, 151.21, 'opera'], [-22.95, -43.21, 'statue'], [27.17, 78.04, 'temple'], [40.43, 116.57, 'wall'], [35.36, 138.73, 'peak'], [27.99, 86.93, 'peak'], [-3.07, 37.35, 'peak'], [-13.16, -72.55, 'wall'], [37.8, -122.3, 'tower'], [57.3, -4.45, 'monster'], [-25.34, 131.04, 'rock'], [-89.3, 0, 'penguin'], [16.77, -3.01, 'temple'],
  [44, -92, 'gnomeA'], [56, 78, 'gnomeA'], [8, 22, 'gnomeB'], [-18, 126, 'gnomeB'], [-7, -56, 'gnomeC'], [63, 112, 'gnomeC'], [-20, 25, 'gnomeD'], [67, -150, 'gnomeD']];
const GAT = [.0008, .004, .015, .05, .13, .28, .5, .75, .97];
// There are no words in the story. Some ground will not take grass. It looks like any other ground until the
// grass gets there, and the shapes only add up from a long way off.
const arc = (a, b, c, d) => Math.acos(clamp(dot(dirOf(a, b), dirOf(c, d)), -1, 1)) / RAD;
function marked(la, lo) {
  const r = arc(la, lo, 46, -101); if ((Math.abs(r - 12) < .7 || Math.abs(r - 8.6) < .7) && !(lo > -97 && la > 51)) return true;
  if (la > 50 && la < 72 && lo > 62 && lo < 128) { const x = (lo - 62) / 66, k = (la - 51 - x * 7) / 2.7, q = Math.floor(k), f = k - q; if (q >= 0 && q < 5 && f < .42 && x > [.14, 0, .05, 0, .2][q] && x < [.86, 1, .95, 1, .78][q]) return true; }
  if (la < 27 && la > -31) { const x = lo - 20 - (la + 2) * .12; if ((Math.abs(x - 2.6) < .75 || Math.abs(x + 2.6) < .75) && ((la + 40) % 3.4) < 2.4) return true; }
  if (la < -12 && la > -36 && lo > 114 && lo < 151) { const k = (la + 12 + (lo - 114) * .1) / -2.9, q = Math.floor(k), f = k - q; if (q > 0 && q < 7 && f < .4) return true; }
  if (lo > -74 && lo < -40 && la > -24 && la < 4) { const d = arc(la, lo, -10, -56), a = Math.atan2(la + 10, lo + 56); if (Math.abs(d - 11) < .7 || (d < 11 && Math.abs(Math.sin(a * 1.5 + .4)) < 1.1 / (d + .8))) return true; }
  return false;
}
const DESERTS = [[23, 5, 13, 30], [21, 46, 8, 13], [42, 105, 6, 15], [-25, 132, 9, 15], [-23, -69, 9, 3], [35, -113, 7, 7], [-23, 18, 7, 6], [40, 60, 7, 11]];
Object.assign(SPR, {
  stones: ['........', '........', '...gg...', '..ggGg..', '..gGGG..', '.tb...g.', '.bbB.gGG', '..BBBB..'], weeds: ['........', '.c....c.', '..c.c.c.', '.c.cc.c.', '..cccc..', '..tccb..', '.bbbBBb.', '..BBBB..'],
  clod: ['........', '........', '........', '...t....', '..tbb...', '.tbbbBt.', '.bbbBBb.', '..BBBB..'], sand: ['........', '........', '........', '........', '..cc....', '.cttcc..', 'cttttttc', '.tttttt.'],
  puff: ['..www...', '.wswsw..', 'wwswsww.', '.wswsw..', '..www...', '...n....', '...n.n..', '...nn...'], pool: ['........', '........', '..uuu...', '.uuuuuu.', 'uusuuuuu', 'uuuussuu', '.uuuuuu.', '..uuuu..'],
  frost: ['........', '...w....', '..wsw...', '..wssw..', '.wssssw.', '.wswssw.', 'wsssswsw', '.wwwwww.'], clover: ['..yy.yy.', '.yyyyyyy', '..yyyyy.', '.yyyyyyy', '..yyNyy.', '....N...', '...NN...', '...N....'],
  tuft1: ['...n....', '.n.n..n.', '.n.nn.n.', 'nn.nn.n.', 'nnnnnnnn', 'nNnnNnnN', 'NNNnNNNN', '.NNNNNN.'], tuft2: ['.....n..', '..n..n..', 'n.nn.n.n', 'n.nnnnnn', 'nnnnnnnn', 'nnNnnNnn', 'NNNNnNNN', '.NNNNNN.'], flower: ['..pp....', '.pypp.n.', '..pp..n.', 'n..n.nn.', 'nn.nnnnn', 'nnnnnNnn', 'NNnNNNNN', '.NNNNNN.'],
  cut: ['........', '........', '........', '........', '.c..c..c', '.t..t..t', 'cttcttct', '.tttttt.'],
  fluff: ['..w.w..', '.wwsww.', 'wwswsww', '.wwsww.', '..www..', '...n...', '...n...'], sod: ['nnnnn', 'NnNnN', 'bbbbb'],
  gnomeA: ['...g...', '..ggg..', '.ggggg.', 'ggggggg', '.sksks.', '.sssss.', '..sss..', '.ggggg.', 'ggggggg', 'ggggggg', '.GG.GG.'], gnomeB: ['.......', '..g....', '.ggg...', '.ggggg.', '.sksks.', '.sss.s.', '..sss..', '.ggggg.', '.gggggg', '.gggggg', '.GG.GG.'], gnomeC: ['...s...', '.ggsgg.', 'gggGggg', 'ggggggg', '.GG.GG.'], gnomeD: ['...........', '..ggg...gG.', 'gggggss.ggG', 'ggggsskgggG', 'gggggss.ggG', '..ggg...gG.'],
  seed: ['..y..', '.yyy.', '.yYy.', '.yyY.', '.YYY.', '..Y..'],
  tower: ['...g...', '...g...', '..ggg..', '..g.g..', '..ggg..', '.gg.gg.', '.ggggg.', 'gg...gg', 'g.....g'], pyramid: ['....y....', '...yyY...', '..yyyYY..', '.yyyyyYY.', 'yyyyyyYYY'],
  statue: ['.y..n..', '.n.nnn.', '.n..n..', '.nnnnn.', '...nnn.', '...nnn.', '...nnn.', '..nnnnn', '..ggggg'], clock: ['..Y..', '.YYY.', 'ttttt', 'twwwt', 'twkwt', 'twwwt', 'ttttt', 'tbtbt', 'tbtbt', 'ttttt'],
  opera: ['....w.....', '.w..ww..w.', '.ww.www.ww', '.wwwwwwwww', 'wwwwwwwwww', 'gggggggggg'], temple: ['....y....', '...www...', '..wwwww..', '..wwwww..', 'w.wwkww.w', 'w.wkkkw.w', 'wwwkkkwww'],
  wall: ['g.g.g.g.g.', 'gggggggggg', 'gGggGggGgg', 'gggggggggg', 'ggGggGggGg'], peak: ['....w....', '...www...', '..wwwww..', '..gwgwg..', '.ggggggg.', 'ggggggggg'],
  monster: ['.nn.......', 'nknn......', '..nn..nn..', '..nn.nnnn.', '..nnnnnnnn', 'uuuuuuuuuu'], rock: ['...rrrrr..', '.rrRrrRrr.', 'rrrRrrRrrr', 'RRRRRRRRRR'], penguin: ['..kkk..', '.kwkwk.', '.kkykk.', '.kwwwk.', 'kkwwwkk', '.kwwwk.', '..y.y..'] });
Music.SONGS.planet = { bpm: 88, root: 52, ch: [0, 7, 9, 5], sc: [0, 2, 4, 7, 9], lead: 'sine', seed: 71, amb: true };
const dirOf = (la, lo) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.sin(la * RAD), -Math.cos(la * RAD) * Math.sin(lo * RAD)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const between = (a, b, t) => { const w = Math.acos(clamp(dot(a, b), -1, 1)); if (w < 1e-5) return b; const s = Math.sin(w), p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s; return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q]; };

// Kernel positions never change, so they are built once.
const icy = (la, lo) => la < -60 || la > (lo > -10 && lo < 50 ? 74 : lo > -58 && lo < -10 ? (la > 66.6 || lo < -26 ? 59.5 : 99) : 66.5 + 2 * Math.sin(lo * .13));
// Real lakes and rivers, from Natural Earth.
let lakeG = null; function lakes() { if (lakeG) return lakeG; lakeG = new Uint8Array(1440 * 720); const b = atob(WATER.lakes); let i = 0, on = 0, m = 0, k = 0; for (let q = 0; q < b.length; q++) { const c = b.charCodeAt(q); m |= (c & 127) << k; if (c & 128) { k += 7; continue; } if (on) lakeG.fill(1, i, i + m); i += m; on ^= 1; m = k = 0; } return lakeG; }
let K = null; const HS = 104, HC = .02, hk = v => ((v + 1.04) / HC | 0);
function kernels() {
  if (K) return K; const land = landGrid(), lake = lakes(), P = [], ctry = [], old = []; let lands = 0; for (let i = 0; i < TOTAL; i++) { const y = 1 - 2 * (i + .5) / TOTAL, r = Math.sqrt(1 - y * y), a = i * 2.399963229728653 % 6.283185307, x = Math.cos(a) * r, z = Math.sin(a) * r, la = Math.asin(y) / RAD, lo = Math.atan2(-z, x) / RAD, cell = clamp((90 - la) * 4 | 0, 0, 719) * 1440 + clamp((lo + 180) * 4 | 0, 0, 1439), id = land[cell]; if (id) lands++; if (id && !lake[cell]) { old.push(lands - 1); const j = i * .7548776662; P.push(x, y, z); ctry.push(id); } }
  const n = ctry.length, p = new Float32Array(P), kind = new Uint8Array(n), skin = new Float32Array(n), head = new Int32Array(HS ** 3).fill(-1), next = new Int32Array(n), r = rng(2027), size = new Uint32Array(256), nw = noise(r, 361, 181, 4), np = noise(r, 361, 181, 5);
  for (let i = 0; i < n; i++) { const q = r(), la = Math.asin(p[i * 3 + 1]) / RAD, lo = Math.atan2(-p[i * 3 + 2], p[i * 3]) / RAD, X = lo + 180, Y = 90 - la;
    const ice = icy(la, lo), dry = DESERTS.some(d => ((la - d[0]) / d[2]) ** 2 + ((lo - d[1]) / d[3]) ** 2 < .75 + nw(X, Y) * .5);
    kind[i] = marked(la, lo) ? MARK : ice ? (q < .012 ? PUFF : FROZEN) : q < .002 ? CLOVER : q < (np(X, Y) > .66 ? .09 : .006) ? PUFF : dry ? DRY : SOIL; // puffballs grow in thickets
    skin[i] = kind[i] !== MARK ? kind[i] : ice ? 5.2 : dry ? 5.1 : 5; size[ctry[i]]++; const h = (hk(p[i * 3]) * HS + hk(p[i * 3 + 1])) * HS + hk(p[i * 3 + 2]); next[i] = head[h]; head[h] = i; }
  // Lay each river along the nearest patches.
  const wet = (la, lo, max) => { const v = dirOf(la, lo); let b = -1, bd = max * max; const X = hk(v[0]), Y = hk(v[1]), Z = hk(v[2]); for (let x = X - 1; x < X + 2; x++) for (let y = Y - 1; y < Y + 2; y++) for (let z = Z - 1; z < Z + 2; z++) for (let i = head[(x * HS + y) * HS + z] ?? -1; i >= 0; i = next[i]) { const d = (p[i * 3] - v[0]) ** 2 + (p[i * 3 + 1] - v[1]) ** 2 + (p[i * 3 + 2] - v[2]) ** 2; if (d < bd) { bd = d; b = i; } } if (b >= 0 && kind[b] !== MARK) skin[b] = kind[b] = RIVER; };
  for (const q of WATER.rivers) { let x = q[0] / 10, y = q[1] / 10; for (let i = 2; i < q.length; i += 2) { const a = q[i] / 10, b = q[i + 1] / 10, m = Math.max(1, Math.ceil(Math.hypot(a * Math.cos(y * RAD), b) / .1)); for (let j = 1; j <= m; j++) wet(y + b * j / m, x + a * j / m, GAP * .8); x += a; y += b; } }
  for (let i = 0; i < WATER.ponds.length; i += 2) wet(WATER.ponds[i + 1] / 10, WATER.ponds[i] / 10, GAP);
  return K = { n, p, old, lands, skin, kind, head, next, ctry, size };
}

GAMES.planet = { title: 'Seed the Planet', blurb: 'The first try at the big one. Seeds that spread in chains.', accent: '#7bcf4a',
  poster(x, w, h, t) {
    x.fillStyle = '#191338'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff3d0'; for (let i = 0; i < 90; i++) x.fillRect((i * 7919 % 997) / 997 * w, (i * 104729 % 991) / 991 * h, 2, 2); const R = Math.min(h * .43, w * .4), cx = w > 640 ? w * .68 : w / 2, cy = w > 640 ? h * .5 : h * .36;
    x.fillStyle = '#6fb7e055'; x.beginPath(); x.arc(cx, cy, R * 1.05, 0, 7); x.fill(); globeArt(x, cx, cy, R, 18, -95 + t * 8);
  },
  make(sv, api) {
    const D = kernels(), { n, p, old, lands, skin, kind, head, next, ctry, size } = D, s = Object.assign({ coins: 0, lv: {}, start: null, popped: 0, best: 0, taps: 0, spots: [], gus: 0, marks: 0, rumble: 0, cycle: 0, won: false, t: 0 }, sv?.s);
    const state = new Uint8Array(n), hp = new Uint8Array(n), popAt = new Float32Array(n).fill(1e9), left = size.slice(), alive = new Int32Array(n), slot = new Int32Array(n); let nAlive = 0, countries = 0;
    const at = i => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
    function near(v, r, f) { const x0 = hk(v[0] - r), x1 = hk(v[0] + r), y0 = hk(v[1] - r), y1 = hk(v[1] + r), z0 = hk(v[2] - r), z1 = hk(v[2] + r), r2 = r * r; for (let x = Math.max(0, x0); x <= x1 && x < HS; x++) for (let y = Math.max(0, y0); y <= y1 && y < HS; y++) for (let z = Math.max(0, z0); z <= z1 && z < HS; z++) for (let i = head[(x * HS + y) * HS + z]; i >= 0; i = next[i]) { if (state[i] > 1) continue; const a = p[i * 3] - v[0], b = p[i * 3 + 1] - v[1], c = p[i * 3 + 2] - v[2], d = a * a + b * b + c * c; if (d <= r2) f(i, d); } }
    const closest = (v, max = .5) => { for (let r = GAP * 1.5; r < max; r *= 2.2) { let b = -1, bd = 9; near(v, r, (i, d) => { if (d < bd && i !== gusAt) { bd = d; b = i; } }); if (b >= 0) return b; } return -1; };
    const kill = i => { const k = slot[i], q = alive[--nAlive]; alive[k] = q; slot[q] = k; };
    for (let i = 0; i < n; i++) { alive[i] = i; slot[i] = i; hp[i] = kind[i] === FROZEN ? 2 : 1; } nAlive = n;
    if (sv?.mask) { const b = atob(sv.mask); for (let i = 0; i < n; i++) if (b.charCodeAt(old[i] >> 3) >> (old[i] & 7) & 1) { state[i] = 2; popAt[i] = -9; kill(i); if (!--left[ctry[i]]) countries++; } } s.popped = n - nAlive;

    // Things worth finding each stand on one particular patch.
    const spots = SPOTS.map(([la, lo, sp], k) => { const v = dirOf(la, lo); let b = 0, bd = -2; for (let i = 0; i < n; i++) { const d = p[i * 3] * v[0] + p[i * 3 + 1] * v[1] + p[i * 3 + 2] * v[2]; if (d > bd && kind[i] !== MARK) { bd = d; b = i; } } return { sp, k, i: b, v: at(b) }; }), spotOf = new Map(spots.map(q => [q.i, q]));
    // One dandelion clock drifts off whenever the grass gets close. It is always the last thing left.
    let gusAt = -1, gusPath = null, gusHop = null;
    function route() { const v = dirOf(...s.start), o = Array.from({ length: n }, (_, i) => i).filter(i => kind[i] === SOIL && !spotOf.has(i)), d = o.map(i => p[i * 3] * v[0] + p[i * 3 + 1] * v[1] + p[i * 3 + 2] * v[2]), ix = o.map((_, k) => k).sort((a, b) => d[b] - d[a]); gusPath = GAT.map(f => o[ix[Math.min(ix.length - 1, f * ix.length | 0)]]); placeGus(); }
    function placeGus() { const i = gusPath[Math.min(s.gus, GAT.length - 1)]; gusAt = i; if (state[i]) { gusAt = -1; for (let k = 0; k < nAlive && gusAt < 0; k++) { const q = alive[(k * 7919 + 13) % nAlive]; if (!state[q] && kind[q] !== MARK) gusAt = q; } if (gusAt < 0) for (let k = 0; k < nAlive; k++) if (!state[alive[k]]) gusAt = alive[k]; } }
    function meetGus() {
      if (nAlive > 1) { if (gusHop) return; const from = at(gusAt); s.gus++; placeGus(); if (gusAt >= 0) gusHop = { a: from, b: at(gusAt), t: 0 }; Sfx.tune([659, 784, 988]); }
      else { const i = gusAt; gusAt = -1; state[i] = 1; pop(i, 0); }
    }

    const crew = () => 2 + lvl(g, 'kid'), heatN = () => 4 + lvl(g, 'heat'), range = () => GAP * (1.55 + .11 * lvl(g, 'fling')), bitsN = () => 3 + lvl(g, 'bits'), val = () => 1.3 ** lvl(g, 'butter') * (1 + (s.cycle || 0)), maxM = () => 3 + lvl(g, 'match'), wait = () => 2.6 * .87 ** lvl(g, 'quick');
    let matches = 3, mT = 0, chain = 0, chainT = 0, now = 0, tm = 0, flag = null, kids = [], guns = 0, dread = 0, jolt = 0, dim = 0, end = 0, glasses = false; const rise = new Map();
    // Growth lands in coarse time slots, which is quicker than a sorted queue and sounds the same.
    const SL = 128, slots = Array.from({ length: SL }, () => []); let slotI = 0, slotT = 0; const later = (i, e, d) => { state[i] = 1; slots[(slotI + Math.min(SL - 1, Math.max(1, d / .02 | 0))) % SL].push(i, e); };
    const bits = []; const fly = (a, b, d, big) => { if (bits.length < 1500) bits.push([a, b, 0, d, big]); };
    function heat(i, e, d) { if (state[i]) return; if (i === gusAt) return meetGus(); if (hp[i] > 1) { hp[i]--; aKind[i] = SOIL; kDirty = true; return; } later(i, e, d); }
    function pop(i, e) {
      state[i] = 2; popAt[i] = tm; dirty = true; kill(i); s.popped++; chain++; chainT = 0; if (chain > s.best) s.best = chain; const k = kind[i], v = val() * [1, 2, 1.5, 2, 40, 0, 1.5][k] * (1 + Math.min(chain, 500) / 500); s.coins += v; const a = at(i);
      if (k === MARK) { if (++s.marks === 1) { jolt = 1.5; Sfx.motor(1.2, .1); } dread = 7; if (Math.random() < .2) Sfx.blip(62 + Math.random() * 20, .3, 'sawtooth', .025, .12); }
      else if (Math.random() < 30 / (30 + lately)) Sfx.blip(260 * 2 ** ([0, 2, 4, 7, 9][Math.random() * 5 | 0] / 12) * (1 + Math.min(chain, 200) / 200), .09, 'triangle', .05, .025);
      lately += 1; if (k === CLOVER) { Sfx.tune([880, 1175]); api.toast(`Golden clover! +${fmt(v)}`); }
      const sp = spotOf.get(i); if (sp && !s.spots.includes(sp.k)) { s.spots.push(sp.k); const b = val() * 40 * heatN(); s.coins += b; rise.set(sp.k, now); if (sp.sp.startsWith('gnome')) { dread = 9; Sfx.tune([220, 208, 165]); } else Sfx.tune([440, 660, 880]); api.toast(`+${fmt(b)}`); }
      if (!--left[ctry[i]]) { countries++; const b = val() * 30 + size[ctry[i]] * val() * .3; s.coins += b; api.toast(`${WORLD.names[ctry[i] - 1]} +${fmt(b)}`); }
      // What the ground does to a chain: rivers carry it, sand drinks it, puffballs throw it over the horizon.
      if (k === RIVER) e += .75; if (k === DRY) e -= 1; if (k === MARK) e -= 2; if (k === PUFF && e > 1) rocket(a, Math.max(1, e - 3));
      if (e < 1) return; const c = []; near(a, range(), j => { if (!state[j]) c.push(j); });
      for (let q = bitsN(); q-- && c.length;) { if (Math.random() > .8) continue; let x = Math.random() * c.length | 0; if (k === RIVER) for (let z = 0; z < 4 && kind[c[x]] !== RIVER; z++) x = Math.random() * c.length | 0; const j = c[x]; c[x] = c[c.length - 1]; c.pop(); const d = .08 + Math.random() * .12; fly(a, at(j), d, 0); heat(j, e - 1, d); }
    }
    function rocket(a, e, to) { // long arcs that ignore the sea
      let b = to; if (!b) { const t = norm(cross(a, norm([Math.random() - .5, Math.random() - .5, Math.random() - .5]))), r = .06 + Math.random() * .16; b = norm([a[0] * Math.cos(r) + t[0] * Math.sin(r), a[1] * Math.cos(r) + t[1] * Math.sin(r), a[2] * Math.cos(r) + t[2] * Math.sin(r)]); }
      const d = .5 + Math.acos(clamp(dot(a, b), -1, 1)) * 1.1; if (rockets.length < 200) rockets.push({ a, b, t: 0, d: to ? d * 2 : d, e, plane: !!to }); }
    const rockets = []; let lately = 0;
    const strike = (i, e) => { if (i < 0) return; chain = chainT > .5 ? 0 : chain; if (i === gusAt) return meetGus(); hp[i] = 1; heat(i, e, .03); };

    const g = { s, ptr: { x: 0, y: 0, down: false },
      shop: [
        { id: 'heat', name: 'Stronger seed', desc: () => `Each seed spreads ${heatN()} steps.`, base: 60, mul: 3.1, cur: 'coins', max: 26 },
        { id: 'fling', name: 'Longer roots', desc: () => 'Every step reaches further.', base: 50, mul: 3.7, cur: 'coins', max: 12 },
        { id: 'butter', name: 'Compost', desc: () => 'Each patch pays 30% more.', base: 80, mul: 3, cur: 'coins', max: 30 },
        { id: 'match', name: 'Seed pouch', desc: () => `Hold ${maxM()} seeds at once.`, base: 150, mul: 4.5, cur: 'coins', max: 7 },
        { id: 'quick', name: 'Quick hands', desc: () => `A new seed every ${wait().toFixed(1)} seconds.`, base: 120, mul: 3.4, cur: 'coins', max: 9 },
        { id: 'kid', name: 'Neighbor kid', desc: () => `You have ${crew()}. Each one works the yard where you hired them.`, base: 200, mul: 1.9, cur: 'coins', max: 24 },
        { id: 'bits', name: 'Thicker growth', desc: () => `Each patch spreads to ${bitsN()} more.`, base: 1500, mul: 20, cur: 'coins', max: 4 },
        { id: 'gun', name: 'Crop duster', desc: () => 'Seeds a bare patch somewhere far away.', base: 20000, mul: 3, cur: 'coins', max: 16, show: () => s.popped > 1500 },
        { id: 'glass', name: 'Old glasses', desc: () => 'Left in the grass. Press G to wear them.', base: 60000, mul: 1, cur: 'coins', max: 1, show: () => s.popped > n * .25, on: () => { glasses = true; } },
      ],
      drag(dx, dy) { spin(dx, dy); cam.dx = cam.dx * .4 + dx * .6; cam.dy = cam.dy * .4 + dy * .6; goal = anchor = null; dragT = .06; },
      key(k) { if (k === 'g' && lvl(g, 'glass')) glasses = !glasses; },
      dark: () => dread > 0 || end > 0,
      heat: () => .15 + s.popped / n * .8 + Math.min(.4, lately / 300),
      hud: () => s.start ? [`${fmt(s.coins)} coins`, `${(n - s.popped).toLocaleString('en-US')} patches to go`, `${(s.popped / n * 100).toFixed(s.popped < n * .1 ? 2 : 1)}% grown`, ...(chain > 5 ? [`Chain ${chain.toLocaleString('en-US')}`] : [])] : [`${n.toLocaleString('en-US')} bare patches`],
      hint: () => !s.start ? 'Spin the Earth, then tap where you want to start.' : s.taps < 2 ? 'Click bare ground to plant. Move with right-drag, left-drag or WASD. Scroll to zoom.' : s.taps < 6 ? 'Rivers carry grass a long way. Puffballs throw it. Sand soaks it up.' : '',
      stats: () => ({ minutes: +(s.t / 60).toFixed(1), popped: s.popped, pct: +(s.popped / n * 100).toFixed(2), countries, found: s.spots.length, marks: s.marks, cycle: s.cycle, bestChain: s.best, won: s.won, lv: s.lv }),
      tools: [['Whole planet', () => { want = 3.1; }], ['Back to the flag', () => { want = .3; if (flag) goal = flag; }]],
      wheel(x, y, d) { const v = under(x, y); anchor = v && { x, y, v }; goal = null; want = clamp((want ?? cam.alt) * (d > 0 ? 1.18 : .85), .1, 3.6); },
      step(dt) {
        now += dt; tm += dt; lately *= Math.exp(-dt * 6); control(dt); if (!s.start) return; s.t += dt;
        if (matches < maxM()) { if ((mT += dt) >= wait()) { mT = 0; matches++; } } else mT = 0;
        slotT += dt; let quota = 5000; while (slotT >= .02) { slotT -= .02; slotI = (slotI + 1) % SL; const q = slots[slotI]; if (!q.length) continue; const w = q.splice(0); for (let k = 0; k < w.length; k += 2) { if (quota-- > 0) pop(w[k], w[k + 1]); else slots[(slotI + 1) % SL].push(w[k], w[k + 1]); } }
        if ((chainT += dt) > 1.3 && chain) { chain = 0; }
        for (let i = bits.length; i--;) if ((bits[i][2] += dt) > bits[i][3]) { bits[i] = bits[bits.length - 1]; bits.pop(); }
        for (let i = rockets.length; i--;) { const r = rockets[i]; if ((r.t += dt) > r.d) { rockets.splice(i, 1); let c = -1, bd = 9; near(r.b, GAP * 3, (q, d) => { if (d < bd && !state[q]) { bd = d; c = q; } }); if (c >= 0) { if (c === gusAt) meetGus(); else { hp[c] = 1; heat(c, r.e, .02); } } } }
        // Each kid belongs to the spot where they were hired. They walk, and never leave that yard.
        const homes = s.homes ||= []; while (homes.length < crew()) homes.push(homes.length < 2 ? dirOf(...s.start) : flag || dirOf(...s.start));
        while (kids.length < crew()) { const q = homes[kids.length]; kids.push({ home: q, a: q, b: null, t: 0, d: 1, i: -1, f: 1, rest: 0 }); }
        for (const k of kids) { if (k.stare > 0) { k.stare -= dt; continue; } if ((k.rest -= dt) > 0) continue;
          if (!k.b) { const c = []; near(k.home, GAP * 6, (i, d) => { if (!state[i] && i !== gusAt) c.push(i); }); if (!c.length) { k.rest = 5; continue; } let b = -1, bd = 9; for (let q = 0; q < 6; q++) { const i = c[Math.random() * c.length | 0], d = Math.acos(clamp(dot(at(i), k.a), -1, 1)); if (d < bd) { bd = d; b = i; } } k.i = b; k.b = at(b); k.t = 0; k.d = Math.max(.6, bd / (GAP * 1.1)); }
          if ((k.t += dt) >= k.d) { k.a = k.b; k.b = null; k.rest = .5; if (kind[k.i] === MARK) k.stare = 14; if (!state[k.i]) heat(k.i, 1, .02); } }
        const G = lvl(g, 'gun'); if (G) { guns += dt * G; while (guns > 9) { guns -= 9; const i = pickAlive(); if (i >= 0) rocket(flag || dirOf(...s.start), Math.max(2, Math.ceil(heatN() * .6)), at(i)); } }
        dread = Math.max(0, dread - dt); jolt = Math.max(0, jolt - dt); dim = Math.max(0, dim - dt);
        const HEARD = [.05, .14, .27, .42, .57, .72, .86, .96]; if (s.rumble < HEARD.length && s.popped > n * HEARD[s.rumble]) { s.rumble++; dim = 6; dread = 9; Sfx.motor(3 + s.rumble * .4, .04 + s.rumble * .022); }
        if (gusHop && (gusHop.t += dt) > 2.6) gusHop = null;
        if (nAlive === 1 && gusAt >= 0 && !s.last) { s.last = 1; goal = at(gusAt); want = .2; }
        if (nAlive === 1 && gusAt < 0 && !state[alive[0]]) gusAt = alive[0];
        if (!nAlive && !s.won) { s.won = true; end = .001; goal = null; kids = []; flag = null; Sfx.tune([523, 659, 784, 1047]); }
        if (end > 0) { const was = end; end += dt; if (was < 1.5) want = 4.4; if (was < 3 && end >= 3) Sfx.motor(9, .3); if (was < 13 && end >= 13) { api.win(`${n.toLocaleString('en-US')} patches`, `${Math.round(s.t / 60)} minutes.`); again(); } }
      },
      draw, save() { const b = new Uint8Array(Math.ceil(lands / 8)); for (let i = 0; i < n; i++) if (state[i] === 2) b[old[i] >> 3] |= 1 << (old[i] & 7); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return { s, mask: btoa(o) }; },
      dispose() { if (gl) { gl.dom.remove(); gl.scene.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); gl.r.dispose(); gl.r.forceContextLoss(); gl = null; } },
      bot() { if (!s.start) begin(39.7, -105); if (matches > 0) { const f = flag || dirOf(...s.start), i = Math.random() < .7 ? closest(f, .6) : pickAlive(); light(i >= 0 ? i : pickAlive()); } },
      peek: () => ({ nAlive, matches, n, cam, gusAt, state, p, kind }), begin: (a, b) => begin(a, b), lightAt: i => light(i),
    };
    const pickAlive = () => { for (let q = 0; q < 20 && nAlive; q++) { const i = alive[Math.random() * nAlive | 0]; if (!state[i] && i !== gusAt) return i; } for (let q = 0; q < nAlive; q++) if (!state[alive[q]] && alive[q] !== gusAt) return alive[q]; return -1; };
    function light(i) { if (i < 0) { if (nAlive === 1 && gusAt >= 0) meetGus(); return; } if (matches <= 0) return Sfx.blip(120, .08, 'triangle', .06); matches--; s.taps++; flag = at(i); strike(i, heatN()); Sfx.blip(520, .08, 'sine', .08, 0); }
    function begin(la, lo) { s.start = [la, lo]; route(); const v = dirOf(la, lo); flag = v; goal = v; want = .24; matches = maxM(); }
    function again() { // it all starts over, and pays a bit better
      Object.assign(s, { coins: 0, lv: lvl(g, 'glass') ? { glass: 1 } : {}, start: null, homes: [], popped: 0, spots: [], gus: 0, marks: 0, rumble: 0, won: false, last: 0, cycle: (s.cycle || 0) + 1, t: 0 });
      state.fill(0); popAt.fill(1e9); left.set(size); countries = 0; nAlive = n; for (let i = 0; i < n; i++) { alive[i] = i; slot[i] = i; hp[i] = kind[i] === FROZEN ? 2 : 1; aKind[i] = skin[i]; } dirty = kDirty = true; end = 0; gusAt = -1; want = 2.6; }

    // Camera: hangs over a point, tilts toward the horizon when low.
    const cam = { v: s.start ? dirOf(...s.start) : dirOf(25, -95), alt: s.start ? 1.4 : 2.6, dx: 0, dy: 0 }; let anchor = null, dragT = 0, want = s.start ? .3 : null, goal = null, was = false, px = 0, py = 0, moved = 0, view = [800, 600], basis = null;
    function control(dt) {
      const P = g.ptr, H = g.held || new Set(), on = (a, b) => H.has(a) || H.has(b) ? 1 : 0, kx = on('a', 'arrowleft') - on('d', 'arrowright'), ky = on('w', 'arrowup') - on('s', 'arrowdown'); if (kx || ky) { goal = anchor = null; cam.dx = cam.dy = 0; spin(kx * dt * 520, ky * dt * 520); } if (H.has('q') || H.has('e')) { anchor = null; want = clamp((want ?? cam.alt) * (1 + (H.has('q') ? 1 : -1) * dt * 1.4), .1, 3.6); }
      if (dragT > 0) { dragT -= dt; was = P.down; return zoom(dt); } if (P.down && !was) { px = P.x; py = P.y; moved = 0; } if (P.down) { const dx = P.x - px, dy = P.y - py; moved += Math.abs(dx) + Math.abs(dy); px = P.x; py = P.y; if (moved > 7) { cam.dx = cam.dx * .4 + dx * .6; cam.dy = cam.dy * .4 + dy * .6; spin(dx, dy); goal = anchor = null; } }
      else { if (was && moved <= 7) click(P.x, P.y); if (Math.abs(cam.dx) + Math.abs(cam.dy) > .1) { spin(cam.dx * dt * 40, cam.dy * dt * 40); cam.dx *= Math.exp(-dt * 4); cam.dy *= Math.exp(-dt * 4); } else if (!s.start) spin(-dt * 14, 0); } was = P.down;
      if (goal) { cam.v = norm(between(cam.v, goal, 1 - Math.exp(-dt * 2.6))); if (dot(cam.v, goal) > .99999) goal = null; } zoom(dt);
    }
    function zoom(dt) { if (want != null) { cam.alt *= Math.exp(Math.log(want / cam.alt) * (1 - Math.exp(-dt * 2.2))); if (Math.abs(cam.alt / want - 1) < .004) want = null;
        if (anchor) { const u = under(anchor.x, anchor.y); if (u) cam.v = norm([0, 1, 2].map(i => cam.v[i] + anchor.v[i] - u[i])); if (want == null) anchor = null; } } // the spot under the cursor stays put
    }
    function frameOf() { const v = cam.v, e = norm(cross([0, 1, 0], v)), nn = cross(v, e), t = clamp(1 - (cam.alt - .12) / 1.3, 0, 1) * .95; return { v, e, n: nn, t }; }
    function spin(dx, dy) { const { v, e, n: N } = frameOf(), k = Math.min(cam.alt, 3.6) * .95 / view[1]; const q = norm([0, 1, 2].map(i => v[i] - e[i] * dx * k + N[i] * dy * k)); if (Math.abs(q[1]) < .995) cam.v = q; else cam.v = norm([0, 1, 2].map(i => v[i] - e[i] * dx * k)); }
    const camPos = () => { const f = frameOf(), c = Math.cos(f.t) * cam.alt, d = Math.sin(f.t) * cam.alt; return { ...f, pos: [0, 1, 2].map(i => f.v[i] * (1 + c) - f.n[i] * d), up: [0, 1, 2].map(i => f.n[i] * Math.cos(f.t) + f.v[i] * Math.sin(f.t)) }; };
    const FOV = 50;
    function setBasis() { const c = camPos(), fw = norm([0, 1, 2].map(i => c.v[i] - c.pos[i])), rt = norm(cross(fw, c.up)); basis = { ...c, fw, rt, uu: cross(rt, fw), f: view[1] / 2 / Math.tan(FOV / 2 * RAD) }; }
    const project = (v, h = 1) => { const b = basis, d = [0, 1, 2].map(i => v[i] * h - b.pos[i]), z = dot(d, b.fw); if (z < .01) return null; if (dot(v, b.pos) < 1 / h - .004) return null; return [view[0] / 2 + dot(d, b.rt) / z * b.f, view[1] / 2 - dot(d, b.uu) / z * b.f, b.f / z]; };
    function under(x, y) { setBasis(); const b = basis, d = norm([0, 1, 2].map(i => b.fw[i] * b.f + b.rt[i] * (x - view[0] / 2) - b.uu[i] * (y - view[1] / 2))), B = dot(b.pos, d), c = dot(b.pos, b.pos) - 1, q = B * B - c; return q < 0 ? null : norm([0, 1, 2].map(i => b.pos[i] + d[i] * (-B - Math.sqrt(q)))); }
    function click(x, y) { const v = under(x, y); if (!v) return; if (!s.start) { let b = -1, bd = 9; near(v, .05, (i, d) => { if (d < bd) { bd = d; b = i; } }); if (b < 0) return api.toast('Grass does not grow on water.'); const a = at(b); begin(Math.asin(a[1]) / RAD, Math.atan2(-a[2], a[0]) / RAD); return; }
      if (gusAt >= 0) { const q = project(at(gusAt), 1.004); if (q && Math.hypot(q[0] - x, q[1] - y) < 26) return meetGus(); }
      let b = -1, bd = 9; near(v, Math.max(GAP * 5, cam.alt * .05), (i, d) => { if (d < bd && !state[i] && i !== gusAt) { bd = d; b = i; } }); if (b < 0) return api.toast('Nothing bare around there.'); light(b); }

    // Three.js draws the ball and the grass. Sprites that walk go on the flat canvas above it.
    let gl = null, dirty = true, kDirty = false; const aKind = new Float32Array(n); for (let i = 0; i < n; i++) aKind[i] = skin[i];
    function setup() {
      const T = THREE, r = new T.WebGLRenderer({ antialias: true }), dom = r.domElement; dom.id = 'gl'; document.getElementById('cv').before(dom); r.setClearColor('#120e2a'); const scene = new T.Scene(), W = new T.Group(); scene.add(W); const c = new T.PerspectiveCamera(FOV, 1, .01, 60);
      const tex = new T.CanvasTexture(earthMap()); tex.magFilter = T.NearestFilter; tex.minFilter = T.LinearFilter; tex.generateMipmaps = false; tex.colorSpace = T.SRGBColorSpace;
      W.add(new T.Mesh(new T.SphereGeometry(1, 160, 100), new T.MeshLambertMaterial({ map: tex }))); const amb = new T.AmbientLight('#ffffff', 1.9); scene.add(amb); const sun = new T.DirectionalLight('#fff3d0', 2.2); scene.add(sun);
      scene.add(new T.Mesh(new T.SphereGeometry(1.07, 80, 50), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, vertexShader: 'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 n,v;void main(){float a=pow(clamp(dot(n,v)*2.6,0.,1.),2.);gl_FragColor=vec4(.55,.82,1.,a*.7);}' })));
      const sg = new T.BufferGeometry(), sp = []; const rr = rng(9); for (let i = 0; i < 900; i++) { const y = rr() * 2 - 1, a = rr() * 6.283, q = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * q * 30, y * 30, Math.sin(a) * q * 30); } sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ color: '#fff3d0', size: 2, sizeAttenuation: false })));
      // One row of 8x8 sprites, in the order of ATLAS.
      const NA = ATLAS.length, at2 = document.createElement('canvas'); at2.width = NA * 8; at2.height = 8; const ax = at2.getContext('2d'); ATLAS.forEach((q, i) => ax.drawImage(sprite(q), i * 8, 0)); const atlas = new T.CanvasTexture(at2); atlas.magFilter = atlas.minFilter = T.NearestFilter; atlas.generateMipmaps = false; atlas.flipY = false;
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(p, 3)); const ap = new T.BufferAttribute(popAt, 1).setUsage(T.DynamicDrawUsage), ak = new T.BufferAttribute(aKind, 1); geo.setAttribute('pop', ap); geo.setAttribute('kind', ak); geo.boundingSphere = new T.Sphere(new T.Vector3(), 2);
      const mat = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, f: { value: 1 }, gap: { value: GAP }, map: { value: atlas }, sun: { value: new T.Vector3(1, 0, 0) }, eye: { value: new T.Vector3() }, ax: { value: new T.Vector3(0, 1, 0) }, mow: { value: 9 }, glass: { value: 0 }, dim: { value: 1 } },
        vertexShader: `attribute float pop,kind;uniform float t,f,gap,glass,dim,mow;uniform vec3 sun,eye,ax;varying float k,l,px,v;varying vec3 tn;
          void main(){float a=t-pop;bool mk=kind>4.5&&kind<5.5,on=a>=0.&&dot(position,ax)<mow,dry=kind>5.5||(kind>5.05&&kind<5.15),ice=kind>5.15&&kind<5.5;float r=fract(sin(dot(position.xz,vec2(12.9898,78.233)))*43758.5453);
          float g=on&&!mk?min(1.,a*4.)*(1.+max(0.,.35-abs(a-.3))*1.4):1.;float s=gap*(on&&!mk?1.75+r*.6:kind==1.||kind==4.?1.5:kind==2.?1.5:1.05)*g;vec3 w=position*(1.+s*.34);vec4 m=modelViewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;px=s*f/-m.z;gl_PointSize=clamp(px,on?2.6:2.,150.);
          k=kind==2.?2.:on?(mk?8.:kind==4.?4.:r>.94?7.:r>.5?5.:6.):dry?9.:ice?3.:mk||kind==0.?(r>.9?11.:r<.08?10.:0.):kind;vec3 q=position;float A=sin(q.x*6.+sin(q.z*5.+q.y*3.)*2.),B=sin(q.z*9.+sin(q.x*7.-q.y*5.)*1.7);tn=k==0.||k>9.5?vec3(1.+A*.1+B*.13,1.-A*.07+B*.13,1.-A*.16+B*.12):k>4.5&&k<7.5?vec3(1.+A*.12,1.+B*.05,1.-A*.1):vec3(1.);v=fract(r*7.3);l=(.62+.5*clamp(dot(position,sun)+.3,0.,1.))*dim;if(mk&&glass>.5){k=20.;l=1.;gl_PointSize=max(gl_PointSize,4.);}
          if(dot(position,eye)<.97)gl_Position=vec4(2.,2.,2.,1.);}`,
        fragmentShader: `uniform sampler2D map;varying float k,l,px,v;varying vec3 tn;
          void main(){vec4 c;if(k>19.){c=vec4(.75,.4,1.,1.);}else if(px<5.){c=k>9.5?vec4(.64,.45,.29,1.):k>8.5?vec4(.88,.74,.5,1.):k>7.5?vec4(.80,.70,.52,1.):k>6.5?vec4(.72,.80,.42,1.):k>4.5?vec4(.36+v*.1,.68+v*.1,.24+v*.06,1.):k>3.5?vec4(1.,.8,.25,1.):k>2.5?vec4(.84,.91,.96,1.):k>1.5?vec4(.27,.6,.88,1.):k>.5?vec4(.95,.95,.92,1.):vec4(.62+v*.06,.43+v*.05,.27+v*.03,1.);}
          else{c=texture2D(map,vec2((k+gl_PointCoord.x)/${NA}.,gl_PointCoord.y));if(c.a<.5)discard;if(k>4.5&&k<7.5)c.rgb*=.86+v*.2;}gl_FragColor=vec4(c.rgb*tn*l,1.);}` });
      W.add(new T.Points(geo, mat));
      // Something out among the stars. It is a little nearer every time you look.
      const M = c => new T.MeshLambertMaterial({ color: c }), big = new T.Group(), box = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); big.add(m); return m; };
      box(2.2, .5, 2.6, '#c9301f', 0, 0, 0); box(1.1, .55, 1.1, '#3a3638', 0, .5, -.2); box(.35, .3, .35, '#8d867c', 0, .9, -.2); for (const x of [-1.2, 1.2]) for (const z of [-1, 1]) { const w = new T.Mesh(new T.CylinderGeometry(.48, .48, .28, 14), M('#1c1a1c')); w.rotation.z = Math.PI / 2; w.position.set(x, -.18, z); big.add(w); } for (const x of [-.85, .85]) { const b = box(.12, 2.6, .12, '#8d867c', x, 1.2, 1.9); b.rotation.x = .75; } box(1.8, .14, .14, '#1c1a1c', 0, 2.13, 2.78);
      const lamps = []; for (const x of [-.6, .6]) { const m = new T.Mesh(new T.CircleGeometry(.2, 16), new T.MeshBasicMaterial({ color: '#fff6c8', side: T.DoubleSide })); m.position.set(x, .05, -1.32); big.add(m); lamps.push(m); } scene.add(big);
      const bg = new T.BufferGeometry(), bp = new T.BufferAttribute(new Float32Array(1700 * 3), 3).setUsage(T.DynamicDrawUsage); bg.setAttribute('position', bp); bg.boundingSphere = new T.Sphere(new T.Vector3(), 3); scene.add(new T.Points(bg, new T.PointsMaterial({ color: '#d8f59a', size: .002, sizeAttenuation: true })));
      gl = { W, amb, big, r, dom, scene, c, ap, ak, mat, bp, bg, sun, w: 0, h: 0 };
    }
    function draw(x, w, h) {
      view = [w, h]; x.clearRect(0, 0, w, h); x.imageSmoothingEnabled = false; if (!gl) { try { setup(); } catch (e) { x.fillStyle = '#fff'; x.font = '800 18px Nunito'; x.textAlign = 'center'; x.fillText('This one needs 3D graphics (WebGL) turned on in your browser.', w / 2, h / 2); return; } }
      if (gl.w !== w || gl.h !== h) { gl.w = w; gl.h = h; gl.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.r.setSize(w, h, false); gl.c.aspect = w / h; gl.c.updateProjectionMatrix(); }
      setBasis(); const b = basis, j = (jolt > 0 ? .012 : end > 6 && end < 11 ? .008 : 0) * Math.min(cam.alt, 2), c = gl.c; c.position.set(b.pos[0] + (Math.random() - .5) * j, b.pos[1] + (Math.random() - .5) * j, b.pos[2] + (Math.random() - .5) * j); c.up.set(...b.up); c.lookAt(...b.v); c.near = Math.max(.004, cam.alt * .08); c.updateProjectionMatrix();
      const L = norm([0, 1, 2].map(i => b.v[i] + b.e[i] * .7 + b.n[i] * .5)); gl.sun.position.set(...L); const U = gl.mat.uniforms; U.sun.value.set(...L); U.eye.value.set(...b.pos); U.t.value = tm; U.f.value = b.f * gl.r.getPixelRatio();
      const lit = (1 - .6 * Math.sin(clamp(dim / 6, 0, 1) * Math.PI)) * (jolt > 0 && Math.sin(now * 47) > .1 ? .25 : 1) * (end > 0 ? 1 - .45 * clamp((end - 2) / 2, 0, 1) : 1); U.dim.value = lit; U.glass.value = glasses ? 1 : 0; gl.amb.intensity = 1.9 * lit; gl.sun.intensity = 2.2 * lit;
      const far = 28 - 17 * (s.popped / n), q0 = .6 + Math.floor(now / 90) * .7, tv = norm([Math.cos(q0), .3, Math.sin(q0)]); gl.big.position.set(tv[0] * far, tv[1] * far, tv[2] * far); gl.big.scale.setScalar(.55); gl.big.up.set(0, 1, 0); gl.big.lookAt(tv[0] * far * 2, tv[1] * far * 2, tv[2] * far * 2); U.mow.value = 9;
      if (end > 0) { const u = clamp((end - 5) / 6, 0, 1), D = 1.9 - 5 * u, y = 1.28 * Math.sqrt(Math.max(0, 1 - Math.min(1, D * D * .8))) + .35 + Math.max(0, Math.abs(D) - 1) * .5, P = i => -b.rt[i] * -D + b.v[i] * y; const S = .62; gl.big.visible = end > 3.6; gl.big.position.set(P(0) + (1 - clamp((end - 3.6) / 1.4, 0, 1)) * b.rt[0] * 5, P(1) + (1 - clamp((end - 3.6) / 1.4, 0, 1)) * b.rt[1] * 5, P(2) + (1 - clamp((end - 3.6) / 1.4, 0, 1)) * b.rt[2] * 5); gl.big.scale.setScalar(S); const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...b.uu).negate(), new THREE.Vector3(...b.v), new THREE.Vector3(...b.rt)); gl.big.quaternion.setFromRotationMatrix(m); U.ax.value.set(...b.rt); U.mow.value = D + .1; } else gl.big.visible = true;
      if (dirty) { gl.ap.needsUpdate = true; dirty = false; } if (kDirty) { gl.ak.needsUpdate = true; kDirty = false; }
      let q = 0; const A = gl.bp.array; for (const [a, d, t, T] of bits) { const u = t / T, m = 1 + GAP * (.5 + Math.sin(u * 3.14) * 2), o = q * 3; A[o] = (a[0] + (d[0] - a[0]) * u) * m; A[o + 1] = (a[1] + (d[1] - a[1]) * u) * m; A[o + 2] = (a[2] + (d[2] - a[2]) * u) * m; q++; }
      gl.bg.setDrawRange(0, q); gl.bp.needsUpdate = true; gl.r.render(gl.scene, c);
      const near1 = clamp(.5 / cam.alt, .35, 2.2), lay = [];
      for (const S of spots) if (s.spots.includes(S.k) && !end) { const o = project(S.v, 1.002); if (o) lay.push([o, () => { const u = rise.has(S.k) ? clamp((now - rise.get(S.k)) / .8, 0, 1) : 1; put(x, S.sp, o[0], o[1] - 14 * near1 * u, 4.4 * near1 * (.2 + .8 * u)); }]); }
      for (const k of kids) { const v = k.b ? between(k.a, k.b, k.t / k.d) : k.a, o = project(v, 1.002); if (o) { const e = k.b && project(k.b, 1.002); if (e && Math.abs(e[0] - o[0]) > 2) k.f = e[0] < o[0] ? -1 : 1; lay.push([o, () => { const y = o[1] - 9 * near1 - (k.stare > 0 ? 0 : Math.abs(Math.sin(now * 9 + k.d * 9)) * 4 * near1); put(x, 'kid', o[0], y - 4 * near1, 2.8 * near1, k.f); if (!(k.stare > 0)) put(x, 'sod', o[0], y - 21 * near1, 3 * near1); }]); } }
      if (flag) { const o = project(flag, 1.002); if (o) lay.push([o, () => put(x, 'flag', o[0] + 6 * near1, o[1] - 9 * near1, 3 * near1)]); }
      if (gusAt >= 0 && s.start && !gusHop && cam.alt < 1.6) { const o = project(at(gusAt), 1.002); if (o) lay.push([o, () => put(x, 'fluff', o[0], o[1] - 11 * near1, 3.4 * near1, 1, 1, Math.sin(now * 2) * .12)]); }
      lay.sort((a, c) => a[0][1] - c[0][1]).forEach(q => q[1]());
      for (const r of rockets) { const u = r.t / r.d, v = between(r.a, r.b, u), o = project(v, 1 + Math.sin(u * 3.14) * .05); if (!o) continue; x.fillStyle = r.plane ? '#a5e070' : '#ffffffaa'; for (let i = 1; i < 6; i++) { const e = project(between(r.a, r.b, Math.max(0, u - i * .03)), 1 + Math.sin(Math.max(0, u - i * .03) * 3.14) * .05); if (e) x.fillRect(e[0] - 3 + i * .4, e[1] - 3 + i * .4, 6 - i * .8, 6 - i * .8); } put(x, r.plane ? 'plane' : 'fluff', o[0], o[1], r.plane ? 3 : 2); }
      if (gusHop) { const u = gusHop.t / 2.6, o = project(between(gusHop.a, gusHop.b, u * u * (3 - 2 * u)), 1 + Math.sin(u * 3.14) * .1); if (o) put(x, 'fluff', o[0], o[1], 4 * near1, 1, 1, Math.sin(u * 14) * .5); }
      if (s.start && !g.ptr.down && !end && g.ptr.x) { const v = under(g.ptr.x, g.ptr.y); if (v) { const e = [], R = range() * heatN() * .55, t1 = norm(cross(v, [.3, 1, .2])), t2 = cross(v, t1); for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.283, o = project(norm([0, 1, 2].map(q => v[q] + (t1[q] * Math.cos(a) + t2[q] * Math.sin(a)) * R)), 1.002); if (o) e.push(o); } x.strokeStyle = matches ? '#ffffffb0' : '#ffffff40'; x.lineWidth = 2; x.setLineDash([6, 6]); x.beginPath(); e.forEach((o, i) => i ? x.lineTo(o[0], o[1]) : x.moveTo(o[0], o[1])); x.stroke(); x.setLineDash([]); } } // about how far this seed will spread
      if (s.start && !s.won) { const N = maxM(), X = w - 12 - N * 24, Y = h - 26; for (let i = 0; i < N; i++) { x.globalAlpha = i < matches ? 1 : .3; put(x, 'seed', X + i * 24 + 10, Y, 3); x.globalAlpha = 1; if (i === matches) { x.fillStyle = '#d8f59a'; x.fillRect(X + i * 24 + 1, Y + 15, 18 * mT / wait(), 4); } } }
    }
    if (s.start) { matches = maxM(); if (!s.won) route(); }
    return g;
  } };

window.earthCanvas = () => earthMap();
let em; function earthMap() { if (em) return em; em = document.createElement('canvas'); em.width = 1440; em.height = 720; const G = landGrid(), L = lakes(), x = em.getContext('2d'), im = x.createImageData(1440, 720); for (let q = 0; q < G.length; q++) { const id = G[q], v = id * 7919 % 97 / 97, ice = icy(90 - (q / 1440 | 0) / 4, (q % 1440) / 4 - 180); const c = !id || L[q] ? [38, 104, 168] : ice ? [206, 219, 228] : tint(dirOf(90 - (q / 1440 | 0) / 4, (q % 1440) / 4 - 180)).map((m, i) => ([150, 104, 66][i] + v * 8) * m); im.data.set([c[0], c[1], c[2], 255], q * 4); } x.putImageData(im, 0, 0); return em; }
}
