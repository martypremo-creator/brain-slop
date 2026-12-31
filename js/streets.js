// Finished streets. A stretch is one named street from one corner to the next. Once all of it is grass it is finished for good: its signs change, and it stays marked on the map from above.
// Stretches come from the real map (`names` in js/tiles.js): the lines of the streets, and every corner where two names meet. In the save, s.st holds the finished ones of a town as "name|x,z,x,z", its two corners.
{
const S1 = 1024, FULL = .96, SHORT = 70, LONG = 5000, near2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
// Where a street has an English name beside its own ("Shijo Street · 四条通"), the save keeps only its own.
const own = n => n.slice(n.lastIndexOf(' · ') + 1 && n.lastIndexOf(' · ') + 3);
const same = (a, b) => (near2(a[0], b[0]) < 3000 && near2(a[1], b[1]) < 3000) || (near2(a[0], b[1]) < 3000 && near2(a[1], b[0]) < 3000), ends = id => { const [a, b, c, d] = id.slice(id.lastIndexOf('|') + 1).split(',').map(Number); return [[a, b], [c, d]]; };
// The closest spot on a line, as feet from its start.
const along = (p, x, z) => { let best = 1e18, t = 0, s = 0; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], u = p[i][0] - a, v = p[i][1] - b, l = Math.hypot(u, v), e = l ? Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (l * l))) : 0, d = near2([a + u * e, b + v * e], [x, z]); if (d < best) { best = d; t = s + l * e; } s += l; } return { d: Math.sqrt(best), t, len: s }; };
const cut = (p, a, b) => { const o = [], back = a > b; if (back) [a, b] = [b, a]; let s = 0; for (let i = 1; i < p.length; i++) { const [x, z] = p[i - 1], u = p[i][0] - x, v = p[i][1] - z, l = Math.hypot(u, v) || 1e-9, f = (a - s) / l, t = (b - s) / l; if (t >= 0 && f <= 1) { if (!o.length) o.push([x + u * Math.max(0, f), z + v * Math.max(0, f)]); o.push([x + u * Math.min(1, t), z + v * Math.min(1, t)]); } s += l; if (s >= b) break; } return back ? o.reverse() : o; };
const span = p => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };

// The few points that keep a line's shape, no more than four feet off. A straight street needs only its two ends.
const slim = p => { let far = 0, at = 0; const [a, b] = [p[0], p.at(-1)]; for (let i = 1; i < p.length - 1; i++) { const d = along([a, b], ...p[i]).d; if (d > far) { far = d; at = i; } } return far > 4 ? [...slim(p.slice(0, at + 1)).slice(0, -1), ...slim(p.slice(at))] : [a, b]; };

// Every stretch that can be told from these lines and corners. Lines are cut where the map's own tiles end, so a street is followed from one line onto the next until it reaches a corner.
window.stretches = (lines, corners, inside = () => true) => {
  const byN = new Map(), at = new Map(), out = new Map(); for (const l of lines) (byN.get(l.n) || byN.set(l.n, []).get(l.n)).push(l); for (const c of corners) for (const n of c.n) (at.get(n) || at.set(n, []).get(n)).push(c);
  const stops = l => l.stops ||= (at.get(l.n) || []).filter(c => c.x > l.box[0] - 8 && c.x < l.box[2] + 8 && c.z > l.box[1] - 8 && c.z < l.box[3] + 8).map(c => ({ c, ...along(l.p, c.x, c.z) })).filter(q => q.d < 8).sort((a, b) => a.t - b.t);
  const add = (l, a, b, p) => { const len = span(p); if (len < SHORT || len > LONG) return; const m = cut(p, len / 2, len / 2 + 1)[0]; if (!m || !inside(...m)) return; const e = [a, b].map(c => [Math.round(c.x), Math.round(c.z)]).sort((u, v) => u[0] - v[0] || u[1] - v[1]), id = own(l.n) + '|' + e.flat().join(); if (near2(...e) < 900) return; if (out.has(id)) return; for (const q of out.values()) if (q.n === l.n && same(q.e, e)) { q.more.push(p); return; } /* the two sides of a divided street are one */ out.set(id, { id, n: l.n, w: l.w, p, more: [], len, m, e }); };
  for (const l0 of lines) { const S = stops(l0); for (let i = 1; i < S.length; i++) if (S[i].c !== S[i - 1].c) add(l0, S[i - 1].c, S[i].c, cut(l0.p, S[i - 1].t, S[i].t));
    if (!S.length) continue; for (const dir of [1, -1]) { const from = dir > 0 ? S.at(-1) : S[0]; let l = l0, d = dir, t = from.t, path = []; const been = new Set([l0]); for (let hop = 0; hop < 12; hop++) { const end = d > 0 ? span(l.p) : 0; if (Math.abs(end - t) > .5) path.push(...cut(l.p, t, end)); const tip = path.at(-1) || [from.c.x, from.c.z], tail = path.at(-2) || [from.c.x, from.c.z], ux = tip[0] - tail[0], uz = tip[1] - tail[1]; let next = null; for (const q of byN.get(l.n)) { if (been.has(q)) continue; if (tip[0] < q.box[0] - 5 || tip[0] > q.box[2] + 5 || tip[1] < q.box[1] - 5 || tip[1] > q.box[3] + 5) continue; const h = along(q.p, ...tip); if (h.d > 4) continue; for (const e of [1, -1]) { const room = e > 0 ? h.len - h.t : h.t; if (room < 3) continue; const v = cut(q.p, h.t, h.t + e * Math.min(room, 20)).at(-1), k = (v[0] - tip[0]) * ux + (v[1] - tip[1]) * uz; if ((ux || uz) && k <= 0) continue; if (!next || h.d < next.gap) next = { q, d: e, t: h.t, gap: h.d }; } }
        if (!next) break; ({ q: l, d, t } = next); been.add(l); const hit = stops(l).filter(q => q.c !== from.c && (d > 0 ? q.t >= t - 2 : q.t <= t + 2)).sort((a, b) => (a.t - b.t) * d)[0]; if (hit) { path.push(...cut(l.p, t, hit.t)); add(l0, from.c, hit.c, path); break; } } } }
  return [...out.values()];
};

window.Streets = w => {
  const { s } = w; let M = null, above = -9, seekT = 0, seek = '', known = new Map(), built = new Map(), done = new Set(), first = new Map(), turn = 0, waitT = 0, nearT = 0, close = [], here = null;
  const won = q => { if (q.won) return true; if (done.has(q.id)) return q.won = true; if (q.seen === done.size) return false; q.seen = done.size; for (const id of done) if (id.startsWith(own(q.n) + '|') && same(ends(id), q.e)) return q.won = true; return false; };
  const open = () => { M = w.map(); known = new Map(); built = new Map(); first = new Map(); close = []; here = null; done = new Set(s.st || []); if (M) M.greenSign = (n, x, z) => { for (const id of done) if (id.startsWith(own(n) + '|')) { if (ends(id).some(e => near2(e, [x, z]) < 3000)) return true; } return false; }; };
  // A square of the street, or not. Feet across are measured from the middle line, and only what the map calls road counts.
  function count(q, step, bare) { let road = 0, green = 0; const h = q.w / 2 + (bare ? .5 : -1), seen = bare && new Set(); for (const p of [q.p, ...q.more]) for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], u = p[i][0] - a, v = p[i][1] - b, l = Math.hypot(u, v); if (l < .01) continue; for (let t = 0; t < l; t += step) for (let o = -h; o <= h; o += step) { const x = Math.floor(a + u / l * t - v / l * o), z = Math.floor(b + v / l * t + u / l * o); if (!M.known(x, z)) return null; if (M.cell(x, z) !== 2) continue; if (seen) { const k = x * 1e6 + z; if (seen.has(k)) continue; seen.add(k); } const g = w.get(x, z); if (w.down(g)) { road++; green++; } else if (g === 0) { road++; bare?.push([x, z]); } } } return { road, green }; }
  function finish(q) {
    if (q.again > s.t) return; q.again = s.t + 8; const bare = [], c = count(q, .5, bare); if (!c || c.green / c.road < FULL) return; for (const [i, j] of bare) w.lay(i, j, true, true); // the last few stray squares fill themselves in
    done.add(q.id); (s.st ||= []).push(q.id); trace(q, q.id); s.streets = (s.streets || 0) + 1; for (const [x, z] of q.e) M.signs?.redo?.(Math.floor(x / S1) + ',' + Math.floor(z / S1)); const d = Math.min(...q.p.map(p => Math.hypot(p[0] - s.x, p[1] - s.z)), Math.hypot(q.m[0] - s.x, q.m[1] - s.z)); w.done?.(q, d < 300); }
  // How each finished street runs, kept in s.sp, so the line on the map from above follows its curves wherever you are. 0 is a straight one.
  const trace = (q, id) => { const p = slim(q.p); (s.sp ||= {})[id] = p.length < 3 ? 0 : p.flat().map(Math.round); };
  const missing = () => (s.st || []).filter(id => s.sp?.[id] === undefined);
  const learn = l => { const need = missing(); if (need.length) for (const q of l) for (const id of need) if (id === q.id || (id.startsWith(own(q.n) + '|') && same(ends(id), q.e))) trace(q, id); };
  function look(q) { if (won(q)) return 1; const c = count(q, 4); if (!c || c.road < 20) return null; q.part = c.green / c.road; if (q.part >= FULL - .02) finish(q); return q.part; }
  function step(dt) {
    if (w.map() !== M) open(); if (!M?.names || (waitT -= dt) > 0) return; waitT = .1;
    // One tile's streets at a time, and again when more of the map around it has come in.
    for (const k of known.keys()) if (!M.names.has(k)) { known.delete(k); built.delete(k); }
    for (const k of M.names.keys()) { const [X, Z] = k.split(',').map(Number); let n = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (M.names.has(X + a + ',' + (Z + b))) n++; if (built.get(k) === n) continue; built.set(k, n); const L = new Map(), C = new Map(); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const v = M.names.get(X + a + ',' + (Z + b)); for (const l of v?.w || []) { const i = l.n + l.p.length + l.p[0] + l.p.at(-1); if (!L.has(i)) L.set(i, { n: l.n, w: l.w, p: l.p, box: l.box }); } for (const c of v?.x || []) C.set(c.x + ',' + c.z, c); }
      known.set(k, stretches([...L.values()], [...C.values()], (x, z) => Math.floor(x / S1) === X && Math.floor(z / S1) === Z)); learn(known.get(k)); return; }
    if ((nearT -= .1) <= 0) { nearT = 1; const all = [...known.values()].flat(), R = q => along(q.p, s.x, s.z).d; close = all.filter(q => Math.hypot(q.m[0] - s.x, q.m[1] - s.z) < q.len / 2 + 200).map(q => [R(q), q]).sort((a, b) => a[0] - b[0]).slice(0, 14); here = close[0]?.[0] < close[0]?.[1].w / 2 + 6 ? close[0][1] : null; if (here) look(here); }
    turn++; const all = turn & 1 && close.length ? close.map(q => q[1]) : [...known.values()].flat(), open1 = all.filter(q => !won(q)); if (open1.length) look(open1[(turn >> 1) % open1.length]);
  }
  return { step, get here() { return here; }, part: () => here ? won(here) ? 1 : here.part || 0 : null, get all() { return [...known.values()].flat(); }, look, get done() { return done; }, open,
    // Streets finished before their shape was kept: seen from above, their piece of the map is asked for, one street at a time. One that can't be found stays a straight line.
    asks() { if (s.t - above > 1) return []; const id = missing()[0]; if (!id) return []; if (id !== seek) { seek = id; seekT = s.t; } if (s.t - seekT > 45) { (s.sp ||= {})[id] = 0; return []; } const [a, b] = ends(id); return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], a, b]; },
    // From above: a pale line down every finished one.
    draw(x, ground) { const ids = s.st || []; above = s.t; if (!ids.length) return; x.strokeStyle = 'rgba(255,244,200,.75)'; x.lineWidth = 2.5; x.lineCap = 'round'; x.beginPath(); for (const id of ids) { const e = id.slice(id.lastIndexOf('|') + 1).split(',').map(Number), p = s.sp?.[id] || e; let was = null; for (let i = 0; i < p.length; i += 2) { const q = ground(p[i], p[i + 1]); if (q) was ? x.lineTo(...q) : x.moveTo(...q); was = q; } } x.stroke(); } };
};
}
