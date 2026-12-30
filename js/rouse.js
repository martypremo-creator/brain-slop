// How you find out that a building woke up. Only one you can see makes a show of it: warm light climbs it from the ground to the roof, slowly, and a few words sit on it.
// One that wakes close by but out of view waits a while for you to turn around. The rest are only counted.
// Safety: a show comes up once and goes down once. Nothing here repeats, and only a few run together.
{
const HOLD = 45, SHOWS = 3, calm = () => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch { return false; } }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// h: near, cell and names from the town's map, lift(x, z) for the ground there, basis() for the camera, view(), here() for where you stand, open() when buildings can be seen at all, light(b, stage, seconds, top) with -1 seconds for a plain slow fade, said(b), fmt.
window.Rouse = h => {
  let held = new Map(), going = [], tags = [], look = 0, quiet = 0, known = [];
  const big = b => !!b.mark || b.h > 85 || b.a > 3e4, mid = b => [(b.box[0] + b.box[2]) / 2, (b.box[1] + b.box[3]) / 2];
  const name = b => { if (b.n) return b.n; for (const v of h.names()) for (const q of v.k || []) if (MapTiles.within(b.p, q.x, q.z)) return q.n; return ''; };
  const spot = (x, y, z) => { const c = h.basis(), [mx, mz] = h.here(), d = [x - mx - c.pos[0], y - c.pos[1], z - mz - c.pos[2]], f = dot(d, c.fw), [W, H] = h.view(); return f < 1 ? null : [W / 2 + dot(d, c.rt) / f * c.f, H / 2 - dot(d, c.up) / f * c.f, Math.hypot(...d)]; };
  // Is there a clear line from the camera to some part of it?
  function seen(b) {
    if (!h.open()) return false; const c = h.basis(), [mx, mz] = h.here(), [W, H] = h.view(), ex = mx + c.pos[0], ey = c.pos[1], ez = mz + c.pos[2], [cx, cz] = mid(b), y0 = h.lift(cx, cz), px = clamp(ex, b.box[0], b.box[2]), pz = clamp(ez, b.box[1], b.box[3]);
    for (const [x, z] of [[cx, cz], [px, pz]]) for (const e of [.85, .45, .12]) { const y = y0 + b.h * e, p = spot(x, y, z); if (!p || p[0] < W * .04 || p[0] > W * .96 || p[1] < H * .03 || p[1] > H * .9 || (p[2] > 450 && b.h / p[2] < .05)) continue;
      const n = Math.ceil(p[2] / 5); let ok = true; for (let i = 1; i < n && ok; i++) { const t = i / n, X = ex + (x - ex) * t, Y = ey + (y - ey) * t, Z = ez + (z - ez) * t; if (Y < h.lift(X, Z) - 1) ok = false; else if (h.cell(Math.floor(X), Math.floor(Z)) === 1) { const on = h.near(X, Z, 0).filter(q => MapTiles.within(q.p, X, Z)); if (on.some(q => q.uid === b.uid)) break; if (on.some(q => h.lift(X, Z) + q.h > Y)) ok = false; } }
      if (ok) return true; }
    return false;
  }
  const side = b => { const c = h.basis(), [x, z] = mid(b), [mx, mz] = h.here(), d = Math.hypot(x - mx, z - mz) || 1; return [clamp(((x - mx) * c.rt[0] + (z - mz) * c.rt[2]) / d, -1, 1) * .8, d]; };
  const ring = (b, st, soft = 1) => { const [pan, d] = side(b), v = .05 * soft * clamp(1.15 - d / (big(b) ? 2500 : 700), .25, 1); Sfx.swell?.(big(b) ? [[196, 294], [196, 294, 392], [196, 294, 392, 494]][st - 1] : [[392], [392, 494], [392, 494, 587]][st - 1], pan, v, big(b) ? 3.4 : 1.8); };
  const words = (b, st) => big(b) ? ['The first lights are on', 'The lights are on', 'Wide awake'][st - 1] : ["The porch light's on", "Somebody's home", 'Flowers out front'][st - 1];
  function tag(q, life) { const box = document.getElementById('stage'); if (!box) return; const e = document.createElement('p'), n = name(q.b); e.className = 'rouse' + (big(q.b) ? ' big' : ''); for (const [k, t] of [['b', n || words(q.b, q.st)], ['span', (n ? words(q.b, q.st) + ' ' : '') + '+' + h.fmt(q.pay)]]) { const i = document.createElement(k); i.textContent = t; e.append(i); } e.setAttribute('role', 'status'); box.append(e); tags.push({ e, b: q.b, t: 0, life }); place(); }
  function place() { const [W, H] = h.view(), open = h.open(); for (const q of tags) { const [x, z] = mid(q.b), p = open && spot(x, h.lift(x, z) + q.b.h + 4, z), on = !!p && p[0] > 0 && p[0] < W && q.t < q.life; q.e.classList.toggle('on', on && q.t > .05); if (p) q.e.style.transform = `translate(${clamp(p[0], 130, Math.max(130, W - 130)).toFixed(1)}px,${clamp(p[1], Math.min(H * .4, 240), H * .62).toFixed(1)}px) translate(-50%,-100%)`; } }
  function miss(q) { quiet++; const n = big(q.b) && name(q.b); if (n && !known.includes(n)) known = [n, ...known].slice(0, 3); h.light(q.b, q.st, -1); }
  function show(q) { const B = big(q.b), top = q.st < 2 ? Math.min(q.b.h, B ? q.b.h * .35 : 12) : q.b.h, sec = B ? clamp(7 + q.b.h / 30, 10, 16) : clamp(7 + top / 25, 8, 11); h.light(q.b, q.st, calm() ? -1 : sec, top); ring(q.b, q.st); going.push(sec + 2); if (B || tags.filter(t => t.t < t.life).length < 2) tag(q, B ? sec + 3 : 8); }
  return {
    // How far along a building looks right now: one still waiting to be seen looks the way it did.
    stage: (b, st) => held.get(b.uid)?.was ?? st,
    add(b, was, st, pay) { const o = held.get(b.uid); if (o) { o.st = st; o.pay += pay; return; } const q = { b, was, st, pay, t: 0 }, [, d] = side(b); if (d > (big(b) ? 2500 : 600)) return miss(q); held.set(b.uid, q); if (d < 90 && !seen(b)) ring(b, st, .5); },
    step(dt) { going = going.map(t => t - dt).filter(t => t > 0); for (const q of tags) q.t += dt; tags = tags.filter(q => q.t < q.life + 1.5 || void q.e.remove()); for (const q of held.values()) q.t += dt;
      if ((look -= dt) > 0) return; look = .4; let n = 0; for (const [k, q] of [...held].sort((a, b) => big(b[1].b) - big(a[1].b) || side(a[1].b)[1] - side(b[1].b)[1])) if (q.t > HOLD) { held.delete(k); miss(q); } else if (going.length < SHOWS && n++ < 12 && seen(q.b)) { held.delete(k); show(q); break; } },
    place, seen, get held() { return held.size; }, get going() { return going.length; }, get quiet() { return quiet; },
    line: () => quiet ? [`${quiet.toLocaleString('en-US')} ${quiet > 1 ? 'buildings' : 'building'} woke up while you were looking elsewhere${known.length ? ', like ' + known.join(' and ').replace(/ and (?=.* and )/, ', ') : ''}`] : [],
    clear() { for (const q of tags) q.e.remove(); held = new Map(); going = []; tags = []; quiet = 0; known = []; } };
};
}
