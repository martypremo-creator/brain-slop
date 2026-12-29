// Real mouse on the 3D Earth: start, plant, drag, reload, and finish.
const { chromium } = require('playwright'), assert = require('assert'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 700, height: 500 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(20000);
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.evaluate(() => { window.SLOP_PAUSE = true; }); await p.$eval('#c-planet', e => e.click());
  const run = n => p.evaluate(n => { for (let i = 0; i < n; i++) SLOP.cur.step(1 / 30); }, n), got = () => p.evaluate(() => ({ popped: SLOP.cur.s.popped, taps: SLOP.cur.s.taps, start: SLOP.cur.s.start }));
  assert.equal((await got()).start, null);
  await p.evaluate(() => SLOP.cur.begin(39.7, -105)); await run(150);
  const at = await p.evaluate(() => { const r = document.querySelector('#game canvas:last-of-type').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await p.mouse.move(...at); await run(2); await p.mouse.down(); await run(2); await p.mouse.up(); await run(90); const a = await got(); assert(a.taps === 1 && a.popped > 3, 'a tap plants and spreads ' + JSON.stringify(a));
  await p.mouse.down(); await run(1); for (let i = 1; i < 9; i++) { await p.mouse.move(at[0] + i * 12, at[1]); await run(1); } await p.mouse.up(); await run(60); assert.equal((await got()).taps, 1, 'a drag does not plant');
  const cam = () => p.evaluate(() => [...SLOP.cur.peek().cam.v]), c0 = await cam(); await p.mouse.down({ button: 'right' }); for (let i = 1; i < 9; i++) await p.mouse.move(at[0] + 96 - i * 12, at[1] + i * 5); await p.mouse.up({ button: 'right' }); await run(30); const c1 = await cam(); assert(Math.hypot(...c0.map((v, i) => v - c1[i])) > .01, 'right-drag moves the camera'); assert.equal((await got()).taps, 1, 'right-drag does not plant');
  await p.keyboard.down('d'); await run(20); await p.keyboard.up('d'); const c2 = await cam(); assert(Math.hypot(...c1.map((v, i) => v - c2[i])) > .01, 'keys move the camera');
  // Real places: lakes have no ground, rivers run where they should.
  const wet = await p.evaluate(() => { const d = SLOP.cur.peek(), near = (la, lo) => { const r = Math.PI / 180, v = [Math.cos(la * r) * Math.cos(lo * r), Math.sin(la * r), -Math.cos(la * r) * Math.sin(lo * r)]; let b = 9, kb = 9; for (let i = 0; i < d.n; i++) { const q = Math.hypot(d.p[i * 3] - v[0], d.p[i * 3 + 1] - v[1], d.p[i * 3 + 2] - v[2]); if (q < b) b = q; if (d.kind[i] === 2 && q < kb) kb = q; } return [b / r, kb / r]; };
    return { lakes: { Superior: near(47.7, -87.5), Michigan: near(43.5, -87), Victoria: near(-1, 33), Baikal: near(53.5, 108.2) }, rivers: { Cairo: near(29.9, 31.25), Khartoum: near(15.6, 32.5), Manaus: near(-3.2, -60), StLouis: near(38.6, -90.2), Budapest: near(47.5, 19.05), Wuhan: near(30.6, 114.3), Varanasi: near(25.3, 83) }, count: d.kind.filter(k => k === 2).length, n: d.n }; });
  console.log(JSON.stringify(wet, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v)); for (const [k, v] of Object.entries(wet.lakes)) assert(v[0] > .2, k + ' is water'); for (const [k, v] of Object.entries(wet.rivers)) assert(v[1] < .6, k + ' has its river');
  const before = (await got()).popped; await p.reload(); await p.evaluate(() => { window.SLOP_PAUSE = true; if (!SLOP.cur) document.querySelector('#c-planet').click(); }); await run(2); assert((await got()).popped >= before, 'grass survives a reload');
  await p.click('#shop [data-r]'); await p.click('#rn'); assert((await got()).popped >= before); await p.click('#shop [data-r]'); await p.click('#ry'); assert.equal((await got()).popped, 0, 'reset starts over');
  await b.close(); assert.deepEqual(errs, []); console.log('planet ok');
})().catch(e => { console.log(e.message); process.exit(1); });
