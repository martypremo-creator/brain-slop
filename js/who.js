// A second set of saves, for somebody else on the same browser. While it is open, every `slop.` key any game asks for is quietly read from and written to `slop~2.` instead, so nothing here can reach the first set, not even by mistake. Loads before everything else.
// Which set is open belongs to this tab and lasts until it is closed. As long as there is only one set, nobody is asked anything. Once there are two, a new tab asks whose game it is before anything opens. The first set is stored exactly as it always was.
window.Saves = (() => {
  const TWO = 'slop~2.', ROOM = 5242879, SPARE = 6e5; let who = null; try { who = sessionStorage.getItem('slop-who'); } catch {} const second = who === '2';
  const P = Storage.prototype, { getItem: get, setItem: set, removeItem: cut } = P, all = () => { try { return Object.keys(localStorage); } catch { return []; } };
  const used = () => all().reduce((n, k) => n + k.length + (get.call(localStorage, k) || '').length, 0), at = (o, k) => o === localStorage && /^slop\./.test(k) ? TWO + String(k).slice(5) : k;
  if (second) {
    P.getItem = function (k) { return get.call(this, at(this, k)); }; P.removeItem = function (k) { return cut.call(this, at(this, k)); };
    // The first set must always have room to grow, so this one stops short of filling the browser.
    P.setItem = function (k, v) { const q = at(this, k); if (q !== k) { const more = String(v).length - (get.call(this, q) || '').length; if (more > 0 && used() + more > ROOM - SPARE) throw new DOMException('Kept free for the first save', 'QuotaExceededError'); } return set.call(this, q, v); };
  }
  const two = all().some(k => k.startsWith(TWO) && /^slop~2\.(walk|still|night)$/.test(k));
  return { second, two: two || second, ask: two && !who, used,
    // How much grass each set has, for telling them apart.
    laid() { return ['slop.', TWO].map(p => ['walk', 'still'].reduce((n, k) => { try { return n + (JSON.parse(get.call(localStorage, p + k))?.s?.total || 0); } catch { return n; } }, 0)); },
    // Copies set aside at updates, which may go when room is short, in the order they may go. The second set only ever offers its own.
    spares() { const mine = all().filter(k => /^slop(~2)?\..+\.before$/.test(k) && (!second || k.startsWith(TWO))).map(k => second ? 'slop.' + k.slice(TWO.length) : k), late = k => k === 'slop.walk.before' ? 2 : k.startsWith(TWO) ? 0 : 1; return mine.sort((a, b) => late(a) - late(b)); },
    room() { return second || used() < ROOM - SPARE * 1.5; },
    go(two) { try { sessionStorage.setItem('slop-who', two ? '2' : '1'); return true; } catch { return false; } } };
})();
