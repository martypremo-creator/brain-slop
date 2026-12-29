// Mice bounce around inside a cheese of exactly 1,250 x 800 = 1,000,000 crumbs.
{
const W = 1250, H = 800, N = W * H, HOLE = 0, CH = 1, FUNK = 2, JUNK = 3, GOLD = 4, MOLD = 5;
const rgb = h => { const n = parseInt(h.slice(1), 16); return 0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16; };
const TONES = ['#ffd65c', '#ffcd48', '#fac03a', '#f2b02c'].map(rgb), DARK = [rgb('#4a2c18'), rgb('#432715')], BLUE = [rgb('#3f8fd0'), rgb('#5cb0ea')],
  GOLDC = rgb('#ffffff'), MOLDC = [rgb('#86c94a'), rgb('#5fa83a')];
const FINDS = [['boot', 'A boot. Left foot.'], ['fish', 'A sardine. It says hi.'], ['ufo', 'A tiny UFO. Parked badly.'], ['duck', 'A rubber duck. Why not.'],
  ['key', 'A key to some other cheese.'], ['cat', 'A cat. It was here the whole time.'], ['sock', 'The missing sock.'], ['remote', 'The TV remote!']];
const KINDS = ['mouse', 'chonk', 'commuter', 'stinky'], TINT = ['#efe9df', '#ff8f6b', '#6fc3ff', '#9be060'];

GAMES.cheese = { title: 'One Million Crumbs', blurb: 'Mice versus a cheese. One crumb out of a million is golden.', accent: '#ffc83d',
  poster(x, w, h, t) {
    x.fillStyle = '#ffcd48'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#4a2c18'; for (const [a, b, r] of [[.5, .27, .3], [.12, .08, .09], [.9, .5, .1], [.2, .56, .07], [.82, .07, .06]]) { x.beginPath(); x.arc(a * w, b * h, r * w, 0, 7); x.fill(); }
    for (let i = 0; i < 5; i++) { const a = t * .8 + i * 1.26; put(x, 'mouse', w * (.5 + Math.cos(a) * .19), h * .27 + w * Math.sin(a) * .19, w / 85, Math.sin(a) > 0 ? -1 : 1); }
  },
  make(sv, api) {
    const s = Object.assign({ crumbs: 0, funk: 0, eaten: 0, lv: {}, seed: Math.random() * 1e9 | 0, found: [], won: false, t: 0 }, sv?.s);
    const cell = new Uint8Array(N), tone = new Uint8Array(N), img = new ImageData(W, H), px = new Uint32Array(img.data.buffer);
    const r = rng(s.seed), n1 = noise(r, W, H, 38), n2 = noise(r, W, H, 9), nf = noise(r, W, H, 24), nf2 = noise(r, W, H, 90);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      tone[i] = clamp((n1(x, y) * .7 + n2(x, y) * .3) * 5 - .5, 0, 3) | 0;
      cell[i] = Math.abs(nf(x, y) - .5) < .03 && nf2(x, y) > .52 ? FUNK : CH;
    }
    const disc = (cx, cy, rad, f) => { const R = Math.ceil(rad); for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= rad * rad) { const X = cx + x | 0, Y = cy + y | 0; if (X >= 0 && Y >= 0 && X < W && Y < H) f(Y * W + X); } };
    // Swiss cheese comes with holes.
    for (let k = 0; k < 34; k++) disc(r() * W, r() * H, 6 + r() * 20, i => cell[i] = HOLE);
    const CX = W / 2, CY = H / 2; disc(CX, CY, 9, i => cell[i] = HOLE);
    const finds = FINDS.map(([sp, txt], k) => {
      const a = k / FINDS.length * 6.283 + r() * .5, d = .3 + r() * .55, m = SPR[sp], S = 4, ox = CX + Math.cos(a) * d * W * .44 - 18 | 0, oy = CY + Math.sin(a) * d * H * .42 - 14 | 0, ring = [];
      m.forEach((row, j) => [...row].forEach((ch, i) => { if (!PAL[ch]) return; for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) { const q = (oy + j * S + v) * W + ox + i * S + u; cell[q] = JUNK; px[q] = rgb(PAL[ch]); } }));
      for (let i = -3; i < 48; i += 3) ring.push((oy - 2) * W + ox + i, (oy + m.length * S + 1) * W + ox + i);
      return { sp, txt, ring, k };
    });
    let ga = r() * 6.283, gi; do { ga += .3; gi = (CY + Math.sin(ga) * H * .41 | 0) * W + (CX + Math.cos(ga) * W * .41 | 0); } while (cell[gi] === JUNK);
    cell[gi] = GOLD; const GX = gi % W, GY = gi / W | 0, HO = [r() - .5, r() - .5];
    if (sv?.mask) { const b = atob(sv.mask); for (let i = 0; i < N; i++) if (b.charCodeAt(i >> 3) >> (i & 7) & 1 && cell[i] !== JUNK) cell[i] = HOLE; }
    const paint = i => { const c = cell[i]; if (c !== JUNK) px[i] = c === HOLE ? DARK[((i % W >> 4) + ((i / W | 0) >> 4)) & 1] : c === FUNK ? BLUE[i * 7 % 3 ? 0 : 1] : c === MOLD ? MOLDC[i & 1] : TONES[tone[i]]; };
    for (let i = 0; i < N; i++) paint(i);
    const big = document.createElement('canvas'); big.width = W; big.height = H; const bx = big.getContext('2d'); bx.putImageData(img, 0, 0);
    let dy0 = H, dy1 = 0, box = [CX - 12, CY - 12, CX + 12, CY + 12];

    const MAX = 4000, mx = new Float32Array(MAX), my = mx.slice(), vx = mx.slice(), vy = mx.slice(), kind = new Uint8Array(MAX), pierce = new Uint8Array(MAX); let count = 0;
    let homes = [[CX, CY]];
    if (sv?.box) { box = sv.box; for (let q = 0; q < 200; q++) { const x = box[0] + Math.random() * (box[2] - box[0]) | 0, y = box[1] + Math.random() * (box[3] - box[1]) | 0; if (sv.mask && cell[y * W + x] === HOLE) homes.push([x + .5, y + .5]); } }
    const add = k => { if (count >= MAX) return; const i = count++, h = homes[Math.random() * homes.length | 0]; let a = Math.random() * 6.283; if (k === 2) a = (Math.random() * 4 | 0) * Math.PI / 2;
      mx[i] = h[0]; my[i] = h[1]; vx[i] = Math.cos(a); vy[i] = Math.sin(a); kind[i] = k; };
    const recruit = () => add(0);
    const molds = [];
    const eat = i => {
      const c = cell[i]; if (c === HOLE || c === JUNK) return 0;
      cell[i] = HOLE; paint(i); const y = i / W | 0, x = i % W; if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
      if (x < box[0]) box[0] = x; if (x > box[2]) box[2] = x; if (y < box[1]) box[1] = y; if (y > box[3]) box[3] = y;
      s.eaten++; s.crumbs += 1 + lvl(g, 'yum') * .5;
      if (c === FUNK) { s.funk++; Sfx.blip(900 + Math.random() * 300, .06, 'sine', .05); }
      if (c === GOLD && !s.won) { s.won = true; burst(x, y, 160); Sfx.tune([523, 659, 784, 1047, 1319]); api.win('You found the golden crumb!', 'It tastes exactly like all the others. The mice are thrilled anyway.'); }
      return 1;
    };
    const infect = i => { if (molds.length < 9000 && (cell[i] === CH || cell[i] === FUNK)) { if (cell[i] === CH) { cell[i] = MOLD; paint(i); const y = i / W | 0; if (y < dy0) dy0 = y; if (y > dy1) dy1 = y; } molds.push(i); } };
    const bits = []; const burst = (x, y, n) => { for (let k = 0; k < n && bits.length < 300; k++) { const a = Math.random() * 6.283, v = 10 + Math.random() * 60; bits.push([x, y, Math.cos(a) * v, Math.sin(a) * v, .6 + Math.random() * .6]); } };
    const bite = (i, k) => {
      const x = i % W, y = i / W | 0, b = lvl(g, 'bite') * .5 + 1;
      if (k === 1) { disc(x + .5, y + .5, 4 + b + lvl(g, 'chonkup') * 1.5, eat); if (Math.random() < .2) burst(x, y, 3); }
      else if (k === 3) { disc(x + .5, y + .5, b, eat); disc(x + .5, y + .5, b + 1.5, infect); }
      else disc(x + .5, y + .5, k === 2 ? b * .8 : b, eat);
      Sfx.blip(180 + Math.random() * 160, .03, 'square', .012, .05);
    };
    const solid = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 9 : cell[(y | 0) * W + (x | 0)];
    const cam = { x: CX, y: CY, z: 14, man: false }; let view = [800, 600], chk = 0, moldT = 0;

    const g = { s, ptr: { x: 0, y: 0, down: false }, hintT: 0,
      shop: [
        { id: 'mouse', name: 'Mouse', desc: () => `You have ${lvl(g, 'mouse') + 1}. They bounce and nibble.`, base: 15, mul: 1.26, cur: 'crumbs', max: 400, on: recruit },
        { id: 'bite', name: 'Bigger bites', desc: () => 'Every mouse eats a wider chunk.', base: 300, mul: 7, cur: 'crumbs', max: 9 },
        { id: 'speed', name: 'Tiny sneakers', desc: () => 'Every mouse runs 20% faster.', base: 130, mul: 2.9, cur: 'crumbs', max: 10 },
        { id: 'yum', name: 'Savor it', desc: () => 'Each crumb is worth half a crumb more.', base: 900, mul: 4.2, cur: 'crumbs', max: 10 },
        { id: 'chonk', name: 'Chonk', desc: () => 'A round mouse. Takes huge bites.', base: 60, mul: 1.65, cur: 'funk', max: 40, on: () => add(1) },
        { id: 'commuter', name: 'Commuter', desc: () => 'Straight lines only. Tunnels right through.', base: 220, mul: 1.65, cur: 'funk', max: 40, on: () => add(2), show: () => lvl(g, 'chonk') > 0 },
        { id: 'stinky', name: 'Stinky', desc: () => 'Leaves mold that eats cheese by itself.', base: 600, mul: 1.7, cur: 'funk', max: 40, on: () => add(3), show: () => lvl(g, 'commuter') > 0 },
        { id: 'chonkup', name: 'Second lunch', desc: () => 'Chonks bite even bigger.', base: 500, mul: 2.4, cur: 'funk', max: 6, show: () => lvl(g, 'chonk') > 2 },
        { id: 'nose', name: 'Ask the old rat', desc: () => 'Circles roughly where the golden crumb is.', base: 900, mul: 2.2, cur: 'funk', max: 3, show: () => s.eaten > 150000 && !s.won },
      ],
      heat: () => s.eaten / N * 2,
      hud: () => [`${fmt(s.crumbs)} crumbs`, `${fmt(s.funk)} blue bits`, `${(s.eaten / N * 100).toFixed(s.eaten < 1e5 ? 2 : 1)}% eaten`],
      hint: () => s.t < 25 || (g.hintT < 3 && s.t < 90) ? 'Hold anywhere to whistle. The mice come running.' : '',
      stats: () => ({ minutes: +(s.t / 60).toFixed(1), eatenPct: +(s.eaten / N * 100).toFixed(2), found: s.found.length, won: s.won, lv: s.lv }),
      step(dt) {
        s.t += dt; const spd = 38 * (1 + .2 * lvl(g, 'speed')), P = g.ptr; let tx, ty;
        if (P.down) { g.hintT += dt; [tx, ty] = toWorld(P.x, P.y); }
        for (let i = 0; i < count; i++) {
          const k = kind[i], v = spd * (k === 1 ? .7 : k === 2 ? 1.5 : 1);
          if (P.down && k !== 2) { const ex = tx - mx[i], ey = ty - my[i], d = Math.hypot(ex, ey) || 1, f = Math.min(1, 5 * dt); if (d > 4) { vx[i] += ex / d * f; vy[i] += ey / d * f; const m = Math.hypot(vx[i], vy[i]) || 1; vx[i] /= m; vy[i] /= m; } }
          let left = v * dt;
          while (left > 0) {
            const st = Math.min(1, left); left -= st;
            const nx = mx[i] + vx[i] * st, ny = my[i] + vy[i] * st; let hit = 0, pc = 0;
            const a = solid(nx, my[i]), b = solid(nx, ny);
            if (a) { hit = a; pc = (my[i] | 0) * W + (nx | 0); } else if (b) { hit = b; pc = (ny | 0) * W + (nx | 0); }
            if (!hit) { mx[i] = nx; my[i] = ny; continue; }
            if (hit !== 9 && hit !== JUNK) { bite(pc, k); if (k === 2 && pierce[i]++ < 12) continue; }
            pierce[i] = 0;
            if (k === 2) { const q = Math.random() * 4 | 0; vx[i] = [1, -1, 0, 0][q]; vy[i] = [0, 0, 1, -1][q]; }
            else { if (a) vx[i] = -vx[i]; else vy[i] = -vy[i]; const j = (Math.random() - .5) * .5, c = Math.cos(j), z = Math.sin(j), o = vx[i]; vx[i] = o * c - vy[i] * z; vy[i] = o * z + vy[i] * c; }
            left -= .5;
          }
        }
        moldT += dt; while (moldT > .05) { moldT -= .05; const p = .24; for (let q = Math.ceil(molds.length * .15); q-- > 0;) { const j = Math.random() * molds.length | 0, i = molds[j]; molds[j] = molds[molds.length - 1]; molds.pop(); const x = i % W; eat(i);
          if (x > 0 && Math.random() < p) infect(i - 1); if (x < W - 1 && Math.random() < p) infect(i + 1); if (i >= W && Math.random() < p) infect(i - W); if (i < N - W && Math.random() < p) infect(i + W); } }
        for (let i = bits.length; i--;) { const b = bits[i]; b[0] += b[2] * dt; b[1] += b[3] * dt; if ((b[4] -= dt) < 0) bits.splice(i, 1); }
        if ((chk += dt) > .5) { chk = 0; if (homes.length > 40) homes.shift(); if (count) { const i = Math.random() * count | 0; if (!solid(mx[i], my[i])) homes.push([mx[i], my[i]]); }
          for (const f of finds) if (!s.found.includes(f.sp) && f.ring.filter(i => cell[i] === HOLE).length > f.ring.length * .4) { s.found.push(f.sp); s.funk += 40; Sfx.tune([440, 660, 880]); api.toast(`${f.txt} +40 blue bits`); } }
        if (!cam.man) { const z = clamp(Math.min(view[0] / (box[2] - box[0] + 40), view[1] / (box[3] - box[1] + 60)), .3, 12), f = 1 - Math.exp(-dt * 1.2); cam.z += (z - cam.z) * f; cam.x += ((box[0] + box[2]) / 2 - cam.x) * f; cam.y += ((box[1] + box[3]) / 2 - cam.y) * f; }
      },
      wheel(x, y, d) { const [wx, wy] = toWorld(x, y); cam.man = true; cam.z = clamp(cam.z * (d > 0 ? .85 : 1.18), .3, 16); cam.x = wx - (x - view[0] / 2) / cam.z; cam.y = wy - (y - view[1] / 2) / cam.z; },
      tools: [['Whole cheese', () => { cam.man = true; cam.z = Math.min(view[0] / (W + 30), view[1] / (H + 30)); cam.x = CX; cam.y = CY; }], ['Follow mice', () => { cam.man = false; }]],
      draw(x, w, h) {
        view = [w, h]; if (dy1 >= dy0) { bx.putImageData(img, 0, 0, 0, dy0, W, dy1 - dy0 + 1); dy0 = H; dy1 = 0; }
        x.fillStyle = '#b3382c'; x.fillRect(0, 0, w, h); x.imageSmoothingEnabled = cam.z < 1;
        const X = v => (v - cam.x) * cam.z + w / 2, Y = v => (v - cam.y) * cam.z + h / 2;
        x.fillStyle = '#d98a1f'; x.fillRect(X(-8), Y(-8), (W + 16) * cam.z, (H + 16) * cam.z); x.drawImage(big, X(0), Y(0), W * cam.z, H * cam.z); x.imageSmoothingEnabled = false;
        const z = cam.z, ms = clamp(z * .45, .5, 3.2);
        for (let i = 0; i < count; i++) { const a = X(mx[i]), b = Y(my[i]); if (a < -20 || b < -20 || a > w + 20 || b > h + 20) continue; const k = kind[i];
          if (ms > .9 && count < 500) { if (k) { x.fillStyle = TINT[k]; x.beginPath(); x.arc(a, b, ms * 5, 0, 7); x.fill(); } put(x, 'mouse', a, b, k === 1 ? ms * 1.4 : ms, vx[i] < 0 ? -1 : 1); }
          else { x.fillStyle = TINT[k]; const q = k === 1 ? 6 : 4; x.fillRect(a - q / 2, b - q / 2, q, q); } }
        x.fillStyle = '#fff0b0'; for (const b of bits) x.fillRect(X(b[0]), Y(b[1]), 3, 3);
        const nl = lvl(g, 'nose'); if (nl && !s.won) { const R = [0, 330, 170, 70][nl]; x.strokeStyle = '#fff'; x.lineWidth = 3; x.setLineDash([10, 8]); x.beginPath(); x.arc(X(GX + HO[0] * R), Y(GY + HO[1] * R), R * z, 0, 7); x.stroke(); x.setLineDash([]); }
        if (g.ptr.down) { x.strokeStyle = '#fff'; x.lineWidth = 3; const q = performance.now() / 500 % 1; x.globalAlpha = 1 - q; x.beginPath(); x.arc(g.ptr.x, g.ptr.y, 8 + q * 40, 0, 7); x.stroke(); x.globalAlpha = 1; }
      },
      save() { const b = new Uint8Array(N / 8); for (let i = 0; i < N; i++) if (cell[i] === HOLE) b[i >> 3] |= 1 << (i & 7); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return { s, box, mask: btoa(o) }; },
      bot(t) { g.ptr.down = false; }, // idles: a floor on how fast the game moves
    };
    const toWorld = (x, y) => [(x - view[0] / 2) / cam.z + cam.x, (y - view[1] / 2) / cam.z + cam.y];
    recruit(); for (let i = 0; i < lvl(g, 'mouse'); i++) recruit(); for (const k of [1, 2, 3]) for (let i = 0; i < lvl(g, KINDS[k]); i++) add(k);
    return g;
  } };
}
