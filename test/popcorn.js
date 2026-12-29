// Plays whole runs and reports, for each pan, how a batch goes. Marty's note: upgrades made every first tap clear the pan.
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), errs = [];
  const one = async () => { const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + path.resolve(__dirname, '../index.html'));
    return p.evaluate(() => { const g = GAMES.popcorn.make(null, { toast() {}, win() {} }), rows = [], w = performance.now(); let n = 0;
      for (let i = 0; i < 40 * 1800 && !g.s.won && performance.now() - w < 50000; i++) { if (i % 6 === 0) g.bot(); const pan = g.s.pan; g.step(1 / 30); if (g.s.batches > n) { n = g.s.batches; rows.push([pan, parseInt(g.hud()[2])]); }
        if (i % 90 === 0) { const o = g.shop.filter(it => it.id !== 'auto' && canBuy(g, it)).sort((a, b) => costOf(g, a) - costOf(g, b)); if (o[0]) buy(g, o[0]); } }
      return { rows, min: g.s.t / 60, won: g.s.won, lv: g.s.lv }; }); };
  const rs = await Promise.all([one(), one(), one(), one()]), all = rs.flatMap(r => r.rows);
  for (let k = 0; k < 7; k++) { const f = all.filter(r => r[0] === k).map(r => r[1]), pct = t => Math.round(f.filter(t).length / f.length * 100); console.log(`pan ${k}: ${(f.length / 4).toFixed(1)} batches, fizzle(<30) ${pct(v => v < 30)}%, middle ${pct(v => v >= 30 && v < 90)}%, good ${pct(v => v >= 90)}%, all ${pct(v => v === 100)}%`); }
  console.log(rs.map(r => `${r.won ? 'won' : 'not won'} ${r.min.toFixed(1)}min`).join(', '), JSON.stringify(rs[0].lv)); await b.close(); console.log(errs.length ? errs[0] : 'no errors'); process.exit(errs.length ? 1 : 0); })();
