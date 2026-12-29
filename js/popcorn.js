// One tap, one kernel, and hopefully everything else.
{
const PANS = [['Mug', 60, 26], ['Skillet', 100, 66], ['Cauldron', 170, 165], ['Hot tub', 290, 420], ['Stadium', 480, 1050]], GOAL = .9;
GAMES.popcorn = { title: 'Pop Goes Everything', blurb: 'Tap one kernel. Watch it become everybody\u2019s problem.', accent: '#ff7a5c',
  poster(x, w, h, t) {
    x.fillStyle = '#d93a2b'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8503f'; for (let i = 0; i < 5; i++) x.fillRect(w * (i * .22), 0, w * .11, h);
    x.fillStyle = '#3b3a40'; x.beginPath(); x.arc(w / 2, h * .28, w * .37, 0, 7); x.fill(); x.fillStyle = '#55535c'; x.beginPath(); x.arc(w / 2, h * .28, w * .33, 0, 7); x.fill();
    for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * w * .29, on = (t * 7 % 40) > i; put(x, on ? (i & 1 ? 'pop1' : 'pop2') : 'corn', w / 2 + Math.cos(a) * d, h * .28 + Math.sin(a) * d, w / (on ? 78 : 110), 1, 1, i); }
  },
  make(sv, api) {
    const s = Object.assign({ coins: 0, lv: {}, pan: 0, best: 0, batches: 0, popped: 0, won: false, t: 0 }, sv?.s);
    let ks = [], shards = [], floats = [], taps = 0, st = 'ready', idle = 0, pop = 0, earned = 0, scale = 3, view = [800, 600], shake = 0, grid = new Map(), auto = 0;
    const CELL = 14, key = (x, y) => (Math.floor(x / CELL) + 500) * 1000 + Math.floor(y / CELL) + 500;
    const RAD = () => PANS[s.pan][1], range = () => 17 * (1 + .16 * lvl(g, 'fling')), bitsN = () => 3 + lvl(g, 'bits');
    const val = () => 1.35 ** lvl(g, 'butter');
    function fill() {
      const R = RAD() - 6, n = Math.round(PANS[s.pan][2] * (1 + .1 * lvl(g, 'corn'))); ks = []; grid = new Map(); shards = [];
      for (let i = 0; i < n; i++) { let x, y, tries = 0, bad; do { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * R; x = Math.cos(a) * d; y = Math.sin(a) * d; bad = near(x, y, 7); } while (bad && ++tries < 12);
        const k = { x, y, r: Math.random() * 6.283, p: 0, at: 0, big: Math.random() < .04 * lvl(g, 'jumbo') }; ks.push(k); const q = key(x, y); (grid.get(q) || grid.set(q, []).get(q)).push(k); }
      taps = 1 + lvl(g, 'taps'); st = 'ready'; pop = 0; earned = 0; idle = 0; auto = 0;
    }
    function near(x, y, d) { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const k of grid.get(key(x + a * CELL, y + b * CELL)) || []) if (k.p === 0 && (k.x - x) ** 2 + (k.y - y) ** 2 < (k.big ? d * 1.6 : d) ** 2) return k; return null; }
    const heat = (k, d) => { if (k.p === 0) { k.p = 1; k.at = d; } };
    function burst(k) {
      k.p = 2; k.t = 0; pop++; s.popped++; const v = val() * (k.big ? 6 : 1) * (1 + pop / 200); s.coins += v; earned += v; shake = Math.min(7, shake + .5);
      Sfx.blip(220 + Math.min(pop, 90) * 9 + Math.random() * 40, .06, 'square', .035, .02);
      const n = bitsN() * (k.big ? 3 : 1), o = Math.random() * 6.283; for (let i = 0; i < n && shards.length < 5000; i++) { const a = o + i / n * 6.283 + Math.random() * .5; shards.push([k.x, k.y, Math.cos(a), Math.sin(a), range() * (k.big ? 1.6 : 1) * (.7 + Math.random() * .6)]); }
    }
    const tap = (x, y) => { if (taps <= 0 || st === 'done') return; let b = null, bd = 1e9; for (const k of ks) if (k.p === 0) { const d = (k.x - x) ** 2 + (k.y - y) ** 2; if (d < bd) { bd = d; b = k; } } if (b) { taps--; st = 'go'; idle = 0; heat(b, .02); } };
    function finish() {
      st = 'done'; idle = 0; s.batches++; const f = pop / ks.length; s.best = Math.max(s.best, f);
      floats = [[`${Math.round(f * 100)}% popped`, `+${fmt(earned)}`]];
      if (f >= GOAL) { Sfx.tune([523, 659, 784, 1047]); if (s.pan < PANS.length - 1) { s.next = true; api.toast(`Upgrade! Next stop: ${PANS[s.pan + 1][0]}`); } else if (!s.won) { s.won = true; api.win('You popped the stadium!', 'Popcorn is now the weather. Local officials have asked for butter.'); } }
    }
    const g = { s, ptr: { x: 0, y: 0, down: false },
      shop: [
        { id: 'fling', name: 'More fling', desc: () => 'Hot bits fly further.', base: 14, mul: 2.7, cur: 'coins', max: 14 },
        { id: 'butter', name: 'Butter', desc: () => 'Each pop pays 35% more.', base: 24, mul: 2.9, cur: 'coins', max: 20 },
        { id: 'corn', name: 'Extra corn', desc: () => '10% more kernels in every pan.', base: 20, mul: 3.1, cur: 'coins', max: 10 },
        { id: 'bits', name: 'Hot bits', desc: () => `Each pop throws ${bitsN()} hot bits.`, base: 150, mul: 30, cur: 'coins', max: 5 },
        { id: 'taps', name: 'Extra tap', desc: () => 'Start one more kernel each batch.', base: 70, mul: 22, cur: 'coins', max: 5 },
        { id: 'jumbo', name: 'Jumbo kernels', desc: () => 'Some kernels are huge and very angry.', base: 700, mul: 11, cur: 'coins', max: 6, show: () => s.pan > 0 },
        { id: 'auto', name: 'Microwave', desc: () => 'Starts batches by itself.', base: 4000, mul: 1, cur: 'coins', max: 1, show: () => s.pan > 0 },
      ],
      heat: () => s.pan / 4,
      hud: () => [`${fmt(s.coins)} coins`, `${PANS[s.pan][0]}`, `${Math.round(pop / ks.length * 100)}% of ${GOAL * 100}%`],
      hint: () => st === 'ready' ? s.batches < 3 ? 'Tap a kernel to start the chain.' : '' : taps > 0 && st === 'go' ? `${taps} tap${taps > 1 ? 's' : ''} left` : '',
      stats: () => ({ minutes: +(s.t / 60).toFixed(1), pan: PANS[s.pan][0], batches: s.batches, popped: s.popped, won: s.won, lv: s.lv }),
      down(x, y) { tap((x - view[0] / 2) / scale, (y - view[1] / 2) / scale); if (st === 'done' && idle > .3) idle = 9; },
      step(dt) {
        s.t += dt; shake *= Math.exp(-dt * 9); let live = shards.length;
        for (const k of ks) { if (k.p === 1) { live++; if ((k.at -= dt) <= 0) burst(k); } else if (k.p === 2) k.t += dt; }
        for (let i = shards.length; i--;) { const b = shards[i], d = Math.min(150 * dt, b[4]); b[0] += b[2] * d; b[1] += b[3] * d; b[4] -= d; const k = near(b[0], b[1], 4.6); if (k) { heat(k, .05 + Math.random() * .12); b[4] = 0; } if (b[4] <= 0 || b[0] ** 2 + b[1] ** 2 > RAD() ** 2) { shards[i] = shards[shards.length - 1]; shards.pop(); } }
        if (st === 'go' && !live) { idle += dt; if (pop === ks.length || (taps <= 0 && idle > .45)) finish(); }
        if (st === 'done' && (idle += dt) > 1.5) { if (s.next) { s.next = false; s.pan++; } floats = []; fill(); }
        if (lvl(g, 'auto') && !live && st !== 'done' && taps > 0 && (auto += dt) > .9) { auto = 0; const a = Math.random() * 6.283, d = Math.random() * RAD() * .5; tap(Math.cos(a) * d, Math.sin(a) * d); }
      },
      draw(x, w, h) {
        view = [w, h]; const R = RAD(); scale = Math.min(w, h - 70) / (R * 2 + 14); x.imageSmoothingEnabled = false;
        x.fillStyle = '#d93a2b'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8503f'; for (let i = 0; i < w; i += 96) x.fillRect(i, 0, 48, h);
        x.save(); x.translate(w / 2 + (Math.random() - .5) * shake, h / 2 + (Math.random() - .5) * shake); x.scale(scale, scale);
        x.fillStyle = '#3b3a40'; x.beginPath(); x.arc(0, 0, R + 4, 0, 7); x.fill(); x.fillStyle = '#55535c'; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
        for (const k of ks) if (k.p < 2) put(x, 'corn', k.x + (k.p ? (Math.random() - .5) * 1.6 : 0), k.y, k.big ? 2 : 1, 1, 1, k.r);
        for (const k of ks) if (k.p === 2) put(x, k.r > 3 ? 'pop1' : 'pop2', k.x, k.y, (k.big ? 3 : 1.45) * (1 + .7 * Math.max(0, 1 - k.t * 6)), 1, 1, k.r);
        x.fillStyle = '#ffd65c'; for (const b of shards) x.fillRect(b[0] - .9, b[1] - .9, 1.8, 1.8);
        x.restore();
        if (floats[0]) { x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = '#2b1a10'; x.fillStyle = '#fff'; x.font = '800 44px Sniglet, sans-serif'; x.strokeText(floats[0][0], w / 2, h / 2); x.fillText(floats[0][0], w / 2, h / 2); x.fillStyle = '#ffd65c'; x.font = '800 32px Sniglet, sans-serif'; x.strokeText(floats[0][1], w / 2, h / 2 + 42); x.fillText(floats[0][1], w / 2, h / 2 + 42); }
      },
      save: () => ({ s }), tools: [],
      bot() { if (st !== 'done' && taps > 0 && !shards.length && !ks.some(k => k.p === 1)) tap((Math.random() - .5) * RAD() * .7, (Math.random() - .5) * RAD() * .7); },
    };
    fill(); return g;
  } };
}
