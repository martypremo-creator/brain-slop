// Real mouse on the 3D Earth: start, plant, drag, reload, and finish.
const { chromium } = require('playwright'), assert = require('assert'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 700, height: 500 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(20000);
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.evaluate(() => { window.SLOP_PAUSE = true; }); await p.click('#c-planet');
  const run = n => p.evaluate(n => { for (let i = 0; i < n; i++) SLOP.cur.step(1 / 30); }, n), got = () => p.evaluate(() => ({ popped: SLOP.cur.s.popped, taps: SLOP.cur.s.taps, start: SLOP.cur.s.start }));
  assert.equal((await got()).start, null);
  await p.evaluate(() => SLOP.cur.begin(39.7, -105)); await run(150);
  const at = await p.evaluate(() => { const r = document.querySelector('#game canvas:last-of-type').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await p.mouse.move(...at); await run(2); await p.mouse.down(); await run(2); await p.mouse.up(); await run(90); const a = await got(); assert(a.taps === 1 && a.popped > 3, 'a tap plants and spreads ' + JSON.stringify(a));
  await p.mouse.down(); await run(1); for (let i = 1; i < 9; i++) { await p.mouse.move(at[0] + i * 12, at[1]); await run(1); } await p.mouse.up(); await run(60); assert.equal((await got()).taps, 1, 'a drag does not plant');
  const before = (await got()).popped; await p.reload(); await p.evaluate(() => { window.SLOP_PAUSE = true; if (!SLOP.cur) document.querySelector('#c-planet').click(); }); await run(2); assert((await got()).popped >= before, 'grass survives a reload');
  await b.close(); assert.deepEqual(errs, []); console.log('planet ok');
})().catch(e => { console.log(e.message); process.exit(1); });
