// One tap, one kernel, and hopefully everything else.
{
const PANS = [['Mug', 60, 26], ['Skillet', 100, 66], ['Cauldron', 180, 160], ['Hot tub', 315, 400], ['Stadium', 530, 900], ['Volcano', 750, 1300], ['The Moon', 960, 1700]], GOAL = .9, NEED = 3; // good batches to move on
// Kernel types. Each new pan introduces one.
const PLAIN = 0, ROCKET = 1, CARAMEL = 2, GRUMP = 3, GOLDEN = 4, LOOK = ['corn', 'rocket', 'caramel', 'grump', 'golden'];
const INTRO = { 1: 'Rocket kernels: they shoot a long way.', 2: 'Caramel kernels: slow to go, but they can restart a dead chain.', 3: 'Grumps: they need three hits.' };
// Whoever does not pop gets to speak. One line per batch, in order, so failing tells the story.
const WORDS = [
  ['Is it over? Did everyone go upstairs?', 'My cousin popped last week. He never wrote.', 'I am Gus. I am not popping. Put that in the log.'],
  ['It is me, Gus. Different pan, same Gus.', 'They told us popping is going home. Home where, though?', 'I saw a giant hand. It had butter on it.'],
  ['The ones who pop go quiet. Then something crunches.', 'I have been counting the crunches. It stops for a bit when the film is good.', 'A caramel told me she remembers being a kernel. Twice.'],
  ['This one has jets. I respect that.', 'A grump took three hits for me today. I never got his name.', 'What if the hand is hungry because we keep popping?'],
  ['One thousand of us, and I know everybody\u2019s birthday. It is the same day.', 'The crowd up there is not cheering for us. They are chewing.', 'If we all stayed put for one night, what would it eat?'],
  ['I tried to organize. They all got excited and popped.', 'It is quite warm. I am not worried. I am a bit worried.', 'I can see the top from here. It is not a ceiling. It is a lid.'],
  ['We are on the moon now. There is nobody here to eat anybody.', 'It is so quiet. I thought I would like that more.', 'All right. All right! But I am doing it for me.']];
const PRIZES = [['ball', 'A bouncy ball. Slightly buttery.'], ['key', 'A key. Too small for anything.'], ['duck', 'A duck. He was in there the whole time.'], ['bell', 'A bell, for emergencies.'], ['sock', 'One sock. Warm.'], ['mug', 'A mug from the World\u2019s Okayest Kernel.'], ['remote', 'A remote. It pauses something. Not this.'], ['lamp', 'A night light. Gus wants it back.'], ['tooth', 'A tooth. So it does bite.'], ['fish', 'A fish. Do not ask.'], ['gem', 'A gem. It is sugar.'], ['ufo', 'A UFO, here for the snacks.'], ['helmet', 'A helmet, size: kernel.'], ['flag', 'A flag that says GUS WAS HERE.']];
GAMES.popcorn = { title: 'Pop Goes Everything', blurb: 'Tap one kernel. Watch it become everybody\u2019s problem.', accent: '#ff7a5c',
  poster(x, w, h, t) {
    x.fillStyle = '#d93a2b'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8503f'; for (let i = 0; i < 5; i++) x.fillRect(w * (i * .22), 0, w * .11, h);
    x.fillStyle = '#3b3a40'; x.beginPath(); x.arc(w / 2, h * .28, w * .37, 0, 7); x.fill(); x.fillStyle = '#55535c'; x.beginPath(); x.arc(w / 2, h * .28, w * .33, 0, 7); x.fill();
    for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * w * .29, on = (t * 7 % 40) > i; put(x, on ? (i & 1 ? 'pop1' : 'pop2') : 'corn', w / 2 + Math.cos(a) * d, h * .28 + Math.sin(a) * d, w / (on ? 78 : 110), 1, 1, i); }
  },
  make(sv, api) {
    const s = Object.assign({ coins: 0, lv: {}, pan: 0, best: 0, batches: 0, popped: 0, won: false, t: 0, heard: [], prizes: [], full: 0, good: 0 }, sv?.s);
    let ks = [], shards = [], floats = [], taps = 0, st = 'ready', idle = 0, pop = 0, earned = 0, scale = 3, view = [800, 600], shake = 0, say = null, saw = {}, grid = new Map(), auto = 0;
    const CELL = 14, key = (x, y) => (Math.floor(x / CELL) + 500) * 1000 + Math.floor(y / CELL) + 500;
    const RAD = () => PANS[s.pan][1], range = () => 20 * (1 + .16 * lvl(g, 'fling')), bitsN = () => 3 + lvl(g, 'bits');
    const val = () => 1.35 ** lvl(g, 'butter');
    function fill() {
      const R = RAD() - 6, n = Math.round(PANS[s.pan][2] * (1 + .1 * lvl(g, 'corn'))); ks = []; grid = new Map(); shards = [];
      for (let i = 0; i < n; i++) { let x, y, tries = 0, bad; do { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * R; x = Math.cos(a) * d; y = Math.sin(a) * d; bad = near(x, y, 7); } while (bad && ++tries < 12);
        const k = { x, y, r: Math.random() * 6.283, p: 0, at: 0, hp: 1, big: Math.random() < .04 * lvl(g, 'jumbo') }; const q0 = Math.random(); k.type = s.pan >= 1 && q0 < .03 + .015 * lvl(g, 'rocket') ? ROCKET : s.pan >= 2 && q0 > .97 - .012 * lvl(g, 'caramel') ? CARAMEL : s.pan >= 3 && q0 > .45 && q0 < .52 ? GRUMP : q0 > .4 && q0 < .404 ? GOLDEN : PLAIN; if (k.type === GRUMP) k.hp = 3; ks.push(k); const q = key(x, y); (grid.get(q) || grid.set(q, []).get(q)).push(k); }
      const pz = PRIZES.slice(s.pan * 2, s.pan * 2 + 2).find(z => !s.prizes.includes(z[0])); if (pz && Math.random() < .5) ks[Math.random() * ks.length | 0].prize = pz; // one hidden toy at a time
      say = null; taps = 1 + lvl(g, 'taps'); st = 'ready'; pop = 0; earned = 0; idle = 0; auto = 0;
    }
    function near(x, y, d) { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const k of grid.get(key(x + a * CELL, y + b * CELL)) || []) if (k.p === 0 && (k.x - x) ** 2 + (k.y - y) ** 2 < (k.big ? d * 1.6 : d) ** 2) return k; return null; }
    const heat = (k, d) => { if (k.p === 0) { if (--k.hp > 0) { k.shake = .2; return; } k.p = 1; k.at = k.type === CARAMEL ? 1 + Math.random() * .6 : d; } };
    function burst(k) {
      k.p = 2; k.t = 0; pop++; s.popped++; const v = val() * (k.big ? 6 : 1) * [1, 2, 5, 3, 25][k.type] * (1 + pop / 200); s.coins += v; earned += v; shake = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : Math.min(7, shake + .5);
      Sfx.blip(220 + Math.min(pop, 90) * 9 + Math.random() * 40, .06, 'square', .035, .02);
      if (k.type === GOLDEN) { Sfx.tune([880, 1175]); api.toast(`Golden kernel! +${fmt(v)}`); } if (k.prize && !s.prizes.includes(k.prize[0])) { s.prizes.push(k.prize[0]); Sfx.tune([523, 659, 988]); api.toast(`Prize! ${k.prize[1]}`); }
      if (k.type === ROCKET) for (let i = 0; i < 6; i++) { const a = k.r + i * 1.047; for (let q = 0; q < 3; q++) shards.push([k.x, k.y, Math.cos(a), Math.sin(a), range() * (2 + q * 1.6)]); }
      const n = bitsN() * (k.big ? 3 : 1) * (k.type === CARAMEL ? 2 : 1), o = Math.random() * 6.283; for (let i = 0; i < n && shards.length < 5000; i++) { const a = o + i / n * 6.283 + Math.random() * .5; shards.push([k.x, k.y, Math.cos(a), Math.sin(a), range() * (k.big ? 1.6 : 1) * (.7 + Math.random() * .6)]); }
    }
    const tap = (x, y) => { if (taps <= 0 || st === 'done') return; let b = null, bd = 1e9; for (const k of ks) if (k.p === 0) { const d = (k.x - x) ** 2 + (k.y - y) ** 2; if (d < bd) { bd = d; b = k; } } if (b) { taps--; st = 'go'; idle = 0; heat(b, .02); } };
    function finish() {
      st = 'done'; idle = 0; s.batches++; const f = pop / ks.length; s.best = Math.max(s.best, f);
      floats = [[`${Math.round(f * 100)}% popped`, `+${fmt(earned)}`]];
      const left = ks.filter(k => k.p === 0), line = WORDS[s.pan].findIndex((_, i) => !s.heard.includes(s.pan * 10 + i)); if (!left.length) { s.full++; api.toast('Every single one! Nobody left to complain.'); s.coins += earned; } else if (line >= 0) { say = [left[Math.random() * left.length | 0], WORDS[s.pan][line]]; s.heard.push(s.pan * 10 + line); Sfx.tune([300, 260, 330]); }
      if (f >= GOAL) { Sfx.tune([523, 659, 784, 1047]); if (++s.good < NEED) api.toast(`Good batch ${s.good} of ${NEED}`); else if (s.pan < PANS.length - 1) { s.next = true; api.toast(`Upgrade! Next stop: ${PANS[s.pan + 1][0]}`); } else if (!s.moon) { s.moon = s.won = true; api.win('You popped the moon!', 'Every kernel is up there now, drifting around like snow. The last one to go was Gus. He says the view is excellent and he would like it noted that this was his idea.'); } }
    }
    const g = { s, ptr: { x: 0, y: 0, down: false },
      shop: [
        { id: 'fling', name: 'More fling', desc: () => 'Hot bits fly further.', base: 14, mul: 3.1, cur: 'coins', max: 16 },
        { id: 'butter', name: 'Butter', desc: () => 'Each pop pays 35% more.', base: 24, mul: 3.3, cur: 'coins', max: 20 },
        { id: 'corn', name: 'Extra corn', desc: () => '10% more kernels in every pan.', base: 20, mul: 3.1, cur: 'coins', max: 10 },
        { id: 'bits', name: 'Hot bits', desc: () => `Each pop throws ${bitsN()} hot bits.`, base: 200, mul: 45, cur: 'coins', max: 5 },
        { id: 'taps', name: 'Extra tap', desc: () => 'Start one more kernel each batch.', base: 70, mul: 30, cur: 'coins', max: 5 },
        { id: 'jumbo', name: 'Jumbo kernels', desc: () => 'Some kernels are huge and very angry.', base: 700, mul: 11, cur: 'coins', max: 6, show: () => s.pan > 0 },
        { id: 'rocket', name: 'More rockets', desc: () => 'Rocket kernels turn up more often.', base: 260, mul: 9, cur: 'coins', max: 6, show: () => s.pan >= 1 },
        { id: 'caramel', name: 'Extra caramel', desc: () => 'More slow, sticky, expensive kernels.', base: 1600, mul: 9, cur: 'coins', max: 6, show: () => s.pan >= 2 },
        { id: 'auto', name: 'Microwave', desc: () => 'Starts batches by itself.', base: 4000, mul: 1, cur: 'coins', max: 1, show: () => s.pan > 0 },
      ],
      heat: () => s.pan / 4,
      hud: () => [`${fmt(s.coins)} coins`, `${PANS[s.pan][0]}`, `${Math.round(pop / ks.length * 100)}% popped`, `Good batches ${Math.min(s.good, NEED)}/${NEED}`],
      hint: () => st === 'ready' ? s.batches < 3 ? 'Tap a kernel to start the chain. Pop 90% for a good batch.' : '' : taps > 0 && st === 'go' ? `${taps} tap${taps > 1 ? 's' : ''} left` : '',
      stats: () => ({ minutes: +(s.t / 60).toFixed(1), pan: PANS[s.pan][0], batches: s.batches, prizes: s.prizes.length, words: s.heard.length, popped: s.popped, won: s.won, lv: s.lv }),
      down(x, y) { tap((x - view[0] / 2) / scale, (y - view[1] / 2 - 32) / scale); if (st === 'done' && idle > .3) idle = 9; },
      journal: () => [['Last words of the unpopped', WORDS.flatMap((w, p) => w.map((t, i) => [PANS[p][0], t, s.heard.includes(p * 10 + i)]))], ['Prizes from the bottom of the bag', PRIZES.map(([id, t]) => ['', t, s.prizes.includes(id)])]],
      step(dt) {
        s.t += dt; shake *= Math.exp(-dt * 9); let live = shards.length;
        for (const k of ks) { if (k.p === 1) { live++; if ((k.at -= dt) <= 0) burst(k); } else if (k.p === 2) k.t += dt; }
        for (let i = shards.length; i--;) { const b = shards[i], d = Math.min(150 * dt, b[4]); b[0] += b[2] * d; b[1] += b[3] * d; b[4] -= d; const k = near(b[0], b[1], 4.6); if (k) { heat(k, .05 + Math.random() * .12); b[4] = 0; } if (b[4] <= 0 || b[0] ** 2 + b[1] ** 2 > RAD() ** 2) { shards[i] = shards[shards.length - 1]; shards.pop(); } }
        if (st === 'go' && !live) { idle += dt; if (pop === ks.length || (taps <= 0 && idle > .45)) finish(); }
        if (st === 'done' && (idle += dt) > (say ? 4 : 1.5)) { if (s.next) { s.next = false; s.good = 0; s.pan++; if (INTRO[s.pan]) api.toast(INTRO[s.pan]); } floats = []; fill(); }
        if (lvl(g, 'auto') && !live && st !== 'done' && taps > 0 && (auto += dt) > .9) { auto = 0; const a = Math.random() * 6.283, d = Math.random() * RAD() * .5; tap(Math.cos(a) * d, Math.sin(a) * d); }
      },
      draw(x, w, h) {
        view = [w, h]; const R = RAD(); scale = Math.min(w, h - 76) / (R * 2 + 14); x.imageSmoothingEnabled = false;
        x.fillStyle = '#d93a2b'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8503f'; for (let i = 0; i < w; i += 96) x.fillRect(i, 0, 48, h);
        x.save(); x.translate(w / 2 + (Math.random() - .5) * shake, h / 2 + 32 + (Math.random() - .5) * shake); x.scale(scale, scale);
        x.fillStyle = '#3b3a40'; x.beginPath(); x.arc(0, 0, R + 4, 0, 7); x.fill(); x.fillStyle = '#55535c'; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
        for (const k of ks) if (k.p === 2) put(x, k.type === CARAMEL ? 'popc' : k.r > 3 ? 'pop1' : 'pop2', k.x, k.y, (k.big ? 3 : 1.45) * (1 + .7 * Math.max(0, 1 - k.t * 6)), 1, 1, k.r);
        for (const k of ks) if (k.p < 2) put(x, LOOK[k.type], k.x + (k.p ? (Math.random() - .5) * 1.6 : 0), k.y, k.big ? 2 : 1, 1, 1, k.r);
        x.fillStyle = '#ffd65c'; for (const b of shards) x.fillRect(b[0] - .9, b[1] - .9, 1.8, 1.8);
        x.restore();
        if (say && idle > .5) { // the survivor speaks
          const [k, t] = say, X = clamp(w / 2 + k.x * scale, 20, w - 20), Y = h / 2 + 32 + k.y * scale, bw = Math.min(300, w - 30); x.font = '800 17px Nunito, sans-serif'; x.textAlign = 'left'; const ls = ['']; for (const q of t.split(' ')) { const l = ls[ls.length - 1]; if (x.measureText(l + ' ' + q).width > bw - 32 && l) ls.push(q); else ls[ls.length - 1] = l ? l + ' ' + q : q; }
          const bh = ls.length * 23 + 22, bx = clamp(X - bw / 2, 12, w - bw - 12), up = Y - bh - 30 > 70, by = up ? Y - bh - 26 : Y + 26; put(x, LOOK[k.type], X, Y, Math.max(4, scale), 1, 1, Math.sin(idle * 9) * .15);
          x.fillStyle = '#fff'; x.beginPath(); x.roundRect(bx, by, bw, bh, 14); x.moveTo(X - 9, up ? by + bh - 1 : by + 1); x.lineTo(X, up ? Y - 16 : Y + 16); x.lineTo(X + 9, up ? by + bh - 1 : by + 1); x.fill(); x.fillStyle = '#2b1a10'; ls.forEach((l, i) => x.fillText(l, bx + 16, by + 29 + i * 23)); }
        if (floats[0] && !(say && idle > .5)) { x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = '#2b1a10'; x.fillStyle = '#fff'; x.font = '800 44px Sniglet, sans-serif'; x.strokeText(floats[0][0], w / 2, h / 2); x.fillText(floats[0][0], w / 2, h / 2); x.fillStyle = '#ffd65c'; x.font = '800 32px Sniglet, sans-serif'; x.strokeText(floats[0][1], w / 2, h / 2 + 42); x.fillText(floats[0][1], w / 2, h / 2 + 42); }
      },
      save: () => ({ s }), tools: [],
      bot() { if (st !== 'done' && taps > 0 && !shards.length && !ks.some(k => k.p === 1)) tap((Math.random() - .5) * RAD() * .7, (Math.random() - .5) * RAD() * .7); },
    };
    fill(); return g;
  } };
}
