// Who laid what. Everyone you hire gets a number, a running total, and the blocks of ground (32 feet on a side) that are mostly their work, so you can look back at it.
// In the save: s.led.p is one short entry a person, [kind, number, square feet], and each town keeps `by`, which blocks are whose, written in runs.
{
const C = 32, NAME = { '': 'Neighbor', gang: 'Crew', yard: 'Yard pro', cut: 'Sod cutter', run: 'Road roller', tag: 'Tagalong', you: 'You' }, YOU = 0, AWAY = -1, OLD = -2, num = n => Math.floor(n).toLocaleString('en-US');
window.Ledger = w => {
  const { s } = w, K = s.led ||= { next: 1, of: {}, p: { 0: ['you', 0, 0] } }, own = new Map(), owed = new Map(); let doer = YOU, look = null, text = null;
  const kind = h => h?.[4]?.t || '', idOf = h => kind(h) === 'tag' ? h[4].who : h[6], give = (h, v) => { if (kind(h) === 'tag') h[4].who = v; else { while (h.length < 6) h.push(null); h[6] = v; } };
  const hire = t => { const v = K.next++; K.p[v] = [t, K.of[t] = (K.of[t] || 0) + 1, 0]; return v; };
  // The four people of a crew count as one.
  function id(homes, k) { const h = homes[k], had = idOf(h); if (had != null) return had; const t = kind(h); if (t !== 'gang') { const v = hire(t); give(h, v); return v; } const all = homes.filter(q => kind(q) === 'gang'), a = all.indexOf(h) >> 2 << 2, four = all.slice(a, a + 4), v = four.map(idOf).find(q => q != null) ?? hire(t); for (const q of four) if (idOf(q) == null) give(q, v); return v; }
  const key = (i, j) => (Math.floor(i / C) + 4096) * 8192 + Math.floor(j / C) + 4096, add = (v, n) => { if (K.p[v]) K.p[v][2] += n; };
  // Whoever lays the most in a block ends up with it. A lawn from before anyone was counting stays nobody's.
  function mark(k, v) { let q = own.get(k); if (!q) { const n = w.grass(k); own.set(k, q = n > 200 ? [OLD, n] : [v, 0]); } text = null; if (q[0] === v) q[1]++; else if (--q[1] < 0) { q[0] = v; q[1] = 1; } }
  // Work done out of sight is shared out by how much each of them gets done.
  function share(q, n) { const W = q.homes.map(h => w.rate(h)), all = W.reduce((a, b) => a + b, 0); if (all > 0) q.homes.forEach((h, k) => { if (W[k]) add(id(q.homes, k), n * W[k] / all); }); }
  const settle = () => { for (const [q, n] of owed) share(q, n); owed.clear(); }, name = v => v === AWAY ? 'Everyone, while you were away' : v === OLD ? 'From before anyone kept track' : K.p[v] ? v === YOU ? 'You' : `${NAME[K.p[v][0]] || 'Helper'} ${K.p[v][1]}` : 'Somebody', tint = v => v === YOU ? [48, 95, 66] : v < 0 ? [90, 8, 72] : [(v * 137.5 + 170) % 360, 72, 66];
  const api = {
    turn(k) { doer = k == null ? YOU : id(s.homes, k); }, laid(i, j) { add(doer, 1); mark(key(i, j), doer); }, count() { add(doer, 1); }, credit(list, n) { for (const t of list) { t.who ??= hire('tag'); add(t.who, n / list.length); } },
    away(q, n) { if (!(n > 0)) return; const m = (owed.get(q) || 0) + n; if (m < 500) owed.set(q, m); else { owed.delete(q); share(q, m); } }, filled(k) { if (!own.has(k)) { own.set(k, [w.grass(k) > 900 ? OLD : AWAY, 64]); text = null; } },
    keep(was, now) { was.forEach((h, k) => { const v = h && idOf(h); if (v != null && now[k] && idOf(now[k]) == null) give(now[k], v); }); },
    // Runs of neighboring blocks with one owner: how far from the last run, how long, whose.
    pack() { settle(); if (text != null) return text; const L = [...own].sort((a, b) => a[0] - b[0]), o = []; let at = 0; for (let i = 0; i < L.length;) { const [k, [v]] = L[i]; let n = 1; while (L[i + n]?.[0] === k + n && L[i + n][1][0] === v) n++; o.push((k - at).toString(36) + (n > 1 ? '.' + n.toString(36) : '') + ':' + (v + 2).toString(36)); at = k + n; i += n; } return text = o.join(' '); },
    open(t) { own.clear(); text = null; look = null; let at = 0; for (const e of t ? t.split(' ') : []) { const [a, v] = e.split(':'), [d, n = '1'] = a.split('.'); at += parseInt(d, 36); for (let i = parseInt(n, 36); i--;) own.set(at++, [parseInt(v, 36) - 2, 64]); } },
    total(ids) { settle(); return [...new Set(ids)].reduce((n, v) => n + (K.p[v]?.[2] || 0), 0); }, ids: (homes, ks) => ks.map(k => id(homes, k)), name, you: () => K.p[YOU][2], at: (x, z) => own.get(key(x, z))?.[0],
    // Look down at everything somebody laid in this town. With nobody named, everyone's at once, each in their own color.
    show(ids) {
      const set = ids && new Set(ids), L = [...own].filter(([, q]) => !set || set.has(q[0])).sort((a, b) => a[0] - b[0]); if (!L.length) return w.toast(ids ? 'Nothing in this town yet that is mostly theirs' : 'Nobody has laid anything here since the count began'); const runs = []; let far = 0; for (const [k, [v]] of L) { const r = runs.at(-1); if (r && r.k + r.n === k && r.v === v) r.n++; else runs.push({ k, n: 1, v }); }
      for (const r of runs) { r.x = (Math.floor(r.k / 8192) - 4096) * C; r.z = (r.k % 8192 - 4096) * C; r.d = Math.hypot(r.x - s.x, r.z + r.n * 16 - s.z); } runs.sort((a, b) => a.d - b.d); far = runs[Math.floor((runs.length - 1) * .95)].d; look = { runs: runs.slice(0, 1500), up: false }; w.rise(Math.max(1500, Math.min(6e4, far * 2 + 600))); const who = ids && [...set]; w.toast(!ids ? 'Everyone in their own color. Point at a patch to see whose it is.' : `${who.length > 1 ? `These ${who.length}` : name(who[0])}: ${num(api.total(who))} sq ft laid in all`);
    },
    get showing() { return !!look; }, K, own,
    draw(x, o) {
      if (!look) return; if (o.dist > 900) look.up = true; else { if (look.up && !o.rising) look = null; return; } if (o.dist > 2e5) return;
      for (const r of look.runs) { const p = [[r.x, r.z], [r.x + C, r.z], [r.x + C, r.z + r.n * C], [r.x, r.z + r.n * C]].map(q => o.ground(...q)); if (p.some(q => !q)) continue; const [h, a, b] = tint(r.v); x.fillStyle = `hsla(${h},${a}%,${b}%,.55)`; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.fill(); if (o.dist < 6e3) continue; x.strokeStyle = x.fillStyle; x.lineWidth = 2; x.stroke(); }
      const v = o.point && own.get(key(...o.point))?.[0]; if (v != null) o.label(v > -1 ? `${name(v)}, ${num(api.total([v]))} sq ft in all` : name(v));
    },
  };
  return api;
};
}
