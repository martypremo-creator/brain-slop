// Plays each game in a real browser at high speed and prints when things happen.
// usage: NODE_PATH=$(npm root -g) node test/bot.js [cheese|dog|popcorn ...]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), games = process.argv.slice(2).length ? process.argv.slice(2) : ['cheese', 'dog', 'popcorn', 'lawn'], out = process.env.SHOTS || '/tmp/shots';
  let bad = 0;
  for (const k of games) {
    const p = await b.newPage({ viewport: { width: 1100, height: 720 } }); p.on('pageerror', e => { bad++; console.log('ERROR', e.message); });
    await p.goto('file://' + path.resolve(__dirname, '../index.html')); if (k === games[0]) { await p.waitForTimeout(700); await p.screenshot({ path: out + '/menu.png' }); }
    await p.$eval('#c-' + k, e => e.click()); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${k}-0.png` });
    const mins = +(process.env.MINS || 40); let prev = 0, won = 0;
    for (const m of [1, 3, 6, 10, 15, 20, 30, 40, 60].filter(m => m <= mins)) {
      const r = await p.evaluate(([d, pre]) => { window.SLOP_PAUSE = true; const g = SLOP.cur, dt = 1 / 30, log = []; let w0 = performance.now(), gap = 0, maxGap = 0, buys = 0;
        for (let i = 0; i < d * 60 * 30; i++) { if (i % 6 === 0) g.bot(); g.step(dt); if (i % 90 === 0) { let any = false, o = g.shop.filter(it => canBuy(g, it)).sort((a, b) => costOf(g, a) - costOf(g, b)); if (o[0] && buy(g, o[0])) { any = true; buys++; } gap = any ? 0 : gap + 3; maxGap = Math.max(gap, maxGap); } if (g.s.won && !g.wt) g.wt = +(g.s.t / 60).toFixed(1); if (performance.now() - w0 > 90000) { log.push('slow'); break; } }
        g.ptr.down = false; window.SLOP_PAUSE = false; return { ...g.stats(), wonAt: g.wt, buys, longestWaitSec: maxGap, msPerSimSec: +((performance.now() - w0) / (d * 60)).toFixed(2), log, money: g.hud()[0] }; }, [m - prev, prev]);
      prev = m; await p.waitForTimeout(500); if (await p.$('#win[open]')) await p.click('#wk'); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${k}-${m}.png` });
      console.log(k, m + 'min', JSON.stringify(r)); if (r.wonAt && ++won > 0) break;
    }
    await p.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
