// Turf the Planet's own screen: a ring of grass that grows as you lay it, and opens into a wheel for hiring and upgrades.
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
  other: `<path d="M8 30h32v8H8z"/><path class="g" d="${blades(9, 39, 30, 16, 14)}"/>`, // anything new, until it has a drawing
};
const PEOPLE = ['kid', 'gang', 'yard', 'cut'];
const COIN = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="url(#rcoin)"/><circle cx="12" cy="12" r="8.300" fill="none" stroke="#8c5215" stroke-opacity=".6" stroke-width=".7"/><path d="M12 17.500V11M12 13C8 13 7 10.500 7 8c3.500 0 5 1.800 5 5zM12 11.500c0-3 1.500-4.700 4.800-4.700 0 2.700-1.300 4.700-4.800 4.700z" fill="#8c5215" stroke="#8c5215" stroke-width=".8"/></svg>';
const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="rgold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#e9b872"/></linearGradient><linearGradient id="rgrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4ec6a"/><stop offset="1" stop-color="#4a9a2c"/></linearGradient><radialGradient id="rcoin" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff3c0"/><stop offset=".45" stop-color="#f3bf52"/><stop offset="1" stop-color="#a9641d"/></radialGradient></defs></svg>';
// What the ring is filling up to, in square feet. The last one is the town itself.
const SIZES = [[6, 'a doormat'], [42, 'a king-size bed'], [162, 'a parking space'], [320, 'a school bus'], [1744, 'a volleyball court'], [2808, 'a tennis court'], [4700, 'a basketball court'], [17000, 'a hockey rink'], [43560, 'an acre'], [57600, 'a football field'], [435600, 'ten acres'], [1306800, 'thirty acres'], [4356000, 'a hundred acres'], [27878400, 'a square mile'], [278784000, 'ten square miles']];

let cur = null, stamp = 0, fill = 0, coins = 0, puff = 0, last = 0, pick = '', order = '', goal = '', dress = false;
const num = n => Math.floor(n).toLocaleString('en-US');
function put(el, t) { if (el.textContent !== t) el.textContent = t; }
function target() { const s = cur.s, all = cur.peek?.().plan?.map?.area || 0, town = cur.peek?.().T?.name; if (!s.town) return null; const q = SIZES.find(q => q[0] > s.laid && (!all || q[0] < all)); return q || (all ? [all, 'all of ' + town] : null); }

// One blade at a time, leaning a little in the wind. Everything here moves slowly on purpose.
function ring(c, R, n, h, upto, t) {
  const w = c.clientWidth, d = Math.min(devicePixelRatio || 1, 2); if (!w) return; if (c.width !== Math.round(w * d)) c.width = c.height = Math.round(w * d);
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, w * d / 2, w * d / 2); x.clearRect(-w, -w, 2 * w, 2 * w); x.strokeStyle = 'rgba(255,244,220,.34)'; x.lineWidth = 1; x.beginPath(); x.arc(0, 0, R, 0, 7); x.stroke();
  for (let i = 0; i < n; i++) { const a = i / n; if (a >= upto) break; const k = h * (.65 + .55 * Math.abs(Math.sin(i * 2.31 + 1))) * (1 + puff * .16) * Math.min(1, .25 + (upto - a) / .03 * .75), l = Math.sin(i * 1.7) * h * .3 + Math.sin(t * .9 + i * .21) * h * .13, b = Math.max(1, h * .085);
    x.save(); x.rotate(a * 6.28318); x.fillStyle = `hsl(${88 + Math.sin(i * 3.3) * 14} 62% ${44 + Math.sin(i * 5.1) * 13}%)`; x.beginPath(); x.moveTo(-b, -R + 1); x.quadraticCurveTo(l * .1 - b, -R - k * .6, l, -R - k); x.quadraticCurveTo(l * .5 + b, -R - k * .5, b, -R + 1); x.fill(); x.restore();
    if (i % 42 === 14 && a < upto - .03) { x.save(); x.rotate(a * 6.28318); x.translate(l * .5, -R - h * .95); x.fillStyle = '#fff8ea'; for (let q = 0; q < 5; q++) { x.beginPath(); x.ellipse(Math.sin(q * 1.2566) * h * .11, -Math.cos(q * 1.2566) * h * .11, h * .085, h * .085, 0, 0, 7); x.fill(); } x.fillStyle = '#f3bf52'; x.beginPath(); x.arc(0, 0, h * .065, 0, 7); x.fill(); x.restore(); } }
}
function frame(t) {
  if (!cur) return; requestAnimationFrame(frame); const dt = Math.min(.1, (t - last) / 1000); if (dt < .03) return; last = t;
  const q = target(), f = q ? Math.min(1, cur.s.laid / q[0]) : 0, c = cur.s.coins; fill += (f - fill) * Math.min(1, dt * 1.6); if (Math.abs(f - fill) < .0005 || still.matches) fill = f;
  if (c > coins + .5) puff = Math.min(1, puff + dt * 3); else puff = Math.max(0, puff - dt); coins += (c - coins) * Math.min(1, dt * 7); if (Math.abs(c - coins) < 1) coins = c; put($('rcoins'), fmt(coins));
  const T = still.matches ? 0 : t / 1000; if (still.matches) puff = 0; const small = innerWidth <= 700, S = $('rsmall').clientWidth; ring($('rsmall'), S / 2 - 24, 96, S < 150 ? 14 : 17, fill, T); if (open()) { const B = $('rbig').clientWidth; ring($('rbig'), B / 2 - 32, 250, small ? 15 : 22, fill, T); }
}
const open = () => $('game').classList.contains('open');
const shown = () => cur.shop.filter(it => !$('b-' + it.id).hidden).sort((a, b) => PEOPLE.includes(b.id) - PEOPLE.includes(a.id));

function place() { // spread whatever is for sale evenly around the big ring
  const W = $('stage').clientWidth, H = $('stage').clientHeight, small = W <= 700, L = shown(), key = [W, H, ...L.map(q => q.id)].join(); if (key === order || !W) return; order = key;
  const size = small ? Math.min(58, H * .085) : Math.min(84, H * .11), ry = small ? Math.min(H * .25, 230) : Math.min(H * .355, 330), rx = small ? W / 2 - size / 2 - 8 : Math.min(ry * 1.14, (W - 250 - size) / 2 - 12), R = small ? Math.min(rx, ry) - size * .5 - 20 : Math.min(rx, ry) - size * .5 - Math.min(62, H * .077), cx = small ? W / 2 : Math.min(W / 2, W - 246 - rx - size / 2), cy = small ? ry + size * .5 + 26 : H / 2, st = $('shop').style;
  st.setProperty('--cx', cx + 'px'); st.setProperty('--cy', cy + 'px'); st.setProperty('--R', R + 'px'); st.setProperty('--size', size + 'px'); st.setProperty('--foot', cy + ry + size * .5 + 26 + 'px');
  const lead = L.filter(q => PEOPLE.includes(q.id)).length; L.forEach((it, i) => { const a = (i - (lead - 1) / 2) / L.length * 6.28318 - 1.5708, b = $('b-' + it.id); b.style.left = cx + Math.cos(a) * rx + 'px'; b.style.top = cy + Math.sin(a) * ry + 'px'; });
}
function choose(k) { if (pick === k) return; pick = k; tell(); }
function tell() {
  const L = shown(); if (!L.some(q => q.id === pick)) pick = (L.find(q => canBuy(cur, q)) || L[0])?.id || ''; const it = cur.shop.find(q => q.id === pick); if (!it) return;
  for (const q of cur.shop) $('b-' + q.id).toggleAttribute('data-on', q === it); const m = maxed(cur, it), c = canBuy(cur, it), n = lvl(cur, it.id);
  put($('rname'), it.name); put($('rdesc'), it.desc()); put($('rprice'), m ? 'All you can get' : fmt(costOf(cur, it))); $('rcost').classList.toggle('no', !c && !m); $('rcost').classList.toggle('max', m); put($('rown'), n ? PEOPLE.includes(it.id) ? `${n} hired` : `Bought ${n} times`.replace('1 times', 'once') : '');
}

window.Ring = {
  get on() { return !!cur; },
  start(g) {
    cur = g; order = pick = goal = ''; coins = g.s.coins; fill = 0; puff = 0; document.body.classList.add('ring');
    if (!dress) { dress = true; document.body.insertAdjacentHTML('beforeend', DEFS); $('stage').insertAdjacentHTML('beforeend', '<div id="rtown"><b></b><span></span></div><div id="rsod" role="img"></div><button id="rtrips">Towns</button>'); $('rtrips').onclick = () => cur?.trips(); }
    $('pane').innerHTML = `<canvas id="rsmall"></canvas><span>${COIN}<b id="rcoins"></b></span>`; const S = $('shop');
    for (const it of g.shop) $('b-' + it.id).insertAdjacentHTML('beforeend', `<svg class="art" viewBox="0 0 48 48" aria-hidden="true">${ART[it.id] || ART.other}</svg>`);
    const mid = document.createElement('div'); mid.id = 'rmid'; mid.innerHTML = `<canvas id="rbig"></canvas><h2 id="rname"></h2><p id="rdesc"></p><p id="rcost">${COIN}<span id="rprice"></span></p><p id="rown"></p>`; S.prepend(mid);
    const side = document.createElement('div'); side.id = 'rside'; for (const b of [...S.querySelectorAll('[data-t]'), ...['mute', 'snd', 'rate', 'back'].map($), S.querySelector('[data-u]'), S.querySelector('[data-r]')]) side.append(b); if ($('extra')) side.prepend($('extra')); S.append(side);
    put($('barb'), 'Update, keep progress'); if (stamp++ === 0) S.addEventListener('click', tap, true); last = performance.now(); requestAnimationFrame(frame);
  },
  stop() { if (!cur) return; cur = null; document.body.classList.remove('ring'); $('game').classList.remove('open'); $('top').append($('pane'), $('mute'), $('snd'), $('rate')); $('top').prepend($('back')); $('pane').textContent = ''; $('pane').removeAttribute('aria-label'); $('pane').removeAttribute('aria-expanded'); put($('barb'), 'Update now'); },
  tick() {
    const s = cur.s, T = cur.peek?.().T, q = target(), n = shown().filter(it => canBuy(cur, it)).length; put($('rtown').firstChild, s.town && T ? T.name : 'Earth');
    put($('rtown').lastChild, !s.town ? 'All dirt so far. Pick a town.' : q ? `${num(s.laid)} of ${num(q[0])} sq ft, ${q[1]}` : `${num(s.laid)} sq ft of grass`);
    if (q) { if (goal && goal !== q[1] && cur.s.town.join() === this.at && SIZES.some(z => z[1] === goal && z[0] <= s.laid)) this.say?.(`That's ${goal} of grass`); goal = q[1]; } else goal = ''; this.at = s.town ? s.town.join() : '';
    $('pane').classList.toggle('buy', n > 0); $('pane').setAttribute('aria-label', `Hire and upgrade. ${num(s.coins)} coins, ${n} you can buy`); $('pane').setAttribute('aria-expanded', open());
    const C = s.town ? Math.min(cur.carry?.() || 0, 14) : 0, k = Math.min(Math.floor(s.sod || 0), C), key = C + '/' + k; if ($('rsod').dataset.k !== key) { $('rsod').dataset.k = key; $('rsod').setAttribute('aria-label', `${k} of ${C} pieces of sod`); $('rsod').innerHTML = Array.from({ length: C }, (_, i) => `<i${i < k ? ' class="on"' : ''}></i>`).join(''); }
    if (open()) { place(); tell(); }
  },
  toggle(v) { if (!cur) return; $('game').classList.toggle('open', v); order = ''; cur.ptr.down = false; if (open()) { if (document.pointerLockElement) document.exitPointerLock(); this.tick(); } $('pane').setAttribute('aria-expanded', open()); },
};
// A finger has no hover, so the first tap reads and the second one buys. Clicking past the wheel, or using a tool, puts it away.
function tap(e) { if (!cur) return; const b = e.target.closest('button'); if (!b) { if (!e.target.closest('#rmid,#rside')) Ring.toggle(false); return; } if (b.dataset.i) { const k = cur.shop[b.dataset.i].id; if (finger && pick !== k) e.stopPropagation(); choose(k); } else if (b.dataset.t) setTimeout(() => Ring.toggle(false)); }
let finger = false; addEventListener('pointerdown', e => { finger = e.pointerType === 'touch'; }, true); addEventListener('keydown', () => { finger = false; }, true);
for (const ev of ['pointerover', 'focusin']) $('shop').addEventListener(ev, e => { if (!cur || finger || e.pointerType === 'touch') return; const b = e.target.closest?.('button[data-i]'); if (b) choose(cur.shop[b.dataset.i].id); });
addEventListener('keydown', e => { if (!cur || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /TEXTAREA|INPUT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (k === 'e') Ring.toggle(); else if (k === 'escape' && open()) Ring.toggle(false); });
addEventListener('resize', () => { order = ''; });
}
