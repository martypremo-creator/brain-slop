// A second copy of the two big saves, in the browser's larger store (IndexedDB). Local storage holds about 5 million letters and a big lawn will reach that one day.
// For now it is only written, read back and compared. No game ever opens it, and saving works exactly as before if anything here fails.
// Two copies per game take turns, so one whole copy is always there, even if the page closes halfway through writing the other.
{
const GAMES2 = ['walk', 'still'], EVERY = 12e4, last = {}, next = {}, state = {}; let db = null, line = Promise.resolve();
const open = () => db ??= new Promise((ok, no) => { const r = indexedDB.open('slop-saves', 1); r.onupgradeneeded = () => r.result.createObjectStore('copies'); r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); }; r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked')); }).catch(e => { db = null; throw e; });
// Done means the browser says the whole write is finished, not that it was asked for.
const run = async (mode, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction('copies', mode), r = f(t.objectStore('copies')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error || new Error('stopped')); }); };
const sum = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
const sound = r => !!r && typeof r.text === 'string' && r.text.length === r.len && sum(r.text) === r.sum;
// Everything waits its turn, so starting over can't be undone by a copy that was still being written.
const turn = f => line = line.then(f, f);
const Mirror = window.Mirror = {
  state, sum, sound,
  // Called after a save has gone into local storage, with exactly the text that is there. Most calls do nothing: once in two minutes is enough, and `now` is for leaving.
  put(k, text, v, build, now) {
    if (!GAMES2.includes(k) || !window.indexedDB) return; const t = Date.now(); if (!now && t - (last[k] || 0) < EVERY) return; last[k] = t;
    return turn(async () => { try {
      if (!(k in next)) { const [a, b] = [await run('readonly', s => s.get(k + '/0')), await run('readonly', s => s.get(k + '/1'))]; next[k] = { slot: !sound(a) ? 0 : !sound(b) ? 1 : a.n < b.n ? 0 : 1, n: Math.max(a?.n || 0, b?.n || 0) + 1 }; }
      const q = next[k], key = k + '/' + q.slot, rec = { n: q.n, at: t, build, laid: v?.s?.laid || 0, total: v?.s?.total || 0, len: text.length, sum: sum(text), text };
      await run('readwrite', s => s.put(rec, key)); const back = await run('readonly', s => s.get(key)); if (back?.text !== text || back.sum !== rec.sum) throw new Error('it did not read back the same');
      next[k] = { slot: 1 - q.slot, n: q.n + 1 }; state[k] = { ok: true, at: t, len: rec.len, laid: rec.laid };
    } catch (e) { delete next[k]; state[k] = { ok: false, at: t, why: String(e?.message || e) }; } });
  },
  // Starting over forgets both copies too.
  clear: k => (delete last[k], turn(async () => { try { await run('readwrite', s => { s.delete(k + '/0'); return s.delete(k + '/1'); }); delete next[k]; delete state[k]; } catch (e) { state[k] = { ok: false, at: Date.now(), why: String(e?.message || e) }; } })),
  idle: () => line,
  copies: async k => [await run('readonly', s => s.get(k + '/0')), await run('readonly', s => s.get(k + '/1'))],
  // One plain line for the pause screen.
  says(k) { const q = state[k]; if (!GAMES2.includes(k)) return ''; if (!window.indexedDB) return 'Second copy of your save: this browser has no room for one.'; if (!q) return 'Second copy of your save: being made.'; const at = new Date(q.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); return q.ok ? `Second copy of your save: matches, ${at}.` : `Second copy of your save: did not work at ${at} (${q.why}). Your real save is fine.`; },
};
}
