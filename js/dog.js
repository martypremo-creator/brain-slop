// A dog digs straight down through the backyard. Something is at the bottom.
{
const W = 140, H = 760, END = H - 34;
const LAYERS = [[0, 'Lawn', 1, '#8a5a33', '#7d5029'], [70, 'Clay', 2.2, '#b5653a', '#a5592f'], [180, 'Rocks', 5, '#7f7a80', '#716c73'], [310, 'Old pizza', 10, '#d9a441', '#c0392b'], [460, 'Glitter', 20, '#5b4a9c', '#6d5bb5'], [610, 'Who knows', 38, '#1f5f5b', '#2a7a70']];
const layer = y => { let l = LAYERS[0]; for (const q of LAYERS) if (y >= q[0]) l = q; return l; };
const LOOT = [['stick', 3, 0, 150], ['bone', 8, 20, 260], ['ball', 20, 60, 360], ['sock', 50, 130, 460], ['remote', 110, 230, 560], ['skull', 230, 320, 660], ['gem', 480, 450, 730], ['toy', 1000, 590, 760]];
GAMES.dog = { title: 'Good Boy Digs a Hole', blurb: 'He smelled something. It is very far down.', accent: '#7bcf4a',
  poster(x, w, h, t) {
    x.fillStyle = '#8fd6f5'; x.fillRect(0, 0, w, h); x.fillStyle = '#6cc04a'; x.fillRect(0, h * .3, w, h * .05); x.fillStyle = '#8a5a33'; x.fillRect(0, h * .345, w, h); x.fillStyle = '#b5653a'; x.fillRect(0, h * .56, w, h);
    x.fillStyle = '#4a2f1d'; x.fillRect(w * .4, h * .3, w * .3, h * .26); put(x, 'house', w * .17, h * .3 - w * .085, w / 53);
    put(x, 'dog', w * .55, h * .47 + Math.abs(Math.sin(t * 6)) * -6, w / 48, Math.sin(t) > 0 ? 1 : -1); put(x, 'bone', w * .2, h * .46, w / 80); put(x, 'ball', w * .86, h * .43, w / 80);
  },
  make(sv, api) {
    const s = Object.assign({ treats: 0, lv: {}, deep: 0, seed: Math.random() * 1e9 | 0, got: [], trips: 0, won: false, t: 0 }, sv?.s);
    const cell = new Uint8Array(W * H).fill(1), r = rng(s.seed), nz = noise(r, W, H, 14);
    if (sv?.mask) { const b = atob(sv.mask); for (let i = 0; i < cell.length; i++) if (b.charCodeAt(i >> 3) >> (i & 7) & 1) cell[i] = 0; }
    const loot = []; for (const [sp, val, a, b] of LOOT) for (let k = 0; k < 44; k++) { const y = a + 8 + r() * (Math.min(b, END - 12) - a - 8); loot.push({ id: loot.length, sp, val, x: 8 + r() * (W - 16), y }); }
    const gone = new Set(s.got); const land = document.createElement('canvas'); land.width = W; land.height = H; const lx = land.getContext('2d');
    const paint = i => { const X = i % W, Y = i / W | 0; if (!cell[i]) { lx.fillStyle = Y < 310 ? '#3d2718' : '#22182e'; } else { const l = layer(Y); lx.fillStyle = nz(X, Y) > (Y >= 310 && Y < 460 ? .72 : .55) ? l[4] : l[3]; } lx.fillRect(X, Y, 1, 1); };
    for (let i = 0; i < cell.length; i++) paint(i);
    const dog = { x: W / 2, y: -5, f: 1, e: 0, nap: 0, dig: 0, bark: 0 }; let mouth = [], bits = [], camY = -40, scale = 5, view = [800, 600], digT = 0, wag = 0;
    const cap = () => 4 + lvl(g, 'mouth') * 3, maxE = () => 14 + lvl(g, 'nap') * 6, R = () => 5.5 + lvl(g, 'paws') * .8, pow = () => .22 * 1.55 ** lvl(g, 'claws');
    const sell = () => { if (mouth.length) { const v = mouth.reduce((a, l) => a + l.val, 0) * (1 + lvl(g, 'eyes') * .3); s.treats += v; api.toast(`${mouth.length} thing${mouth.length > 1 ? 's' : ''} traded for ${fmt(v)} treats`); Sfx.tune([523, 659, 784]); mouth = []; s.trips++; } dog.e = maxE(); };
    const home = () => { if (dog.nap <= 0) { dog.nap = .7; } };
    const solid = (x, y) => y < 0 ? 0 : x < 0 || x >= W || y >= H ? 1 : cell[(y | 0) * W + (x | 0)];
    const blocked = (x, y) => { if (x < 5 || x > W - 5 || y < -5) return true; let n = 0; for (const [a, b] of [[0, 0], [-3, 0], [3, 0], [0, 3], [0, -3]]) n += solid(x + a, y + b); return n > 0; };
    const g = { s, ptr: { x: 0, y: 0, down: false }, moved: 0,
      shop: [
        { id: 'claws', name: 'Sharper claws', desc: () => 'Digs harder dirt, faster.', base: 18, mul: 3, cur: 'treats', max: 12 },
        { id: 'nap', name: 'Longer zoomies', desc: () => `Digs for ${maxE()} seconds before a nap.`, base: 14, mul: 2.5, cur: 'treats', max: 12 },
        { id: 'mouth', name: 'Bigger mouth', desc: () => `Carries ${cap()} things at once.`, base: 16, mul: 2.7, cur: 'treats', max: 10 },
        { id: 'paws', name: 'Wide paws', desc: () => 'Digs a wider hole.', base: 80, mul: 4, cur: 'treats', max: 6 },
        { id: 'nose', name: 'Good nose', desc: () => 'Smells buried stuff from further away.', base: 60, mul: 3.6, cur: 'treats', max: 6 },
        { id: 'legs', name: 'Fast legs', desc: () => 'Runs 30% faster.', base: 40, mul: 2.8, cur: 'treats', max: 8 },
        { id: 'eyes', name: 'Puppy eyes', desc: () => 'Everything trades for 30% more.', base: 120, mul: 3.6, cur: 'treats', max: 8 },
        { id: 'slide', name: 'Playground slide', desc: () => 'Every trip starts at the bottom of your hole.', base: 2500, mul: 1, cur: 'treats', max: 1, show: () => s.deep > 150 },
      ],
      heat: () => s.deep / H * 1.6,
      hud: () => [`${fmt(s.treats)} treats`, `Mouth ${mouth.length}/${cap()}`, `${Math.max(0, dog.y / 4 | 0)} ft deep`],
      hint: () => mouth.length >= cap() ? 'Mouth full! Press Go home to trade it in.' : s.t < 20 && g.moved < 4 ? 'Hold where you want him to dig.' : '',
      stats: () => ({ minutes: +(s.t / 60).toFixed(1), deepestFt: s.deep / 4 | 0, trips: s.trips, won: s.won, lv: s.lv }),
      tools: [['Go home', home]], dog, loot, gone,
      full: () => mouth.length >= cap(),
      step(dt) {
        s.t += dt; wag += dt;
        for (let i = bits.length; i--;) { const b = bits[i]; b[0] += b[2] * dt; b[1] += b[3] * dt; b[3] += 90 * dt; if ((b[4] -= dt) < 0) bits.splice(i, 1); }
        if (dog.nap > 0) { if ((dog.nap -= dt) <= 0) { dog.x = W / 2; dog.y = -5; sell(); if (lvl(g, 'slide') && s.slide) { dog.x = s.slide[0]; dog.y = s.slide[1]; } } }
        else if (g.ptr.down) {
          g.moved += dt; const tx = (g.ptr.x - view[0] / 2) / scale + W / 2, ty = g.ptr.y / scale + camY, ex = tx - dog.x, ey = ty - dog.y, d = Math.hypot(ex, ey);
          if (d > 2) { const ux = ex / d, uy = ey / d, v = 34 * (1 + .3 * lvl(g, 'legs')) * dt; if (Math.abs(ux) > .15) dog.f = Math.sign(ux);
            let left = Math.min(v, d); while (left > 0) { const q = Math.min(1, left); left -= q; if (!blocked(dog.x + ux * q, dog.y + uy * q)) { dog.x += ux * q; dog.y += uy * q; } else { if (!blocked(dog.x + ux * q, dog.y)) dog.x += ux * q; else if (!blocked(dog.x, dog.y + uy * q)) dog.y += uy * q; } }
            // He digs a circle ahead plus one around his own body, or he can wedge himself.
            digT += dt; while (digT > .07) { digT -= .07; const cx = dog.x + ux * 2.5, cy = dog.y + uy * 2.5, rr = R(), p = pow(); let n = 0, tried = 0;
              for (let y = Math.floor(cy - rr - 3); y <= cy + rr + 3; y++) for (let x = Math.floor(cx - rr - 3); x <= cx + rr + 3; x++) { if (x < 0 || y < 0 || x >= W || y >= H || ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 > rr * rr && (x + .5 - dog.x) ** 2 + (y + .5 - dog.y) ** 2 > 21)) continue; const i = y * W + x; if (!cell[i]) continue; tried++; if (Math.random() < p / layer(y)[2]) { cell[i] = 0; paint(i); n++; if (bits.length < 90 && Math.random() < .12) bits.push([x, y, (Math.random() - .5) * 50 - ux * 20, -20 - Math.random() * 40, .6, layer(y)[3]]); } }
              if (tried) { dog.e -= .07; dog.dig = .15; if (n) Sfx.blip(110 + Math.random() * 60, .05, 'triangle', .07); } }
          }
          for (const l of loot) if (!gone.has(l.id) && mouth.length < cap() && Math.hypot(l.x - dog.x, l.y - dog.y) < 8) { gone.add(l.id); s.got.push(l.id); mouth.push(l); Sfx.blip(600, .12, 'triangle', .1, 0); }
          if (dog.y > s.deep) { const a = layer(s.deep), b = layer(dog.y); s.deep = dog.y; s.slide = [dog.x, dog.y]; if (a !== b) api.toast(`New layer: ${b[1]}`); }
          if (dog.e <= 0) { dog.nap = 2.2; api.toast('He fell asleep. You carry him home.'); }
          if (dog.y > END && !s.won) { s.won = true; g.ptr.down = false; Sfx.tune([523, 659, 784, 1047, 1319]); api.win('It was another dog!', 'She has been digging up from the other side this whole time. They are best friends now.'); }
        }
        dog.dig -= dt; camY += (dog.y - view[1] / scale * .45 - camY) * Math.min(1, dt * 5);
      },
      draw(x, w, h) {
        view = [w, h]; scale = Math.max(w / W, 4); x.imageSmoothingEnabled = false; const X = v => (v - W / 2) * scale + w / 2, Y = v => (v - camY) * scale;
        x.fillStyle = camY < H / 2 ? '#8fd6f5' : '#ffb7d5'; x.fillRect(0, 0, w, h); x.fillStyle = '#6cc04a'; x.fillRect(0, Y(-1), w, scale * 2); put(x, 'house', X(22), Y(-10.8), scale * 2.2);
        x.drawImage(land, X(0), Y(0), W * scale, H * scale);
        // the other backyard, upside down
        x.fillStyle = '#ffb7d5'; x.beginPath(); x.arc(X(W / 2), Y(END + 14), 30 * scale, 0, 7); x.fill(); x.fillStyle = '#6cc04a'; x.fillRect(0, Y(H), w, scale * 3);
        put(x, 'dog2', X(W / 2 + (s.won ? 14 : 0)), Y(END + 14) + Math.sin(wag * 8) * 3, scale, -1, s.won ? 1 : -1); if (s.won) { x.fillStyle = '#e2402f'; x.font = `800 ${scale * 9}px Sniglet`; x.textAlign = 'center'; x.fillText('♥', X(W / 2), Y(END + 2)); }
        const smell = 12 + lvl(g, 'nose') * 11;
        for (const l of loot) { if (gone.has(l.id)) continue; const yy = Y(l.y); if (yy < -40 || yy > h + 40) continue; const open = !solid(l.x, l.y), d = Math.hypot(l.x - dog.x, l.y - dog.y); if (open || d < smell) { x.globalAlpha = open ? 1 : clamp(1.4 - d / smell, .15, .75); put(x, l.sp, X(l.x), yy, scale * .75); x.globalAlpha = 1; } }
        for (const b of bits) { x.fillStyle = b[5]; x.fillRect(X(b[0]), Y(b[1]), scale, scale); }
        const nap = dog.nap > 0; put(x, 'dog', X(dog.x), Y(dog.y) + (dog.dig > 0 ? Math.sin(wag * 40) * scale * .5 : 0), scale * .85, dog.f, 1, nap ? .2 : dog.dig > 0 ? .25 * dog.f : 0);
        if (mouth.length) put(x, mouth[mouth.length - 1].sp, X(dog.x + dog.f * 7), Y(dog.y), scale * .6);
        if (nap) { x.fillStyle = '#fff'; x.font = `800 ${scale * 5}px Sniglet`; x.textAlign = 'center'; x.fillText('zzz', X(dog.x), Y(dog.y - 8)); }
        const e = clamp(dog.e / maxE(), 0, 1); x.fillStyle = '#2b1a10'; x.fillRect(X(dog.x) - 32, Y(dog.y + 7), 64, 9); x.fillStyle = e > .3 ? '#7bcf4a' : '#ff7a4a'; x.fillRect(X(dog.x) - 30, Y(dog.y + 7) + 2, 60 * e, 5);
      },
      save() { const b = new Uint8Array(Math.ceil(cell.length / 8)); for (let i = 0; i < cell.length; i++) if (!cell[i]) b[i >> 3] |= 1 << (i & 7); let o = ''; for (const v of b) o += String.fromCharCode(v); return { s, mask: btoa(o) }; },
      bot() { // grabs what it can smell, otherwise digs down
        if (g.full() && dog.nap <= 0) return home(); let best = null, bd = 12 + lvl(g, 'nose') * 11;
        for (const l of loot) if (!gone.has(l.id)) { const d = Math.hypot(l.x - dog.x, l.y - dog.y); if (d < bd) { bd = d; best = l; } }
        const tx = best ? best.x : W / 2 + Math.sin(s.t / 4) * 30, ty = best ? best.y : dog.y + 20; g.ptr.down = true; g.ptr.x = (tx - W / 2) * scale + view[0] / 2; g.ptr.y = (ty - camY) * scale; },
    };
    dog.e = maxE(); return g;
  } };
}
