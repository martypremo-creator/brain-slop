// Turf the Planet's own screen: a ring of grass that grows as you lay it, and opens a plain list of upgrades and people to hire.
// The buttons are the shell's; this file only dresses and places them. No other game uses it.
{
const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)');
const blades = (x0, x1, y, n, h, s = 1) => { let d = ''; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n, k = h * (.7 + .5 * Math.abs(Math.sin(i * 2.7 + s))), l = Math.sin(i * 1.9 + s) * 2.2; d += `M${(x - 1).toFixed(1)} ${y}Q${(x + l * .2).toFixed(1)} ${(y - k * .6).toFixed(1)} ${(x + l).toFixed(1)} ${(y - k).toFixed(1)}Q${(x + 1 + l * .4).toFixed(1)} ${(y - k * .5).toFixed(1)} ${(x + 1).toFixed(1)} ${y}`; } return d; };
// Line drawings on a 48 square. g is grass, y is lamplight, l is line only.
const ART = {
  hands: '<path d="M15 36V27l-6.5-7.500c-1.800-2.400 1-4.400 3-2.600l4.500 4V9.600c0-2.900 4-2.900 4 0V18 7c0-2.900 4.200-2.900 4.200 0v11-9.600c0-2.900 4.100-2.900 4.100 0V19v-6.200c0-2.900 3.900-2.900 3.900 0V26c0 4.200-1.700 6.400-3.200 8.500V36z"/><path d="M14 36h16v6.500H14z"/><path class="l" d="M17.500 38v2.600M20.500 38v2.600M23.500 38v2.600M26.500 38v2.600M19 25.500c3-1.500 6-1.500 9 0"/>',
  stack: `<path d="M6 33l17 7 19-7v5l-19 7-17-7z"/><path d="M6 25l17 7 19-7v5l-19 7-17-7z"/><path class="g" d="M6 20l19-7 17 6v3l-19 7.500L6 23z"/><path class="g" d="${blades(9, 24, 24, 8, 7)}${blades(23, 40, 23, 8, 8, 2)}${blades(15, 34, 18, 8, 8, 4)}"/>`,
  grow: '<path d="M5 41c4-8 10-10.500 19-10.500S39 33 43 41z"/><path class="l" d="M24 32V17M12 38h4M20 36h3M29 38h5"/><path class="g" d="M24 22C13 22 9 15 9 8c9 0 15 4 15 14zM24 17c0-8 5-12 13-12 0 7-4 12-13 12z"/><path class="l" d="M13 11c5 2 8 5 10 9M33 8c-4 2-6 4-8 7"/>',
  arms: '<path d="M8 41L31 14l2 1.700L10 43z"/><path d="M26 9l12 10.500-1.600 1.800L24.400 10.800z"/><path class="l" d="M26 9.500c4-3 6-3 8-2.500M29 12c4-3 6-3 8-2.300M32 14.700c4-3 6-3 8-2.200M35 17.300c4-2.800 5.500-2.600 7.500-2"/>',
  boots: '<path d="M14 6h15v18c1 4 5 5 9 6.500 3 1 4 3 4 6H14z"/><path d="M12.500 36.500h30V41H28l-1.500-1.500H22V41h-9.500z"/><path class="l" d="M14 11h15M23 15h6M23 19h6M24 23h6M27 27l5-1.500M36 30c-2 1.500-3 3-3 6"/>',
  kid: '<path d="M8 43c0-9 6-13.500 16-13.500S40 34 40 43z"/><path d="M15 19c0 13 18 13 18 0z"/><path d="M12.500 19.500C11 5 37 5 35.500 19.500z"/><path class="l" d="M19 10c-1 3-1 6-.8 9M24 8.800v10.400M29 10c1 3 1 6 .8 9M20 30c2 3 6 3 8 0"/>',
  gang: [[35, 15, .62], [13, 15, .62], [29.5, 20, .78], [17, 24, .9]].map(([x, y, s]) => `<g transform="translate(${x - 24 * s} ${y - 19 * s + 4}) scale(${s})"><path d="M8 43c0-9 6-13.500 16-13.500S40 34 40 43z"/><circle cx="24" cy="19" r="9"/><path d="M14.500 17C14.500 5 33.500 5 33.500 17z"/></g>`).join(''),
  yard: `<path d="M11 20v16h26V20z"/><path d="M6 22L24 7l18 15-2 2.200L24 11 8 24.200z"/><path class="y" d="M15 24h6v5.500h-6z"/><path d="M26 24.500h6.500V36H26z"/><path class="g" d="${blades(4, 44, 42, 20, 8)}"/><path class="l" d="M4 42.500h40"/>`,
  cut: '<path class="l" d="M7 9l10 17M4.500 8.500h7M13 15l-2 5"/><path d="M15 25h18l5 6v6H13z"/><path d="M20 18h10v7H20z"/><circle cx="18" cy="37.500" r="5"/><circle cx="35" cy="38.500" r="4"/><path class="l" d="M22 20.500h6M18 29h12"/><circle class="y" cx="18" cy="37.500" r="1.500"/><circle class="y" cx="35" cy="38.500" r="1.200"/>',
  roll: `<path class="g" d="M15 13h27v22H15z"/><path class="g" d="${blades(18, 42, 13, 11, 5)}"/><ellipse cx="15" cy="24" rx="8.500" ry="11"/><path class="l" d="M15 17.500c4.500 0 5 11 .5 11.800-3.500 0-4-7.800-.6-8 2 0 2 4.500.4 4.700M27 13v22M35 13v22"/>`,
  gear: '<circle cx="15" cy="32" r="9"/><circle class="y" cx="15" cy="32" r="3"/><circle cx="37" cy="36" r="5"/><path d="M22 32V20h5l3 7h11v7h-1.500M12 22h10"/><path class="l" d="M36 27v-8M22 14l5 2M14 22v-5h6"/><path class="g" d="M4 43h40v1.500H4z"/>',
  run: `<path d="M17 6h14l9 37H8z"/><path class="g" d="M21.500 6h5l3 37h-11z"/><path class="g" d="${blades(18, 30, 43, 9, 5)}"/><path class="l" d="M14 20l-1 5M12 31l-1 6M34 20l1 5M36 31l1 6"/>`,
  tag: '<circle cx="17" cy="12" r="5.500"/><path d="M9 34c0-9 2-14 8-14s8 5 8 14z"/><circle cx="34" cy="20" r="4.500"/><path d="M27.500 38c0-7 1.500-11.500 6.500-11.500S40.500 31 40.500 38z"/><path class="g" d="M4 38h40v4H4z"/><path class="l" d="M13 42v-6M20 42v-6"/>',
  ride: '<ellipse cx="10" cy="32" rx="7" ry="10"/><path class="g" d="M10 22h9v20h-9c9-2 9-18 0-20z"/><path d="M19 24h13v9H19z"/><circle cx="35" cy="34" r="8.500"/><circle class="y" cx="35" cy="34" r="3"/><path class="l" d="M30 24l-3-8M24 15l6 2M38 25v-9M36 25h6M4 43.500h40"/>',
  jump: '<path d="M24 5c-7 0-12 5-12 11.500C12 25 24 38 24 38s12-13 12-21.500C36 10 31 5 24 5z"/><circle class="y" cx="24" cy="16.500" r="4.500"/><path class="l" d="M12 40c3 3.500 21 3.500 24 0"/>',
  other: `<path d="M8 30h32v8H8z"/><path class="g" d="${blades(9, 39, 30, 16, 14)}"/>`, // anything new, until it has a drawing
};
const PEOPLE = ['kid', 'gang', 'yard', 'cut', 'run', 'tag'];
// What each one does for you, short enough to read at a glance. A new item can bring its own `what`; otherwise its own description is used.
const WHAT = { hands: 'Lay each square faster', stack: 'Carry more sod out onto bare dirt', grow: 'Squares you lay yourself pay more', arms: 'Reach farther without walking', boots: 'Walk and jog faster', roll: 'Each piece covers more ground', kid: 'Lays grass around this spot', gang: 'Four people rolling out grass, block by block', yard: 'Does yards first, to light up houses', cut: 'One person with a machine, a block at a time', gear: 'Crews lay wider strips, and faster' };
const COIN = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="url(#rcoin)"/><circle cx="12" cy="12" r="8.300" fill="none" stroke="#8c5215" stroke-opacity=".6" stroke-width=".7"/><path d="M12 17.500V11M12 13C8 13 7 10.500 7 8c3.500 0 5 1.800 5 5zM12 11.500c0-3 1.500-4.700 4.800-4.700 0 2.700-1.300 4.700-4.800 4.700z" fill="#8c5215" stroke="#8c5215" stroke-width=".8"/></svg>';
const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="rgold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#e9b872"/></linearGradient><linearGradient id="rgrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4ec6a"/><stop offset="1" stop-color="#4a9a2c"/></linearGradient><radialGradient id="rcoin" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff3c0"/><stop offset=".45" stop-color="#f3bf52"/><stop offset="1" stop-color="#a9641d"/></radialGradient></defs></svg>';
// What the ring is filling up to, in square feet. The last one is the town itself.
const SIZES = [[6, 'a doormat'], [42, 'a king-size bed'], [162, 'a parking space'], [320, 'a school bus'], [1744, 'a volleyball court'], [2808, 'a tennis court'], [4700, 'a basketball court'], [17000, 'a hockey rink'], [43560, 'an acre'], [57600, 'a football field'], [435600, 'ten acres'], [1306800, 'thirty acres'], [4356000, 'a hundred acres'], [27878400, 'a square mile'], [278784000, 'ten square miles']];

let cur = null, stamp = 0, fill = 0, coins = 0, puff = 0, last = 0, goal = '', dress = false, ready = [], fresh = {}, rang = 0, listed = '';
const num = n => Math.floor(n).toLocaleString('en-US');
const put = (el, t) => { if (el.textContent !== t) el.textContent = t; }; // a const: a function here would replace the drawing function of the same name that the older games use
function target() { const s = cur.s, all = cur.peek?.().goal || 0, town = cur.peek?.().T?.name; if (!s.town) return null; const q = SIZES.find(q => q[0] > s.laid && (!all || q[0] < all)); return q || (all ? [all, 'all of ' + town] : null); }

// In words, what the ring is counting: how close this lawn is to something you can picture.
const pct = (a, b) => { const p = a / b * 100; return p >= 1 ? Math.floor(p) + '%' : p >= .01 ? p.toFixed(2) + '%' : 'A sliver'; };
function share(v) { const p = v * 100; return p >= 1 ? p.toFixed(1) + '%' : p > 0 ? p.toFixed(Math.min(18, 2 - Math.floor(Math.log10(p)))).replace(/0+$/, '') + '%' : '0%'; }
const land = () => cur.peek?.().goal || 0; // the town's land without its water
// How much of everything is green. The screen shows the town and the planet; the rest opens from the word under them. In Turf the Planet it is in Go somewhere too.
let linesAt = 0;
function levels(now) { const on = !!cur.s.town && !cur.night; if ($('rmore').hidden === on) $('rmore').hidden = !on; if (on && now - linesAt > 1000) { linesAt = now; Reach.levels(cur); } } // asks the map, a little at a time, which county each town is in
// Where you are, from the planet down to the town. Picking one opens what is inside it, most done first, all the way down again.
function progress(key) {
  const g = cur; let was = ''; const show = () => {
    const { root, all } = Reach.tree(g, key), at = key && all.get(key), chain = []; if (!at) for (let n = root; n; n = n.kids.find(q => q.here)) chain.push(n);
    const list = at ? at.kids : chain, rest = at && Math.floor(at.laid - at.kids.reduce((n, q) => n + q.laid, 0)), part = q => q.land ? q.laid / q.land * 100 : 0, low = Math.min(...list.map(part).filter(Boolean)), dec = low < 1e9 ? Math.max(1, Math.min(14, 1 - Math.floor(Math.log10(low)))) : 1;
    const rows = list.map(q => [q.name, `${num(q.laid)} sq ft${q.here && at ? ', you are here' : ''}`, q.town ? () => { if (!q.town.here) q.town.go(); } : () => progress(q.key), q.land ? part(q).toFixed(dec) + '%' : '']);
    if (rest > 0) rows.push([g.s.foot?.line?.length ? 'Along the road' : 'Everywhere else', `${num(rest)} sq ft`, () => progress(key), '']);
    if (at) rows.unshift([`Back to ${at.up ? at.up.key === 'planet' ? 'the planet' : Reach.the(at.up.name) : 'where you are'}`, '', () => progress(at.up?.key), '']);
    const sig = JSON.stringify(rows); if (sig === was) return; const box = $('tl'), top = box.scrollTop, on = was ? [...box.children].indexOf(document.activeElement) : -1; was = sig; if ($('tw').open) $('tw').close(); Ring.pick(at ? `${at.name} by progress` : 'Progress', rows, null); for (const b of box.children) b.classList.add('prog'); box.firstChild?.classList.toggle('up', !!at); box.scrollTop = top; if (on >= 0) box.children[on]?.focus(); mine = box.firstChild; };
  let mine = null; show(); const t = setInterval(() => { if (cur !== g || !$('tw').open || $('tl').firstChild !== mine) return clearInterval(t); show(); }, 1500); // the map may still be answering
}
// What you can afford stays above it all.
function lift() {
  const top = !$('rmore').hidden ? Math.round($('stage').getBoundingClientRect().bottom - $('rtown').getBoundingClientRect().top + 8) : 0, up = top ? top + 'px' : ''; if ($('rready').style.bottom !== up) $('rready').style.bottom = up;
}
function about(q) { const s = cur.s, T = cur.peek?.().T?.name, a = land(); return !s.town ? 'Lay grass anywhere on Earth. The ring fills as you go.' : !q ? `${num(s.laid)} sq ft, and every bit of it is green.` : /^all /.test(q[1]) ? `The ring is ${T} itself: ${num(s.laid)} of ${num(q[0])} sq ft, ${share(s.laid / q[0])} done.` : `The ring fills toward your next goal, ${q[1]} of grass: ${num(s.laid)} of ${num(q[0])} sq ft.${a ? ` ${T} as a whole is ${share(s.laid / a)} done.` : ''}`; }

// One blade at a time, leaning a little in the wind. Everything here moves slowly on purpose.
function ring(c, R, n, h, upto, t) {
  const w = c.clientWidth, d = Math.min(devicePixelRatio || 1, 2); if (!w) return; if (c.width !== Math.round(w * d)) c.width = c.height = Math.round(w * d);
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, w * d / 2, w * d / 2); x.clearRect(-w, -w, 2 * w, 2 * w); x.strokeStyle = 'rgba(255,244,220,.34)'; x.lineWidth = 1; x.beginPath(); x.arc(0, 0, R, 0, 7); x.stroke();
  for (let i = 0; i < n; i++) { const a = i / n; if (a >= upto) break; const k = h * (.65 + .55 * Math.abs(Math.sin(i * 2.31 + 1))) * (1 + puff * .16) * Math.min(1, .25 + (upto - a) / .03 * .75), l = Math.sin(i * 1.7) * h * .3 + Math.sin(t * .9 + i * .21) * h * .13, b = Math.max(1, h * .085);
    x.save(); x.rotate(a * 6.28318); x.fillStyle = `hsl(${88 + Math.sin(i * 3.3) * 14} 62% ${44 + Math.sin(i * 5.1) * 13}%)`; x.beginPath(); x.moveTo(-b, -R + 1); x.quadraticCurveTo(l * .1 - b, -R - k * .6, l, -R - k); x.quadraticCurveTo(l * .5 + b, -R - k * .5, b, -R + 1); x.fill(); x.restore();
    if (i % 42 === 14 && a < upto - .03) { x.save(); x.rotate(a * 6.28318); x.translate(l * .5, -R - h * .95); x.fillStyle = '#fff8ea'; for (let q = 0; q < 5; q++) { x.beginPath(); x.ellipse(Math.sin(q * 1.2566) * h * .11, -Math.cos(q * 1.2566) * h * .11, h * .085, h * .085, 0, 0, 7); x.fill(); } x.fillStyle = '#f3bf52'; x.beginPath(); x.arc(0, 0, h * .065, 0, 7); x.fill(); x.restore(); } }
}
// Which way the camera faces. Up on the dial is straight ahead, and it says so in words too. The map runs x east, z south.
const WAYS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
const DIAL = `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle class="l" r="33"/><path class="at" d="M0-53l5-8h-10z"/><g>${Array.from({ length: 24 }, (_, i) => `<path class="l" d="M0-33v${i % 6 ? 4 : 0}" transform="rotate(${i * 15})"/>`).join('')}<g class="see"></g><path class="n" d="M0-15l5 15h-10z"/><path class="s" d="M0 15l5-15h-10z"/>${['N', 'E', 'S', 'W'].map((k, i) => `<g transform="rotate(${i * 90}) translate(0 -33)"><circle class="bg" r="9"/><text class="${k}">${k}</text></g>`).join('')}</g></svg><span></span>`;
let faced = null, marks = '', seen = 0;
// Small gold dots around the dial lead to the best known sights, bigger the closer you are. No names: you find out what it is when you get there.
function dots(g) { const m = cur.peek?.().plan?.map, o = m?.org; let l = []; if (o && typeof famousBy !== 'undefined') { const F = MapTiles.frame(o); l = famousBy(o.la, o.lo).map(q => [...F.feet(q.la, q.lo), q.w]).map(([x, z, w]) => [x - cur.s.x, z - cur.s.z, w]).map(([x, z, w]) => ({ d: Math.hypot(x, z), a: Math.round(Math.atan2(x, -z) * 57.2958), w })).filter(q => q.d > 250 && q.d < 32000).sort((a, b) => a.d / a.w - b.d / b.w); l = l.filter((q, i) => !l.slice(0, i).some(p => Math.abs((q.a - p.a + 540) % 360 - 180) < 14)).slice(0, 4); }
  const k = l.map(q => q.a + ',' + (q.r = +(5 - 2.6 * Math.min(1, Math.sqrt(q.d / 20000))).toFixed(1))).join(); if (k === marks) return; marks = k; g.querySelector('.see').innerHTML = l.map(q => `<circle r="${q.r}" transform="rotate(${q.a}) translate(0 -47)"/>`).join(''); }
function compass() {
  const c = cur.peek?.().cam, el = $('rway'), off = !c || !cur.s.town || c.dist > 3e3; if (el.hidden !== off) el.hidden = off; if (off) return;
  const g = el.querySelector('svg>g'); if ((seen = (seen + 1) % 15) === 1 || !marks) dots(g); const d = Math.round(c.yaw * 572.958) / 10; if (d === faced) return; faced = d; g.setAttribute('transform', `rotate(${d})`); for (const q of g.querySelectorAll('text')) q.setAttribute('transform', `rotate(${-d - 'NESW'.indexOf(q.textContent) * 90})`);
  put(el.lastChild, 'Facing ' + WAYS[((Math.round(-d / 45) % 8) + 8) % 8]);
}
function frame(t) {
  if (!cur) return; requestAnimationFrame(frame); const dt = Math.min(.1, (t - last) / 1000); if (dt < .03) return; last = t; compass();
  const q = target(), f = q ? Math.min(1, cur.s.laid / q[0]) : 0, c = cur.s.coins; fill += (f - fill) * Math.min(1, dt * 1.6); if (Math.abs(f - fill) < .0005 || still.matches) fill = f;
  if (c > coins + .5) puff = Math.min(1, puff + dt * 3); else puff = Math.max(0, puff - dt); coins += (c - coins) * Math.min(1, dt * 7); if (Math.abs(c - coins) < 1) coins = c; put($('rcoins'), fmt(coins));
  const T = still.matches ? 0 : t / 1000; if (still.matches) puff = 0; const S = $('rsmall').clientWidth; ring($('rsmall'), S / 2 - 24, 96, S < 150 ? 14 : 17, fill, T);
}
const open = () => $('game').classList.contains('open');
const shown = () => cur.shop.filter(it => !$('b-' + it.id).hidden);

// What you can afford right now, newest first. A new one says so once, softly, then shrinks to a small line you can still click. The ring itself says how many there are.
function offers(now) {
  const can = shown().filter(q => canBuy(cur, q)), ids = can.map(q => q.id); if (!ready) ready = can.sort((a, b) => costOf(cur, b) - costOf(cur, a)).map(q => q.id);
  else { const add = ids.filter(k => !ready.includes(k)); ready = [...add, ...ready.filter(k => ids.includes(k))]; for (const k of add) fresh[k] = now; if (add.length && now - rang > 5000) { rang = now; Sfx.blip(660, .16, 'sine', .05, 0); } }
  put($('rcount'), ids.length ? `${ids.length} ready` : ''); const top = ready.slice(0, innerWidth <= 700 ? 2 : 3), key = top.map(k => k + costOf(cur, cur.shop.find(q => q.id === k)) + (now - (fresh[k] ?? -1e9) < 8000 ? '!' : '')).join(); if (key === listed || $('rready').matches(':active')) return; const was = listed; listed = key;
  $('rready').replaceChildren(...top.map(k => { const it = cur.shop.find(q => q.id === k), b = document.createElement('button'), hot = now - (fresh[k] ?? -1e9) < 8000; b.dataset.id = k; b.className = hot ? was.includes(k + costOf(cur, it)) ? 'hot' : 'hot in' : ''; b.innerHTML = `<svg class="art" viewBox="0 0 48 48" aria-hidden="true">${ART[k] || ART.other}</svg><span></span><i></i>`; put(b.children[1], hot ? `${it.name} is ready` : it.name); put(b.children[2], fmt(costOf(cur, it))); return b; }));
}
// Everyone you have hired, in this town and the others. Neighbors working close together share a line.
const KIND = { gang: ['Crew of four'], cut: ['Sod cutter', 'sod cutters'], yard: ['Yard pro', 'yard pros'], run: ['Road roller', 'road rollers'], tag: ['Tagalong', 'tagalongs'], '': ['Neighbor', 'neighbors'] };
const spotOf = (h, o) => o ? [o.x, o.z] : h[5] || [h[0], h[1]];
function far(dx, dz) { const d = Math.hypot(dx, dz), w = WAYS[((Math.round(Math.atan2(dx, -dz) / Math.PI * 4) % 8) + 8) % 8]; return d < 60 ? 'right here' : d < 2000 ? `${num(Math.round(d / 10) * 10)} ft ${w}` : `${(d / 5280).toFixed(1)} miles ${w}`; }
function people() {
  const s = cur.s, out = [], add = (k, name, homes, team) => {
    const L = []; homes.forEach((h, i) => { if (!h || h[4]?.t === 'gang' && h[4].i) return; const t = h[4]?.t || '', [x, z] = spotOf(h, team?.[i]), near = t !== 'gang' && L.find(q => q.t === t && Math.hypot(q.x - x, q.z - z) < 300); if (near) { near.n++; near.all.push(i); } else L.push({ k, name, homes, all: [i], t: KIND[t] ? t : '', i, x, z, n: 1, d: team ? Math.hypot(x - s.x, z - s.z) : i }); }); out.push(...L.sort((a, b) => a.d - b.d)); };
  if (s.town) add(s.town.join(), cur.peek().T.name, s.homes || [], cur.peek().team || []); for (const [k, q] of Object.entries(s.towns || {})) if (q.homes?.length) add(k, q.name, q.homes); return out;
}
// Going to someone puts you beside them. They carry on working. The spot you left is kept, so you can go back.
let hop = null, lastAt = null;
const land1 = (x, z, paid) => { const no = !paid && cur.locked?.(); if (no) Ring.say(no); else if (!cur.peek().inside) cur.go(x, z); }; // jumping inside a town can be something you have to earn: locked() then says how
function reach(h) { if (h.at) return land1(...h.at, h.paid); const q = cur.s.homes?.[h.i]; if (q) { const [x, z] = spotOf(q, cur.peek().team?.[h.i]); land1(x + 4, z + 5); } }
function travel(h) { if (cur.s.town?.join() === h.k) return reach(h); const r = cur.ranks().find(r => r.k === h.k); if (r) { hop = { ...h, by: performance.now() + 60000 }; r.go(); } }
const goBack = () => { const b = cur.s.back; if (b) travel({ k: b.k, at: [b.x, b.z] }); };
function follow() {
  const s = cur.s, k = s.town?.join(); if (!k) return; const now = () => ({ k, x: s.x, z: s.z, name: cur.peek().T?.name });
  if (lastAt && (lastAt.k !== k || Math.hypot(lastAt.x - s.x, lastAt.z - s.z) > 150)) s.back = lastAt;
  if (hop && hop.k === k) { const h = hop; hop = null; reach(h); } else if (hop && performance.now() > hop.by) hop = null; lastAt = now();
}
// Go and find them, or look down at everything they have laid here.
function work(q, B) { const ids = B.ids(q.homes, q.all), n = num(B.total(ids)); Ring.pick(q.n < 2 ? KIND[q.t][0] : `${q.n} ${KIND[q.t][1]}`, [['Go to them', cur.where?.(q.x, q.z) || q.name, () => travel(q), far(q.x - cur.s.x, q.z - cur.s.z)], ['See what they laid', `${n} sq ft so far`, () => B.show(ids), '']], null); }
function meet() {
  const s = cur.s, here = s.town?.join(), b = s.back, B = cur.book, rows = people().map(q => [q.n < 2 ? KIND[q.t][0] : `${q.n} ${KIND[q.t][1]}`, (q.k === here && cur.where?.length > 1 && cur.where(q.x, q.z) || q.name) + (B ? `. ${num(B.total(B.ids(q.homes, q.all)))} sq ft laid` : ''), () => B && q.k === here ? work(q, B) : travel(q), q.k === here ? far(q.x - s.x, q.z - s.z) : 'another town']);
  if (B) { const v = B.at(s.x, s.z); rows.unshift(['See who laid what', `${v != null && v > -1 ? `You are standing on ${v ? B.name(v) + '’s' : 'your own'} work. ` : 'Grass from before this list has no name on it. '}You laid ${num(B.you())} sq ft yourself`, () => B.show(), '']); }
  rows.unshift(...(cur.road?.() || [])); if (b) rows.unshift(['Back to where you were', b.name || '', goBack, b.k === here ? far(b.x - s.x, b.z - s.z) : 'another town']); Ring.pick('Your people', rows, null);
}
// Home spots: a few places you pay for once and can always get back to, from anywhere. They live in the save as s.spots, and what you call them goes nowhere else.
const SPOT = [500, 5000, 50000];
function name(title, then) {
  const row = n => [n, 'Call it this', () => then(n)]; Ring.pick(title, ['Home', cur.peek().T.name, 'Good view'].filter(n => !(cur.s.spots || []).some(q => q.name === n)).map(row), q => [row(q.trim().slice(0, 30))], { ask: 'Give it a name', hint: 'Home', head: 'Or use one of these' });
}
function spots() {
  const s = cur.s, L = s.spots || [], here = s.town.join(), cost = SPOT[L.length], spot = n => ({ name: n, k: here, town: cur.peek().T.name, x: Math.round(s.x), z: Math.round(s.z) });
  const rows = L.map(q => [q.name, q.town, () => travel({ k: q.k, at: [q.x, q.z], paid: true }), q.k === here ? far(q.x - s.x, q.z - s.z) : 'another town']);
  if (cost) rows.push(['Keep the spot you are standing on', s.coins >= cost ? 'Name it, then come back any time, from any town' : `You have ${fmt(s.coins)} of ${num(cost)} coins`, () => { if (s.coins < cost) return Ring.say(`That takes ${num(cost)} coins`); name('Name this spot', n => { if (cur.s !== s || s.coins < cost || SPOT[(s.spots || []).length] !== cost) return; const q = spot(n); s.coins -= cost; (s.spots ||= []).push(q); Ring.say('Home spot kept'); }); }, `${num(cost)} coins`]);
  if (L.length) rows.push(['Rename or move one', 'Free', () => Ring.pick('Rename or move', L.flatMap(q => [[`Rename ${q.name}`, q.town, () => name(`Rename ${q.name}`, n => { q.name = n; })], [`Move ${q.name} to where you stand`, `From ${q.town}`, () => { Object.assign(q, spot(q.name)); Ring.say('Home spot moved'); }]]), null)]);
  Ring.pick('Home spots', rows, null);
}
// One window for getting anywhere: your own spots first, then everyone and everything else, and a box that finds places here and towns anywhere.
let finds = null;
function goWindow() {
  if (cur?.night) return cur.trips();
  const g = cur, s = g.s; if (!s.town) return g.trips(); const here = s.town.join(), b = s.back, up = g.peek().cam.dist > 5e4, spot = (q, label, note, paid) => [label, note, () => travel({ k: q.k, at: [q.x, q.z], paid }), q.k === here ? far(q.x - s.x, q.z - s.z) : 'another town'], towns = Object.keys(s.towns || {}).length, n = people().length, F = finds = {};
  const rows = (s.spots || []).map(q => spot(q, q.name, q.town, true)); if (b) rows.push(spot(b, 'Back where you were', b.name || ''));
  if (n) rows.push(['Your people', '', meet, `${(s.homes?.length || 0) + Object.values(s.towns || {}).reduce((t, q) => t + (q.homes?.length || 0), 0)} hired`]); if (g.tools[3][2]()) rows.push(['Places around here', '', () => g.sights(), g.ride?.() ? 'first ride free' : '']);
  if (!cur.haunt) rows.push(['Progress', '', () => progress(), 'city to planet']); if (towns) rows.push(['Your towns', '', () => g.trips(), `${towns} more`]); const c = SPOT[(s.spots || []).length]; rows.push(['Home spots', '', spots, c ? 'keep this spot' : 'rename or move']); rows.push([up ? 'Come back down' : 'Look from space', '', g.tools[0][1]]);
  g.trips('', null, (t, l, find) => { F.town = find; }); g.sights((t, l, find) => { F.place = find; if (finds === F && $('tw').open && $('tq').value.trim().length > 1) $('tq').oninput(); });
  Ring.pick('Go somewhere', rows, q => { const t = F.town?.(q) || [], p = (F.place?.(q) || []).slice(0, 5), same = t[0]?.[0].toLowerCase() === q.trim().toLowerCase(), out = same ? [...t.slice(0, 1), ...p, ...t.slice(1)] : [...p, ...t]; out.more = t.more; return out; }, { ask: 'Type a place around here, or any town or famous park', hint: 'Union Station, Paris, Zion', head: 'Or pick one', none: 'Nothing by that name.' });
}
// Every control in one plain list. Picking a line does it, where it is something to do.
const mouse = () => matchMedia('(pointer:fine)').matches;
function keys() {
  const g = cur, no = () => {}, t = n => g.tools[n]; if (!g) return; Ring.toggle(false);
  Ring.pick('Controls', [['Walk', '', no, 'W A S D'], ['Run', '', no, 'Shift'], ['Hop', '', no, 'Tap Space'], ['Look around', '', no, 'Right-drag, or Q and E'], ['Lay grass', '', no, 'Hold left mouse'], ['Zoom, out to space', '', no, 'Scroll'], ['Upgrades', '', () => Ring.toggle(true), 'Tab'], ['Map of your green, and back', '', () => g.atlas(), 'M'], ['Go somewhere', '', goWindow, 'J'],
    ...(cur.s.back ? [['Back where you were', '', goBack, 'B']] : []), ...(t(7) ? [['Keep going by itself', '', () => g.keep(), 'F']] : []), ...(t(8)?.[2]() ? [[t(8)[0], '', () => g.mount(), 'R']] : []), ['Call your crew over', '', () => g.call(), 'H'], ['Through your own eyes', '', t(5)[1], 'V'], ['Grass or the real ground', '', () => g.swap(), 'G'], ['This list', '', no, 'C'], ['Pause and options, or close anything', '', () => pauseGame(), 'Esc']], null, { tight: true });
}
const fold = all => { const o = document.getElementById('ropt'); o.parentNode.classList.toggle('all', all); put(o, all ? 'Fewer options' : 'Options'); o.setAttribute('aria-expanded', all); };
function tell() {
  put($('rdesc'), about(target())); put($('rcash'), `${fmt(Math.floor(cur.s.coins))} coins`);
  for (const it of shown()) { const b = $('b-' + it.id), n = lvl(cur, it.id), m = maxed(cur, it), t = !n ? '' : PEOPLE.includes(it.id) ? `${n} hired` : `Level ${n}`; put(b.querySelector('em'), m && it.id === 'gang' ? it.desc() : it.what || WHAT[it.id] || it.desc()); if (b.firstChild.dataset.n !== t) b.firstChild.dataset.n = t; }
}

window.Ring = {
  get on() { return !!cur; },
  start(g) {
    cur = g; linesAt = -1e9; goal = listed = ''; faced = null; ready = null; fresh = {}; hop = lastAt = null; coins = g.s.coins; fill = 0; puff = 0; document.body.classList.add('ring');
    if (!dress) { dress = true; document.body.insertAdjacentHTML('beforeend', DEFS); $('stage').insertAdjacentHTML('beforeend', '<div id="rtown"><b></b><span></span><span id="rearth"></span><button id="rmore" hidden>Progress</button><span></span></div><div id="rsod" role="img"></div><div id="rbig" hidden></div><div id="rready" role="status"></div><button id="rfolk" hidden>People</button><button id="rcome" hidden></button><button id="rtrips" data-key="J">Go somewhere</button><button id="rkeys" data-key="C">Controls</button><button id="rmenu">Main menu</button><div id="rway" hidden>' + DIAL + '</div><div id="where"></div>'); $('rmore').onclick = () => cur && progress(); $('rtrips').onclick = () => cur && goWindow(); $('rfolk').onclick = () => cur && meet(); $('rkeys').onclick = keys; $('rmenu').onclick = () => cur && toMenu(); $('rcome').onclick = () => cur?.coming?.()?.look(); $('rready').onclick = e => { const b = e.target.closest('button'); if (!b || !cur) return; $('b-' + b.dataset.id).click(); }; }
    $('pane').innerHTML = `<canvas id="rsmall"></canvas><span>${COIN}<b id="rcoins"></b><small id="rcount"></small></span>`; const S = $('shop');
    const head = document.createElement('div'); head.id = 'rhead'; head.innerHTML = '<h2>Upgrades</h2><p id="rcash"></p>';
    const wrap = document.createElement('div'), list = document.createElement('div'); wrap.id = 'rwrap'; list.id = 'rlist'; list.innerHTML = '<div id="rme"><h3>For you</h3></div><div id="rcrew"><h3>People to hire</h3></div><p id="rdesc"></p>'; window.Still?.row(list, g); wrap.append(list); S.prepend(head, wrap);
    for (const it of g.shop) { const b = $('b-' + it.id); b.insertAdjacentHTML('beforeend', `<svg class="art" viewBox="0 0 48 48" aria-hidden="true">${ART[it.id] || ART.other}</svg><em></em>`); $(PEOPLE.includes(it.id) ? 'rcrew' : 'rme').append(b); }
    const st = document.createElement('button'); st.id = 'rstats'; st.dataset.key = 'P'; st.onclick = () => { Stats.toggle(); Ring.toggle(false); };
    const side = document.createElement('div'); side.id = 'rside'; for (const b of [...S.querySelectorAll('[data-t]'), ...['mute', 'snd', 'rate', 'back'].map($), S.querySelector('[data-u]'), $('extra'), S.querySelector('[data-r]')]) if (b) side.append(b);
    for (const b of side.querySelectorAll('[data-t]')) { const k = { 'Call the crew': 'H', 'Switch view': 'V', 'Keep going by itself': 'F', 'Climb on your roller': 'R', 'Climb off your roller': 'R' }[b.textContent]; if (k) b.dataset.key = k; if (/^(Look from space|Go to a)/.test(b.textContent)) b.classList.add('gone'); if (['4', '5', '6'].includes(b.dataset.t)) b.classList.add('opt'); } // the ways to travel all live in one window
    const go = document.createElement('button'); go.id = 'rgo'; go.dataset.key = 'J'; go.textContent = 'Go somewhere'; go.onclick = () => { Ring.toggle(false); goWindow(); }; side.prepend(go); side.querySelector('#rate').after(st);
    // Only what you reach for while playing shows at first. Settings, numbers and starting over wait behind Options.
    const opt = document.createElement('button'), at = q => side.querySelector(q), back = at('#back'), up = at('[data-u]'); opt.id = 'ropt'; for (const b of side.querySelectorAll('#mute,#snd,#rate,#rstats,#extra,[data-r]')) b.classList.add('opt'); if (!g.say) back.classList.add('opt'); opt.onclick = () => fold(!side.classList.contains('all'));
    side.append(...[...side.children].filter(b => b.dataset.t && !b.classList.contains('opt')), ...(g.say ? [back] : []), opt, ...side.querySelectorAll('.opt')); at('#rstats').after(...(g.say ? [] : [back]), ...(up ? [up] : [])); if (up && !up.hidden) { const n = document.createElement('button'); n.id = 'rnew'; n.className = 'opt'; n.textContent = "What's new"; n.onclick = () => whatsNew(); up.after(n); } wrap.append(side); fold(false); put($('back'), g.home ? g.home : g.say ? 'Back to Turf the Planet' : 'Main menu');
    const x = document.createElement('button'); x.id = 'rclose'; x.innerHTML = 'Close<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20"/></svg>'; x.onclick = () => Ring.toggle(false); S.append(x);
    $('pane').dataset.key = 'Tab'; if (g.s.total > 200 && mouse()) try { if (!localStorage.getItem('slop.keys')) { localStorage.setItem('slop.keys', 1); setTimeout(() => cur === g && Ring.say?.('New keys: Tab opens Upgrades, Shift runs. C lists them all.', 12000), 4000); } } catch {}
    put($('barb'), 'Update, keep progress'); if (stamp++ === 0) S.addEventListener('click', tap, true); last = performance.now(); requestAnimationFrame(frame);
  },
  stop() { if (!cur) return; cur = null; for (const k of ['mute', 'snd', 'rate', 'back']) $(k).classList.remove('opt'); document.body.classList.remove('ring'); $('game').classList.remove('open'); $('top').append($('pane'), $('mute'), $('snd'), $('rate')); $('top').prepend($('back')); put($('back'), 'Back'); $('pane').textContent = ''; delete $('pane').dataset.key; $('pane').removeAttribute('aria-label'); $('pane').removeAttribute('aria-expanded'); put($('barb'), 'Update now'); },
  tick() {
    const s = cur.s, T = cur.peek?.().T, q = target(), n = shown().filter(it => canBuy(cur, it)).length; put($('rtown').firstChild, s.town && T ? T.name : 'Earth');
    put($('where'), cur.where?.() || '');
    put($('rtown').children[1], !s.town ? 'All dirt so far. Pick a town.' : land() ? `${share(s.laid / land())} done, ${num(s.laid)} sq ft` : `${num(s.laid)} sq ft of grass`); put($('rearth'), s.town && cur.earth && !cur.night ? `${share(s.total / cur.earth)} of the planet` : ''); levels(performance.now()); const N = s.town && cur.night?.(); $('rtrips').hidden = $('rgo').hidden = !!cur.night; if (N) put($('rtown').children[1], N[0]); put($('rtown').lastChild, N ? N[1] : q ? `Next goal: ${q[1]}, ${pct(s.laid, q[0])} there` : ''); lift();
    if (q) { if (goal && goal !== q[1] && cur.s.town.join() === this.at && SIZES.some(z => z[1] === goal && z[0] <= s.laid)) this.say?.(`That's ${goal} of grass`); goal = q[1]; } else goal = ''; this.at = s.town ? s.town.join() : '';
    $('pane').classList.toggle('buy', n > 0); $('pane').setAttribute('aria-label', `Hire and upgrade. ${num(s.coins)} coins, ${n} you can buy`); $('pane').setAttribute('aria-expanded', open());
    const C = s.town ? Math.min(cur.carry?.() || 0, 14) : 0, k = Math.min(Math.floor(s.sod || 0), C), key = C + '/' + k; if ($('rsod').dataset.k !== key) { $('rsod').dataset.k = key; $('rsod').setAttribute('aria-label', `${k} of ${C} pieces of sod`); $('rsod').innerHTML = Array.from({ length: C }, (_, i) => `<i${i < k ? ' class="on"' : ''}></i>`).join(''); }
    const G = s.town && cur.bigs?.(); if ($('rbig').hidden !== !G) $('rbig').hidden = !G; if (G) put($('rbig'), G[0] ? `${G[0]} of ${G[1]} big pieces${G[3] && G[0] < G[1] ? ', back faster by this light' : ''}` : `Big pieces used up, one back every ${G[2]} s`);
    const R = s.town && cur.coming?.(); if ($('rcome').hidden !== !R) $('rcome').hidden = !R; if (R) { put($('rcome'), innerWidth > 700 ? `${R.n > 1 ? `${R.n} Tagalongs` : 'Tagalong'} on the way: ${R.far}, ${R.when}` : `${R.n > 1 ? `${R.n} Tagalongs` : 'Tagalong'} here in ${R.when}`); }
    follow(); $('rfolk').hidden = !s.town || !(s.homes?.length || s.foot?.go.length || Object.values(s.towns || {}).some(q => q.homes?.length)); offers(performance.now()); if (open()) { tell(); put($('rstats'), Stats.on ? 'Hide stats' : 'Show stats'); }
  },
  keys: () => cur && keys(),
  toggle(v) { if (!cur) return; $('game').classList.toggle('open', v); cur.ptr.down = false; if (open()) { fold(false); if (document.pointerLockElement) document.exitPointerLock(); this.tick(); } $('pane').setAttribute('aria-expanded', open()); },
};
// Clicking past the list, or using a tool, puts it away.
function tap(e) { if (!cur) return; const b = e.target.closest('button'); if (!b) { if (!e.target.closest('#rlist,#rside,#rhead')) Ring.toggle(false); } else if (b.dataset.t) setTimeout(() => Ring.toggle(false)); }
// The windows close the same way: click anywhere outside.
for (const d of document.querySelectorAll('dialog')) d.addEventListener('pointerdown', e => { if (!cur || e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); });
// Tab opens and closes the list, and the arrows move through it, so it works without a mouse too.
addEventListener('keydown', e => {
  if (!cur || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /TEXTAREA|INPUT/.test(e.target.tagName)) return; if (e.key === 'Tab') { e.preventDefault(); if (!e.repeat) Ring.toggle(); return; }
  if (!open() || !/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); const l = [...$('shop').querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled), i = l.indexOf(document.activeElement); l[i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length]?.focus();
}, true);
addEventListener('keydown', e => { if (!cur || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /TEXTAREA|INPUT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (k === 'c') keys(); else if (k === 'm') { Ring.toggle(false); cur.atlas?.(); } else if (k === 'j') { Ring.toggle(false); goWindow(); } else if (k === 'b' && cur.s.back) { Ring.toggle(false); goBack(); } else if (k === 'escape' && open()) Ring.toggle(false); });
}
