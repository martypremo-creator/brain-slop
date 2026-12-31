// A second copy of the two big saves, in the browser's larger store (IndexedDB). Local storage holds about 5 million letters and a big lawn will reach that one day.
// For now it is only written, read back and compared. No game ever opens it, and saving works exactly as before if anything here fails. Not covered: small notes a game keeps beside its save, such as `slop.night`.
// Two copies per game take turns, so one whole copy is always there, even if the page closes halfway through writing the other. The one with the most grass is never the one written over: a small or empty game can only ever replace the smaller copy. Only Start over clears both.
{
const GAMES2 = ['walk', 'still'], EVERY = 12e4, LONG = 2e4, last = {}, want = {}, known = {}, state = {}; let db = null, line = Promise.resolve();
const can = () => { try { return !!window.indexedDB && !window.Saves?.second; } catch { return false; } };
const open = () => db ??= new Promise((ok, no) => { const r = indexedDB.open('slop-saves', 1); r.onupgradeneeded = () => { r.result.createObjectStore('about'); r.result.createObjectStore('text'); }; r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); }; r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked')); }).catch(e => { db = null; throw e; });
// One transaction over both shelves, and it may not take forever: past the limit it is called off, so it can't land later either. Done means the browser says the whole write is finished, not that it was asked for.
const run = (mode, f) => { let t = null, off = false, clock; const go = (async () => { const d = await open(); if (off) return; return new Promise((ok, no) => { t = d.transaction(['about', 'text'], mode); let v; t.oncomplete = () => ok(v); t.onerror = t.onabort = () => no(t.error || new Error('stopped')); f(t.objectStore('about'), t.objectStore('text'), x => { v = x; }); }); })(); return Promise.race([go, new Promise((_, no) => { clock = setTimeout(() => { off = true; try { t?.abort(); } catch {} db = null; no(new Error('it took too long')); }, Mirror.long); })]).finally(() => clearTimeout(clock)); };
const sum = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
const sound = r => !!r && typeof r.text === 'string' && r.text.length === r.len && sum(r.text) === r.sum, mark = (key, r) => [key, r.n, r.at, r.sum, r.len].join();
// Reads both copies' labels, and the whole text only of one this page hasn't checked yet. Then `then` gets the labels of the sound ones, still inside the same transaction, so no other tab can slip in between.
const both = (k, A, T, then) => { const o = [null, null]; let n = 2; const done = () => { if (!--n) then(o); }; [0, 1].forEach(i => { const key = k + '/' + i; A.get(key).onsuccess = e => { const r = e.target.result; if (!r) return done(); if (known[key] === mark(key, r)) { o[i] = r; return done(); } T.get(key).onsuccess = e => { if (sound({ ...r, text: e.target.result })) { o[i] = r; known[key] = mark(key, r); } done(); }; }; }); };
// Everything waits its turn, so starting over can't be undone by a copy that was still being written.
const turn = f => line = line.then(f, f);
const fail = (k, e) => { state[k] = { ok: false, at: Date.now(), why: String(e?.message || e) }; };
async function write(k) {
  const q = want[k]; delete want[k]; if (!q) return; const { text, laid, total, build, at } = q;
  try {
    const len = text.length, s = sum(text); const { key, rec, more } = await run('readwrite', (A, T, give) => both(k, A, T, o => {
      const [a, b] = o, big = (x, y) => x.total - y.total || x.n - y.n, best = a && b ? (big(a, b) > 0 ? 0 : 1) : a ? 0 : b ? 1 : -1, key = k + '/' + (best === 0 ? 1 : 0), rec = { n: Math.max(a?.n || 0, b?.n || 0) + 1, at, build, laid, total, len, sum: s }; A.put(rec, key); T.put(text, key); give({ key, rec, more: best < 0 || o[best].total <= total ? 0 : o[best].total }); }));
    const back = await run('readonly', (A, T, give) => { A.get(key).onsuccess = e => { const r = e.target.result; T.get(key).onsuccess = e => give({ r, text: e.target.result }); }; });
    if (back.r && mark(key, back.r) === mark(key, rec)) { if (back.text !== text) throw new Error('it did not read back the same'); known[key] = mark(key, rec); } // another tab may have written since, which is fine
    state[k] = { ok: true, at, len, laid, more };
  } catch (e) { fail(k, e); }
}
const Mirror = window.Mirror = {
  state, sum, sound, long: LONG,
  // Called after a save has gone into local storage, with exactly the text that is there. Most calls do nothing: once in two minutes is enough, and `now` is for leaving. If the store is slow, only the newest waits.
  put(k, text, v, build, now) {
    if (!GAMES2.includes(k) || !can()) return; const at = Date.now(); if (!now && at - (last[k] || 0) < EVERY) return; last[k] = at;
    const had = want[k]; want[k] = { text, laid: v?.s?.laid || 0, total: v?.s?.total || v?.s?.laid || 0, build, at }; return had ? line : turn(() => write(k));
  },
  // Starting over forgets both copies too.
  clear(k) { delete last[k]; delete want[k]; if (!can()) return; return turn(async () => { try { await run('readwrite', (A, T) => { for (const i of [0, 1]) { A.delete(k + '/' + i); T.delete(k + '/' + i); delete known[k + '/' + i]; } }); delete state[k]; } catch (e) { fail(k, e); } }); },
  idle: () => line,
  copies: k => run('readonly', (A, T, give) => { const o = [undefined, undefined]; give(o); [0, 1].forEach(i => { A.get(k + '/' + i).onsuccess = e => { const r = e.target.result; if (r) T.get(k + '/' + i).onsuccess = e => { o[i] = { ...r, text: e.target.result }; }; }; }); }),
  // One plain line for the pause screen.
  says(k) { const q = state[k]; if (!GAMES2.includes(k) || window.Saves?.second) return ''; if (!can()) return 'Second copy of your save: this browser has no room for one.'; if (!q) return 'Second copy of your save: being made.'; const at = new Date(q.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); return q.ok ? `Second copy of your save: matches, ${at}.${q.more ? ` An older one with ${q.more.toLocaleString()} sq ft is kept too.` : ''}` : `Second copy of your save: did not work at ${at} (${q.why}). Your real save is fine.`; },
};
}
