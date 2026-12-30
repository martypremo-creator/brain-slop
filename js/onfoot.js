// Tagalongs on the road. When you go to another town, or a long way across this one, they run there in a straight line from wherever on Earth they are, and roll out grass the whole way.
// Hundreds of miles of grass can't be kept square by square, so each straight stretch is kept as one line: from, to, how wide, and how many squares it came to. Where you go and look at it, it turns into real squares.
// In the save, s.foot.go is everyone on the way and s.foot.line is every stretch already run. Lines are only ever added.
{
const RAD = Math.PI / 180, R = 20902231, MILE = 5280, NEAR = 700, FAR = 1500, SEE = 2600, BIT = 128;
const RUN = 36; // feet a second, about 25 miles an hour: the speed they already use to catch up with you in town
const EACH = 1, PAY = .1; // a foot of grass each. At this speed that is about what they lay beside you, so the road is no shortcut, and it pays little
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const dir = ([la, lo]) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.sin(la * RAD), -Math.cos(la * RAD) * Math.sin(lo * RAD)], spot = v => [Math.atan2(v[1], Math.hypot(v[0], v[2])) / RAD, Math.atan2(-v[2], v[0]) / RAD];
const gap = (a, b) => { const u = dir(a), v = dir(b); return 2 * Math.asin(Math.min(1, Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) / 2)) * R; };
// The straight line between two places, as a function of feet from the start.
const line = (a, b) => { const u = dir(a), v = dir(b), n = norm(cross(u, v)), t = cross(n, u), len = gap(a, b); return { u, n, t, len, at: d => { const c = Math.cos(d / R), q = Math.sin(d / R); return u.map((e, i) => e * c + t[i] * q); }, along: p => Math.atan2(dot(p, t), dot(p, u)) * R, off: p => Math.asin(Math.max(-1, Math.min(1, dot(p, n)))) * R }; };
// The same coarse picture of land, sea and lakes that the globe is painted from.
let G = null, L = null; const dry = ([la, lo]) => { G ??= window.landGrid(); L ??= window.lakeGrid(); const c = Math.max(0, Math.min(719, (90 - la) * 4 | 0)) * 1440 + (((lo + 180) * 4 | 0) % 1440 + 1440) % 1440; return !!G[c] && !L[c]; };
// A town's own feet: x east, z south, the same numbers js/tiles.js uses.
const frame = o => { const kx = Math.cos(o.la * RAD) * 364829, kz = 364290, dx = o.dx || 0, dz = o.dz || 0; return { feet: ([la, lo]) => [(((lo - o.lo) % 360 + 540) % 360 - 180) * kx - dx, -(la - o.la) * kz - dz], back: (x, z) => [o.la - (z + dz) / kz, o.lo + (x + dx) / kx] }; };
const six = v => Math.round(v * 1e6) / 1e6, isTag = h => h?.[4]?.t === 'tag';

window.OnFoot = w => {
  const { s } = w, F = s.foot ||= { go: [], line: [] }, geo = new WeakMap(), of = q => { let g = geo.get(q); if (!g) geo.set(q, g = line([q[0], q[1]], [q[2], q[3]])); return g; }; let woven = new Set(), weaveT = 0, eye = null, off = [];
  const here = () => frame({ ...w.T(), ...(w.plan()?.map?.D ? { dx: w.plan().map.D.dx, dz: w.plan().map.D.dz } : { dx: s.map?.dx, dz: s.map?.dz }) }), me = () => here().back(s.x, s.z), wide = p => p.n.length * EACH;
  // One stretch is finished: they turned, or they got there.
  const close = p => { if (gap(p.a, p.p) > 1) F.line.push([...p.a, ...p.p].map(six).concat(wide(p), p.sq)); p.a = [...p.p]; p.sq = 0; p.skip = 0; };
  // How much of the way is already covered by an earlier line, so going back and forth between two towns never counts the same ground twice.
  const over = (v, wd) => { let m = 0; for (const q of F.line) { const g = of(q), o = Math.abs(dot(v, g.n)) * R; if (o >= (wd + q[4]) / 2) continue; const t = g.along(v); if (t >= 0 && t <= g.len) m = Math.max(m, Math.min(wd, q[4], (wd + q[4]) / 2 - o)); } return m; };
  function run(p, sec) {
    let left = sec * RUN, paid = 0; while (left > 0) { const d = gap(p.p, p.b); if (d < 1) break; const e = Math.min(left, d, 2000), g = line(p.p, p.b), mid = g.at(e / 2), wd = wide(p); if (dry(spot(mid))) { let n = e * Math.max(0, wd - over(mid, wd)); const k = Math.min(p.skip, n); p.skip -= k; n -= k; p.part += n; } p.p = e === d ? [...p.b] : spot(g.at(e)); left -= e; }
    const n = Math.floor(p.part); p.part -= n; p.sq += n; s.total += n; if (n) w.credit(p.n, n); s.coins += n * PAY; return n;
  }
  const turn = (p, b) => { if (gap(p.b, b) < 50) return; close(p); p.b = b; };
  // Squares on the way out of a town that are green already, or can't be: they are not laid again, so they don't count.
  function already(a, b) { const f = here(), g = line(a, b), n = Math.min(g.len, 6e4); let k = 0; for (let d = 0; d < n; d += 4) { const [x, z] = f.feet(spot(g.at(d))); if (w.taken(Math.floor(x), Math.floor(z))) k += 4; } return k; }
  // Everyone in this list of people who tags along sets off for a place. Returns those who stay.
  function setOff(homes, f, from, to, at, own) {
    const go = [], stay = []; homes.forEach((h, i) => { (isTag(h) && (!own || own(h, i)) ? go : stay).push(h); }); if (!go.length) return homes; const pos = h => h[5] || h, x = go.reduce((t, h) => t + pos(h)[0], 0) / go.length, z = go.reduce((t, h) => t + pos(h)[1], 0) / go.length, p = f.back(x, z);
    const used = new Set(everyone().filter(h => !go.includes(h)).map(h => h[4].n)); go.forEach((h, i) => { h[4].n ??= homes.indexOf(h); while (used.has(h[4].n)) h[4].n += 97; used.add(h[4].n); });
    off.push(F.go.length); F.go.push({ a: p, p: [...p], b: to, n: go.map(h => h[4]), from, sq: 0, part: 0, skip: at ? already(p, to) * go.length * EACH : 0 }); return stay;
  }
  const everyone = () => [s.homes || [], ...Object.values(s.towns || {}).map(q => q.homes || [])].flat().filter(isTag).concat(F.go.flatMap(p => p.n.map(n => [0, 0, null, null, n])));
  const drop = own => { s.homes ||= []; const keep = setOff(s.homes, here(), w.T().name, own ? me() : [own0.la, own0.lo], true, own); if (keep.length !== s.homes.length) { const team = w.team, k = keep.map(h => team[s.homes.indexOf(h)]); team.length = 0; k.forEach((o, i) => { if (o) team[i] = o; }); s.homes = keep; } }; let own0 = null;
  const api = {
    // Leaving for another town. This runs while the old one is still there to be looked at.
    leave(t) { if (!w.T()) return; w.stood(); own0 = t; drop(null); },
    // In the new one, or back from a break: everybody who isn't here heads for where you are now.
    call() { woven = new Set(); weaveT = 0; const to = me(), had = new Map(F.go.map(p => [p, p.b])); for (const [k, q] of Object.entries(s.towns || {})) if (q.homes?.some(isTag)) { const [la, lo] = k.split(',').map(Number); q.homes = setOff(q.homes, frame({ la, lo, dx: q.map?.dx, dz: q.map?.dz }), q.name, to); } for (const p of F.go) turn(p, to); credit(); const now = off.map(i => F.go[i]); off = []; tell(now, F.go.filter(p => !now.includes(p) && gap(had.get(p), to) > MILE)); },
    // You jumped across town. Anyone close enough just runs over; the rest set off properly.
    jump() { w.stood(); drop((h, i) => { const o = w.team[i] || { x: h[0], z: h[1] }; return Math.hypot(o.x - s.x, o.z - s.z) > FAR; }); off = []; const to = me(); for (const p of F.go) turn(p, to); },
    step(dt, gone) {
      if (!s.town) return; if (gone > 0 && F.go.length) { const was = F.go.map(p => p.p); F.go.forEach(p => run(p, gone)); const m = Math.max(...F.go.map((p, i) => gap(was[i], p.p))) / MILE; if (m >= 1) w.toast(`Your Tagalongs ran ${Math.round(m)} ${Math.round(m) === 1 ? 'mile' : 'miles'} closer`); } for (const p of F.go) run(p, dt);
      if (w.busy()) return; const f = here(), m = w.plan().map; for (let k = F.go.length; k--;) { const p = F.go[k], [x, z] = f.feet(p.p), d = Math.hypot(x - s.x, z - s.z), known = !m || m.known(Math.floor(x), Math.floor(z)); if (d < 60 || (d < NEAR && known)) { F.go.splice(k, 1); land(p, x, z); } else if (gap(p.p, p.b) < 1) turn(p, me()); }
      if ((weaveT -= dt) <= 0) { weaveT = .4; weave(f, m); }
    },
    // Where the map should be loaded for them.
    ahead() { if (!F.go.length) return []; const f = here(); return F.go.map(p => f.feet(p.p)).filter(q => Math.hypot(q[0] - s.x, q[1] - s.z) < 1800); },
    // One short line for the screen: the closest ones, how far off, and how long. Clicking it looks down at them.
    coming() { const p = soonest(F.go); return p && { n: p.n.length, far: miles(p), when: when(p), look() { eye = p; w.rise(); } }; },
    // For the list of people: who is on the way, how far off, how long it will take. Picking them looks down at them from high up.
    people: () => F.go.map(p => { const wet = !dry(spot(line(p.p, p.b).at(1))); return [p.n.length > 1 ? `${p.n.length} tagalongs` : 'Tagalong', `${wet ? 'Crossing water' : 'Running'} from ${p.from || 'the last town'}. Here in ${when(p)}. ${Math.floor(w.total(p.n)).toLocaleString('en-US')} sq ft laid`, () => { eye = p; w.rise(); }, miles(p)]; }),
    get count() { return F.go.length; }, eye: () => { if (eye && !F.go.includes(eye)) eye = null; return eye?.p; }, rest() { eye = null; }, F, gap, draw,
  };
  const miles = p => { const d = gap(p.p, me()); return d < 2000 ? `${Math.round(d / 10) * 10} ft` : `${(d / MILE).toLocaleString('en-US', { maximumFractionDigits: d < 1e5 ? 1 : 0 })} miles`; }, when = p => { const h = gap(p.p, me()) / RUN / 3600; return h < .03 ? 'a minute' : h < 1 ? `${Math.ceil(h * 60)} minutes` : h < 48 ? `about ${Math.round(h)} ${Math.round(h) === 1 ? 'hour' : 'hours'}` : `about ${Math.round(h / 24)} days`; }, soonest = l => l.reduce((a, p) => !a || gap(p.p, me()) < gap(a.p, me()) ? p : a, null), some = l => { const n = l.reduce((t, p) => t + p.n.length, 0); return n > 1 ? `Your ${n} Tagalongs` : 'Your Tagalong'; };
  // Said once when they set off after you, and once when you go somewhere else and they turn to follow. They never give up.
  const tell = (left, turned) => { const l = left.length ? left : turned, p = soonest(l); if (!p) return; w.toast(`${some(l)} ${left.length ? `set off running from ${l.length < 2 && p.from || 'where you left them'}` : `turned toward ${w.T().name}, still coming`}. ${miles(p)}, ${when(p)}${l.length > 1 ? ' for the closest' : ''}`); };
  // They come into sight: from here on they are ordinary people again, side by side, and run the last stretch themselves.
  function land(p, x, z) { if (gap(p.a, p.p) > MILE) w.toast(`${some([p])} ${p.from && p.from !== w.T().name ? `made it here from ${p.from}` : 'caught up with you'}`); close(p); s.homes ||= []; const a = Math.atan2(s.x - x, s.z - z); p.n.forEach((n, i) => { const o = (i - (p.n.length - 1) / 2) * 3, X = x + Math.cos(a) * o, Z = z - Math.sin(a) * o; s.homes.push([X, Z, null, null, n]); w.team[s.homes.length - 1] = w.born(X, Z, x, z); }); credit(); }
  // What the lines came to inside this town's own border counts for the town. `c` is that number, `w` the squares seen and laid for real, `g` what the town was given so far: always the larger, and never taken back.
  const inTown = () => { const E = w.plan()?.map?.D.edge; if (!E?.length) return null; let a = 90, b = -90, c = 180, d = -180; for (const e of E) for (let i = 0; i < e.length; i += 2) { c = Math.min(c, e[i]); d = Math.max(d, e[i]); a = Math.min(a, e[i + 1]); b = Math.max(b, e[i + 1]); } return ([la, lo]) => { if (la < a || la > b || lo < c || lo > d) return false; let on = false; for (const e of E) for (let i = 2; i < e.length; i += 2) { const y0 = e[i - 1], y1 = e[i + 1]; if (y0 > la !== y1 > la && lo < e[i - 2] + (la - y0) / (y1 - y0) * (e[i] - e[i - 2])) on = !on; } return on; }; };
  const give = q => { const n = Math.floor(Math.max(q.c, q.w)) - q.g; if (n > 0) { q.g += n; s.laid += n; } };
  function credit() {
    const on = inTown(); if (!on) return; const q = s.trod ||= { i: 0, c: 0, w: 0, g: 0 }, mid = dir([w.T().la, w.T().lo]); for (; q.i < F.line.length; q.i++) { const l = F.line[q.i], g = of(l), t = g.along(mid); if (!l[5] || Math.abs(g.off(mid)) > 3e5) continue; const n = Math.max(1, Math.min(2000, Math.round(g.len / 300))), e = g.len / n; let wet = 0, k = 0; for (let i = 0; i < n; i++) { const p = spot(g.at((i + .5) * e)); if (!dry(p)) wet++; else if (Math.abs((i + .5) * e - t) < 3e5 && on(p)) k++; } if (k) q.c += l[5] * k / (n - wet); } give(q);
  }
  // Real squares, wherever a line passes near you and the map there is known. Only bare ground: no roofs, no water, no monuments.
  function weave(f, m) {
    const at = dir(f.back(s.x, s.z)), q = s.trod ||= { i: 0, c: 0, w: 0, g: 0 }; let n = 0; const one = (g, wd, key, end) => {
      if (Math.abs(dot(at, g.n)) * R > SEE) return; const t = g.along(at); for (let b = Math.max(0, Math.floor((t - SEE) / BIT)); b * BIT < Math.min(end, t + SEE); b++) { const k = key + b, stop = Math.min(end, (b + 1) * BIT); if (woven.has(k)) continue; if (n > 6000) return; const cells = [], [x0, z0] = f.feet(spot(g.at(b * BIT))), [x1, z1] = f.feet(spot(g.at(stop))), l = Math.hypot(x1 - x0, z1 - z0); if (l < .5) continue; const ux = (x1 - x0) / l, uz = (z1 - z0) / l; let ok = true;
        for (let d = 0; d < l && ok; d += .5) for (let e = -(wd - 1) / 2; e <= (wd - 1) / 2 + .01; e += .5) { const i = Math.floor(x0 + ux * d - uz * e), j = Math.floor(z0 + uz * d + ux * e); if (m && !m.known(i, j)) { ok = false; break; } cells.push([i, j]); } if (!ok) continue; if (stop - b * BIT === BIT || key[0] !== 'g') woven.add(k); for (const [i, j] of cells) if (w.lay(i, j)) q.w++; n += cells.length; } };
    F.line.forEach((l, i) => { const g = of(l); one(g, l[4], i + ':', g.len); }); F.go.forEach(p => { const g = line(p.a, p.p); if (g.len > 1) one(g, wide(p), 'g' + p.a.join() + ':', g.len); }); if (n) give(q);
  }
  // From high up: a green line over the ground, and from space all the way across the map.
  function draw(x, o) {
    if (!F.line.length && !F.go.length) return; const { dist, globe, ground, px } = o; if (dist < 900) return; const space = dist > 3e5, f = space ? null : here(), at = space ? null : dir(me()), path = []; let close1 = 0; const add = (g, wd) => { let a = 0, b = g.len; if (!space) { const r = Math.max(8e3, dist * 4); if (Math.abs(g.off(at)) > r) return; if (dist < 9e3 && ++close1 > 24) return; const t = g.along(at); a = Math.max(0, t - r); b = Math.min(b, t + r); if (a >= b) return; } const n = Math.max(1, Math.min(160, Math.ceil((b - a) / (space ? 3e4 : dist / 12)))), pts = []; let was = null; for (let i = 0; i <= n; i++) { const v = g.at(a + (b - a) * i / n), q = spot(v); if (!dry(q)) { pts.push(null); was = null; continue; } if (space) { pts.push(globe(v)); continue; }
        // Low enough to make out the houses, the line stops at every wall and picks up behind it.
        const y = f.feet(q), e = ground(...y); if (dist < 9e3 && e && was) { const k = Math.min(40, Math.ceil(Math.hypot(y[0] - was[0][0], y[1] - was[0][1]) / 8)); for (let j = 1; j < k; j++) { const u = j / k, m = (c, d) => c + (d - c) * u; pts.push(w.shut(Math.floor(m(was[0][0], y[0])), Math.floor(m(was[0][1], y[1]))) ? null : [m(was[1][0], e[0]), m(was[1][1], e[1])]); } } pts.push(e && !(dist < 9e3 && w.shut(Math.floor(y[0]), Math.floor(y[1]))) ? e : null); was = e && [y, e]; } path.push([pts, wd]); };
    for (const p of F.go) if (gap(p.a, p.p) > 1) add(line(p.a, p.p), wide(p)); for (let i = F.line.length; i--;) add(of(F.line[i]), F.line[i][4]); // newest first x.lineJoin = x.lineCap = 'round';
    for (const [c, more] of [['rgba(16,40,12,.6)', 2], ['#86dc4c', 0]]) { x.strokeStyle = c; for (const [pts, wd] of path) { x.lineWidth = Math.max(2, Math.min(40, wd * px)) + more; x.beginPath(); let pen = false; for (const q of pts) { if (!q) { pen = false; continue; } pen ? x.lineTo(...q) : x.moveTo(...q); pen = true; } x.stroke(); } }
    if (o.marks) for (const p of F.go) { const v = dir(p.p), q = space ? globe(v) : ground(...f.feet(p.p)); if (!q || q[0] < 0 || q[1] < 0) continue; o.mark(q, `${p.n.length > 1 ? p.n.length + ' tagalongs' : 'Tagalong'}, ${Math.max(1, Math.round(gap(p.p, me()) / MILE))} mi to go`); }
  }
  return api;
};
}
