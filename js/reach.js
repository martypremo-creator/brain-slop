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
window.Reach = { wait: 8000,
  // From small to big: { kind, name, laid, land } for the county, state or region, and country you are in. Anything the map doesn't have is left out.
  levels(g) {
    const s = g.s, T = g.peek?.().T, lawns = g.lawns?.(); if (!s.town || !T || !lawns) return []; const here = s.town.join(), out = [], said = new Set([T.name]), sum = f => lawns.reduce((n, q) => n + (f(q) ? q.laid : 0), 0); learn(s, here, lawns);
    const add = (kind, name, twin, land, f) => { if (!name || !(land > 0)) return; const n = said.has(name) ? twin : the(name); if (said.has(n)) return; said.add(name).add(n); out.push({ kind, name: n, laid: sum(f), land }); };
    const c = s.inCounty?.[here], C = c && s.counties?.[c], L = landOf(T.cc), nation = g.nation(T.cc);
    const same = C && C[0] === T.name && g.peek().goal > 0 && Math.abs(C[1] / g.peek().goal - 1) < .1; // Baltimore is its own county: saying it twice helps nobody
    if (C && !same) add('county', C[0], `the ${C[0]} area`, C[1], q => s.inCounty[q.k] === c);
    if (T.region) add('state', T.region, T.cc === 'US' ? `${T.region} State` : `the ${T.region} region`, L.in.get(T.region), q => q.cc === T.cc && q.region === T.region);
    add('country', nation, `all of ${nation}`, L.all, q => q.cc === T.cc); return out;
  },
};
}
