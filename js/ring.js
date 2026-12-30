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
  other: `<path d="M8 30h32v8H8z"/><path class="g" d="${blades(9, 39, 30, 16, 14)}"/>`, // anything new, until it has a drawing
};
const PEOPLE = ['kid', 'gang', 'yard', 'cut'];
// What each one does for you, short enough to read at a glance. A new item can bring its own `what`; otherwise its own description is used.
const WHAT = { hands: 'Lay each square faster', stack: 'Carry more sod at once', grow: 'New sod faster, out on bare ground', arms: 'Reach farther without walking', boots: 'Walk and jog faster', roll: 'Each piece covers more ground', kid: 'Lays grass around this spot', gang: 'Four people rolling out grass, block by block', yard: 'Does yards first, to light up houses', cut: 'One person with a machine, a block at a time', gear: 'Crews lay wider strips, and faster' };
const COIN = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="url(#rcoin)"/><circle cx="12" cy="12" r="8.300" fill="none" stroke="#8c5215" stroke-opacity=".6" stroke-width=".7"/><path d="M12 17.500V11M12 13C8 13 7 10.500 7 8c3.500 0 5 1.800 5 5zM12 11.500c0-3 1.500-4.700 4.800-4.700 0 2.700-1.300 4.700-4.800 4.700z" fill="#8c5215" stroke="#8c5215" stroke-width=".8"/></svg>';
const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="rgold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#e9b872"/></linearGradient><linearGradient id="rgrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4ec6a"/><stop offset="1" stop-color="#4a9a2c"/></linearGradient><radialGradient id="rcoin" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff3c0"/><stop offset=".45" stop-color="#f3bf52"/><stop offset="1" stop-color="#a9641d"/></radialGradient></defs></svg>';
// What the ring is filling up to, in square feet. The last one is the town itself.
const SIZES = [[6, 'a doormat'], [42, 'a king-size bed'], [162, 'a parking space'], [320, 'a school bus'], [1744, 'a volleyball court'], [2808, 'a tennis court'], [4700, 'a basketball court'], [17000, 'a hockey rink'], [43560, 'an acre'], [57600, 'a football field'], [435600, 'ten acres'], [1306800, 'thirty acres'], [4356000, 'a hundred acres'], [27878400, 'a square mile'], [278784000, 'ten square miles']];

let cur = null, stamp = 0, fill = 0, coins = 0, puff = 0, last = 0, best = '', why = '', bought = '', dry = 0, goal = '', dress = false, ready = [], fresh = {}, rang = 0, listed = '';
const num = n => Math.floor(n).toLocaleString('en-US');
function put(el, t) { if (el.textContent !== t) el.textContent = t; }
function target() { const s = cur.s, all = cur.peek?.().goal || 0, town = cur.peek?.().T?.name; if (!s.town) return null; const q = SIZES.find(q => q[0] > s.laid && (!all || q[0] < all)); return q || (all ? [all, 'all of ' + town] : null); }

// In words, what the ring is counting: how close this lawn is to something you can picture.
const pct = (a, b) => { const p = a / b * 100; return p >= 1 ? Math.floor(p) + '%' : p >= .01 ? p.toFixed(2) + '%' : 'A sliver'; };
function about(q) { const s = cur.s; return !s.town ? 'Lay grass anywhere on Earth. This ring grows along with it.' : !q ? `${num(s.laid)} sq ft, and every bit of it is green.` : `You have ${num(s.laid)} sq ft of grass here. The ring is full at ${num(q[0])}, ${/^all /.test(q[1]) ? q[1] : 'as big as ' + q[1]}.`; }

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
const DIAL = `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle class="l" r="33"/><path class="at" d="M0-44l5-8h-10z"/><g>${Array.from({ length: 24 }, (_, i) => `<path class="l" d="M0-33v${i % 6 ? 4 : 0}" transform="rotate(${i * 15})"/>`).join('')}<path class="n" d="M0-15l5 15h-10z"/><path class="s" d="M0 15l5-15h-10z"/>${['N', 'E', 'S', 'W'].map((k, i) => `<g transform="rotate(${i * 90}) translate(0 -33)"><circle class="bg" r="9"/><text class="${k}">${k}</text></g>`).join('')}</g></svg><span></span>`;
let faced = null;
function compass() {
  const c = cur.peek?.().cam, el = $('rway'), off = !c || !cur.s.town || c.dist > 3e3; if (el.hidden !== off) el.hidden = off; if (off) return;
  const d = Math.round(c.yaw * 572.958) / 10; if (d === faced) return; faced = d; const g = el.querySelector('svg>g'); g.setAttribute('transform', `rotate(${d})`); for (const q of g.querySelectorAll('text')) q.setAttribute('transform', `rotate(${-d - 'NESW'.indexOf(q.textContent) * 90})`);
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

// One suggestion at a time. It only changes when you open the list or buy something, never under your finger.
function advise(force) {
  const key = JSON.stringify(cur.s.lv || {}) + shown().length; if (!force && key === bought) return; bought = key;
  const L = shown().filter(q => !maxed(cur, q)), has = k => L.find(q => q.id === k), cheap = [...L].sort((a, b) => costOf(cur, a) - costOf(cur, b))[0];
  const it = dry > .3 && has('grow') || !lvl(cur, 'kid') && has('kid') || cheap; best = it?.id || '';
  why = !it ? '' : it.id === 'grow' && dry > .3 ? 'You keep running out of sod. This brings it faster.' : it.id === 'kid' && !lvl(cur, 'kid') ? 'Someone who keeps laying grass while you look around.' : (it.what || WHAT[it.id] || it.desc()) + '. Cheapest one right now.';
}
// What you can afford right now, newest first. A new one says so once, softly, and then stays put until you buy it or can't.
function offers(now) {
  const can = shown().filter(q => canBuy(cur, q)), ids = can.map(q => q.id); if (!ready) ready = can.sort((a, b) => costOf(cur, b) - costOf(cur, a)).map(q => q.id);
  else { const add = ids.filter(k => !ready.includes(k)); ready = [...add, ...ready.filter(k => ids.includes(k))]; for (const k of add) fresh[k] = now; if (add.length && now - rang > 5000) { rang = now; Sfx.blip(660, .16, 'sine', .05, 0); } }
  put($('rcount'), ids.length ? `${ids.length} ready` : ''); const top = ready.slice(0, innerWidth <= 700 ? 2 : 3), more = ready.length - top.length, key = top.map(k => k + costOf(cur, cur.shop.find(q => q.id === k)) + (now - (fresh[k] ?? -1e9) < 8000 ? '!' : '')).join() + more; if (key === listed || $('rready').matches(':active')) return; const was = listed; listed = key;
  $('rready').replaceChildren(...top.map(k => { const it = cur.shop.find(q => q.id === k), b = document.createElement('button'), hot = now - (fresh[k] ?? -1e9) < 8000; b.dataset.id = k; b.className = hot ? was.includes(k + costOf(cur, it)) ? 'hot' : 'hot in' : ''; b.innerHTML = `<svg class="art" viewBox="0 0 48 48" aria-hidden="true">${ART[k] || ART.other}</svg><span></span><i></i>`; put(b.children[1], hot ? `${it.name} is ready` : it.name); put(b.children[2], fmt(costOf(cur, it))); return b; }));
  if (more > 0) { const b = document.createElement('button'); b.dataset.more = 1; b.className = 'more'; put(b, `${more} more ready`); $('rready').append(b); }
}
function tell() {
  advise(); put($('rdesc'), about(target())); put($('rcash'), `${fmt(Math.floor(cur.s.coins))} coins`);
  for (const it of shown()) { const b = $('b-' + it.id), n = lvl(cur, it.id), m = maxed(cur, it), t = !n ? '' : PEOPLE.includes(it.id) ? `${n} hired` : `Level ${n}`; put(b.querySelector('em'), m && it.id === 'gang' ? it.desc() : it.what || WHAT[it.id] || it.desc()); if (b.firstChild.dataset.n !== t) b.firstChild.dataset.n = t; }
  const it = cur.shop.find(q => q.id === best), B = $('rbest'); B.hidden = !it; if (!it) return; const c = canBuy(cur, it); B.classList.toggle('can', c); if (B.dataset.k !== it.id) { B.dataset.k = it.id; B.querySelector('svg').innerHTML = ART[it.id] || ART.other; }
  put(B.querySelector('span'), it.name); put(B.querySelector('em'), why); put(B.querySelector('i'), fmt(costOf(cur, it))); put(B.querySelector('small'), c ? 'Good next buy' : `Save up for this, ${fmt(Math.ceil(costOf(cur, it) - cur.s.coins))} to go`);
}

window.Ring = {
  get on() { return !!cur; },
  start(g) {
    cur = g; best = bought = goal = listed = ''; dry = 0; faced = null; ready = null; fresh = {}; coins = g.s.coins; fill = 0; puff = 0; document.body.classList.add('ring');
    if (!dress) { dress = true; document.body.insertAdjacentHTML('beforeend', DEFS); $('stage').insertAdjacentHTML('beforeend', '<div id="rtown"><b></b><span></span><span></span></div><div id="rsod" role="img"></div><div id="rready" role="status"></div><button id="rtrips">Towns</button><div id="rway" hidden>' + DIAL + '</div><div id="where"></div>'); $('rtrips').onclick = () => cur?.trips(); $('rready').onclick = e => { const b = e.target.closest('button'); if (!b || !cur) return; if (b.dataset.more) Ring.toggle(true); else $('b-' + b.dataset.id).click(); }; }
    $('pane').innerHTML = `<canvas id="rsmall"></canvas><span>${COIN}<b id="rcoins"></b><small id="rcount"></small></span>`; const S = $('shop');
    const head = document.createElement('div'); head.id = 'rhead'; head.innerHTML = '<h2>Upgrades</h2><p id="rcash"></p>';
    const wrap = document.createElement('div'), list = document.createElement('div'); wrap.id = 'rwrap'; list.id = 'rlist'; list.innerHTML = '<button id="rbest"><svg class="art" viewBox="0 0 48 48" aria-hidden="true"></svg><small></small><span></span><em></em><i></i></button><div id="rme"><h3>For you</h3></div><div id="rcrew"><h3>People to hire</h3></div><p id="rdesc"></p>'; wrap.append(list); S.prepend(head, wrap);
    for (const it of g.shop) { const b = $('b-' + it.id); b.insertAdjacentHTML('beforeend', `<svg class="art" viewBox="0 0 48 48" aria-hidden="true">${ART[it.id] || ART.other}</svg><em></em>`); $(PEOPLE.includes(it.id) ? 'rcrew' : 'rme').append(b); } $('rbest').onclick = () => $('b-' + best)?.click();
    const side = document.createElement('div'); side.id = 'rside'; for (const b of [...S.querySelectorAll('[data-t]'), ...['mute', 'snd', 'rate', 'back'].map($), S.querySelector('[data-u]'), $('extra'), S.querySelector('[data-r]')]) if (b) side.append(b);
    const trip = [...side.querySelectorAll('[data-t]')].find(b => b.textContent === 'Go to a town'); if (trip) side.prepend(trip); for (const b of side.querySelectorAll('[data-t]')) { const k = { 'Call the crew': 'H', 'Switch view': 'V' }[b.textContent]; if (k) b.dataset.key = k; } wrap.append(side); put($('back'), 'All games');
    const x = document.createElement('button'); x.id = 'rclose'; x.innerHTML = 'Close<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20"/></svg>'; x.onclick = () => Ring.toggle(false); S.append(x);
    put($('barb'), 'Update, keep progress'); if (stamp++ === 0) S.addEventListener('click', tap, true); last = performance.now(); requestAnimationFrame(frame);
  },
  stop() { if (!cur) return; cur = null; document.body.classList.remove('ring'); $('game').classList.remove('open'); $('top').append($('pane'), $('mute'), $('snd'), $('rate')); $('top').prepend($('back')); put($('back'), 'Back'); $('pane').textContent = ''; $('pane').removeAttribute('aria-label'); $('pane').removeAttribute('aria-expanded'); put($('barb'), 'Update now'); },
  tick() {
    const s = cur.s, T = cur.peek?.().T, q = target(), n = shown().filter(it => canBuy(cur, it)).length; put($('rtown').firstChild, s.town && T ? T.name : 'Earth');
    put($('where'), cur.where?.() || '');
    put($('rtown').children[1], !s.town ? 'All dirt so far. Pick a town.' : `${num(s.laid)} sq ft of grass`); put($('rtown').children[2], q ? `${pct(s.laid, q[0])} of the way to ${q[1]}` : '');
    if (q) { if (goal && goal !== q[1] && cur.s.town.join() === this.at && SIZES.some(z => z[1] === goal && z[0] <= s.laid)) this.say?.(`That's ${goal} of grass`); goal = q[1]; } else goal = ''; this.at = s.town ? s.town.join() : '';
    $('pane').classList.toggle('buy', n > 0); $('pane').setAttribute('aria-label', `Hire and upgrade. ${num(s.coins)} coins, ${n} you can buy`); $('pane').setAttribute('aria-expanded', open());
    const C = s.town ? Math.min(cur.carry?.() || 0, 14) : 0, k = Math.min(Math.floor(s.sod || 0), C), key = C + '/' + k; if ($('rsod').dataset.k !== key) { $('rsod').dataset.k = key; $('rsod').setAttribute('aria-label', `${k} of ${C} pieces of sod`); $('rsod').innerHTML = Array.from({ length: C }, (_, i) => `<i${i < k ? ' class="on"' : ''}></i>`).join(''); }
    dry += ((s.town && (s.sod || 0) < 1 ? 1 : 0) - dry) * .008; offers(performance.now()); if (open()) tell();
  },
  toggle(v) { if (!cur) return; $('game').classList.toggle('open', v); cur.ptr.down = false; if (open()) { if (document.pointerLockElement) document.exitPointerLock(); advise(true); this.tick(); } $('pane').setAttribute('aria-expanded', open()); },
};
// Clicking past the list, or using a tool, puts it away.
function tap(e) { if (!cur) return; const b = e.target.closest('button'); if (!b) { if (!e.target.closest('#rlist,#rside,#rhead')) Ring.toggle(false); } else if (b.dataset.t) setTimeout(() => Ring.toggle(false)); }
// The windows close the same way: click anywhere outside.
for (const d of document.querySelectorAll('dialog')) d.addEventListener('pointerdown', e => { if (!cur || e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); });
addEventListener('keydown', e => { if (!cur || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /TEXTAREA|INPUT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (k === 'e') Ring.toggle(); else if (k === 'escape' && open()) Ring.toggle(false); });
}
