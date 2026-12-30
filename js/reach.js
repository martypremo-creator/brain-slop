// How much of the county, the state and the country is green, next to the town and the whole planet.
// Every town you have laid grass in counts toward the places it is in. Land only: lakes, rivers and the sea are left out, the same way a town's own goal works.
// State and country sizes ship with the game (js/lands.js). A county is looked up on the live map once and then kept in the save: s.inCounty says which county each town is in, s.counties holds each one's name and land.
{
const M2 = 1e6, sizes = {}; // js/lands.js counts in millions of square feet
const landOf = cc => sizes[cc] ??= (() => { const [all, ...r] = (LANDS[cc] || '0').split(';'); return { all: all * M2, in: new Map(r.map(q => { const i = q.lastIndexOf('|'); return [q.slice(0, i), q.slice(i + 1) * M2]; })) }; })();
const THE = /^(United |Netherlands|Philippines|Bahamas|Maldives|Gambia|Seychelles|Comoros|Vatican|Dominican Rep|Central African|District of|Isle of|.* (Islands|Territories|Republic|Region|Emirates)$)/, the = n => THE.test(n) ? 'the ' + n : n;
let asking = false, again = 0, at = '', since = 0;
// One question at a time: the county you are in first, then its size, then which counties your other towns are in.
function learn(s, here, lawns) {
  if (at !== here) { at = here; since = Date.now(); } if (asking || !MapTiles.live || Date.now() < again || Date.now() - since < Reach.wait) return; // the streets come first
  const known = s.inCounty ||= {}, all = s.counties ||= {}, me = known[here], next = me === undefined ? here : me && all[me] && all[me][1] == null ? null : lawns.find(q => known[q.k] === undefined)?.k; if (next === undefined) return;
  const [la, lo] = (next || here).split(',').map(Number); asking = true;
  (next ? MapTiles.ask('county', la, lo).then(c => { known[next] = c ? c.id : 0; if (c) all[c.id] ||= [c.name, c.area ? null : 0]; }) : MapTiles.ask('countyLand', la, lo).then(v => { all[me][1] = Math.round(v); })).catch(() => { again = Date.now() + 60000; }).finally(() => { asking = false; });
}
// Grass that tagalongs lay between towns is kept as straight lines (s.foot, see js/onfoot.js). Points along each one, on dry land, say how much of it is in a place.
// Finished lines are only ever added, so each place keeps how many it has counted and what they came to (s.roads). Stretches still being run are looked at again once a minute.
const RAD = Math.PI / 180, dir = (la, lo) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)];
let dirt = null, lakes = null; const dry = (la, lo) => { dirt ??= window.landGrid(); lakes ??= window.lakeGrid?.() || []; const c = Math.max(0, Math.min(719, (90 - la) * 4 | 0)) * 1440 + (((lo + 180) * 4 | 0) % 1440 + 1440) % 1440; return !!dirt[c] && !lakes[c]; };
function dots(a, b, c, d) { const u = dir(a, b), v = dir(c, d), w = 2 * Math.asin(Math.min(1, Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) / 2)), n = Math.max(1, Math.min(4000, Math.ceil(w * 20902231 / 1000))), all = [], land = []; for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = w < 1e-9 ? 1 - t : Math.sin((1 - t) * w) / Math.sin(w), q = w < 1e-9 ? t : Math.sin(t * w) / Math.sin(w), [x, y, z] = u.map((e, k) => e * p + v[k] * q), la = Math.atan2(z, Math.hypot(x, y)) / RAD, lo = Math.atan2(y, x) / RAD; all.push(la, lo); if (dry(la, lo)) land.push(la, lo); } return land.length ? land : all; }
let going = {}, save = null;
function roads(s, here, kind, key) {
  const F = s.foot; if (!F?.line?.length && !F?.go?.length) return 0; if (save !== s) { save = s; going = {}; } const done = (s.roads ||= {})[key] || { n: 0, sq: 0 }, run = going[key], now = Date.now(), live = F.go.filter(p => p.sq > 0), end = Math.min(F.line.length, done.n + 40);
  if (!asking && MapTiles.live && now > again && now - since > Reach.wait && (end > done.n || (live.length || run?.sq) && !(run && now - run.at < 60000))) { asking = true;
    const L = [...F.line.slice(done.n, end).map(q => [q[5], dots(...q)]), ...live.map(p => [p.sq, dots(...p.a, ...p.p)])], old = end - done.n, [la, lo] = here.split(',').map(Number);
    MapTiles.ask('holds', kind, la, lo, L.map(q => q[1])).then(v => { const part = L.map(([sq, d], i) => v ? sq * v[i] / (d.length / 2) : 0), sum = l => l.reduce((a, b) => a + b, 0); s.roads[key] = { n: end, sq: Math.round(done.sq + sum(part.slice(0, old))) }; going[key] = { at: now, sq: sum(part.slice(old)) }; }).catch(() => { again = Date.now() + 60000; }).finally(() => { asking = false; }); }
  return Math.floor(done.sq + (run?.sq || 0));
}
window.Reach = { wait: 8000,
  // From small to big: { kind, name, laid, land } for the county, state or region, and country you are in. Anything the map doesn't have is left out.
  levels(g) {
    const s = g.s, T = g.peek?.().T, lawns = g.lawns?.(); if (!s.town || !T || !lawns) return []; const here = s.town.join(), out = [], said = new Set([T.name]), sum = f => lawns.reduce((n, q) => n + (f(q) ? q.laid : 0), 0); learn(s, here, lawns);
    const add = (kind, name, twin, land, key, f) => { if (!name || !(land > 0)) return; const n = said.has(name) ? twin : the(name); if (said.has(n)) return; said.add(name).add(n); out.push({ kind, name: n, laid: sum(f) + roads(s, here, kind === 'state' ? 'region' : kind, key), land }); };
    const c = s.inCounty?.[here], C = c && s.counties?.[c], L = landOf(T.cc), nation = g.nation(T.cc);
    const same = C && C[0] === T.name && g.peek().goal > 0 && Math.abs(C[1] / g.peek().goal - 1) < .1; // Baltimore is its own county: saying it twice helps nobody
    if (C && !same) add('county', C[0], `the ${C[0]} area`, C[1], c, q => s.inCounty[q.k] === c);
    if (T.region) add('state', T.region, T.cc === 'US' ? `${T.region} State` : `the ${T.region} region`, L.in.get(T.region), T.cc + '/' + T.region, q => q.cc === T.cc && q.region === T.region);
    add('country', nation, `all of ${nation}`, L.all, T.cc, q => q.cc === T.cc); return out;
  },
};
}
