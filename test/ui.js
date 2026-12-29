// Checks the feedback box (saved and failed), saves surviving a reload, a real mouse, sound, and a phone-sized screen.
const { chromium, devices } = require('playwright'), path = require('path'), url = 'file://' + path.resolve(__dirname, '../index.html'), assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), errs = [], out = process.env.SHOTS || '/tmp/shots';
  const mk = async (o, db) => { const p = await (await b.newContext(o)).newPage(); p.on('pageerror', e => errs.push(e.message)); if (db) await p.addInitScript(() => { window.sent = []; window.claude = { use: async () => ({ doc: k => ({ set: async v => window.sent.push([k, v]) }) }) }; }); await p.goto(url); return p; };
  const save = async () => { const p = await mk({ viewport: { width: 1100, height: 720 } }, true); await p.click('#c-cheese'); await p.mouse.move(500, 300); await p.mouse.down(); await p.waitForTimeout(2500); await p.mouse.up();
    const e = await p.evaluate(() => SLOP.cur.s.eaten); assert(e > 0, 'mice eat'); assert(await p.evaluate(() => Sfx.ac?.state === 'running' && Music.step > 4), 'music plays');
    await p.click('#rate'); await p.click('#f0'); await p.click('#h0'); await p.fill('#note', 'more mice'); await p.screenshot({ path: out + '/fb.png' }); await p.click('#fbgo'); await p.waitForFunction(() => window.sent.length);
    const [k, v] = (await p.evaluate(() => window.sent))[0]; assert(k.startsWith('feedback/') && v.face === 'Tickled' && v.tags[0] === 'Too slow' && v.note === 'more mice' && v.stats.lv, 'feedback shape');
    await p.waitForFunction(() => !document.getElementById('fb').open); await p.click('#back'); await p.reload(); await p.click('#c-cheese'); assert(await p.evaluate(() => SLOP.cur.s.eaten) >= e, 'save survives'); };
  const fail = async () => { const p = await mk({}, false); await p.click('#c-popcorn'); await p.click('#rate'); await p.click('#f2'); await p.click('#fbgo'); await p.waitForSelector('#fbc:not([hidden])'); };
  const phone = async () => { const p = await mk(devices['iPhone 13'], false); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll'); await p.screenshot({ path: out + '/ph-menu.png' });
    await p.tap('#c-lawn'); await p.waitForTimeout(600); const r = await p.evaluate(() => { const c = document.getElementById('cv').getBoundingClientRect(); return [c.width, c.height]; }), k = Math.min(r[0] / 1440, (r[1] - 60) / 720);
    await p.touchscreen.tap((r[0] - 1440 * k) / 2 + 300 * k, (r[1] - 720 * k) / 2 + 20 + 200 * k); await p.waitForTimeout(300); assert(await p.evaluate(() => !!SLOP.cur.s.start), 'start picked'); for (let i = 0; i < 12; i++) await p.touchscreen.tap(150, 300); await p.waitForTimeout(300); await p.screenshot({ path: out + '/ph-lawn.png' }); };
  await Promise.all([save(), fail(), phone()]); assert.deepEqual(errs, []); await b.close(); console.log('ui ok');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
