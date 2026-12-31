// Menu, game loop, shop, saves, and the feedback box.
{
const $ = i => document.getElementById(i), cv = $('cv'), cx = cv.getContext('2d'), BUILD = '0.0.89';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const load = k => { try { return JSON.parse(localStorage.getItem('slop.' + k)); } catch { return null; } };
// A browser gives a page about 5.2 million letters. If a save no longer fits, the copies set aside at updates go first, because the lawn as it is now matters more than the lawn as it was.
const sets = Saves.spares, used = Saves.used;
const store = (k, v) => { const t = JSON.stringify(v), put = () => { try { localStorage.setItem('slop.' + k, t); return true; } catch { return false; } }, did = () => { if (k === id) { store.at = new Date(); unfull(); try { window.Mirror?.put(k, t, v, BUILD, document.hidden || store.now); } catch {} /* the second copy can fail any way it likes: this save went through */ } return true; }; if (put()) return did(); for (const q of sets()) { try { localStorage.removeItem(q); } catch {} if (put()) return did(); }
  if (k === id) full(t); return false; };
// Stays up until saving works again.
const unfull = () => $('nosave')?.remove();
function full(t) {
  let d = $('nosave'); if (!d) { d = document.createElement('div'); d.id = 'nosave'; d.setAttribute('role', 'alert'); d.innerHTML = '<span></span> <button type="button">Save a copy to a file</button>'; document.body.append(d); }
  const m = 'Your browser is out of room, so the game is not saving right now. ' + (store.at ? `Your last good save is from ${store.at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} and is safe.` : 'Your last good save is safe.') + ' Keep this page open and tell Claude.'; if (d.firstChild.textContent !== m) d.firstChild.textContent = m;
  d.lastChild.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.download = `brain-slop-${id || 'game'}-save.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
}
// The first time a new version opens a save, the old one is set aside untouched.
// It is only kept while there is plenty of room. Versions before 0.0.35 don't stop at a newer save: they set it aside, misread it and save over it. `top` is the newest version that ever saved here, so if one that old has been in since, the save it set aside comes back, and what it wrote is kept as `old`.
const ROOMY = 34e5, keep = k => {
  const key = 'slop.' + k, get = q => { try { return localStorage.getItem(key + q); } catch { return null; } }, put = (q, x) => { try { localStorage.setItem(key + q, x); return true; } catch { return false; } }, v = get('.v'), top = get('.top'); let raw = get('');
  if (raw && v && top && newer(top, v) && newer('0.0.35', v)) { const good = get('.before'), mine = raw; if (good && good !== raw) { try { localStorage.removeItem(key + '.before'); } catch {} if (put('', good)) { raw = good; put('.old', mine); setTimeout(() => api.toast('An old copy of the game had opened your save. The full one is back.', 9000), 900); } else { put('', mine); put('.before', good); } } }
  if (raw && v !== BUILD) { put('.before', raw); if (used() > ROOMY) for (const q of sets()) if (used() > ROOMY) try { localStorage.removeItem(q); } catch {} } put('.v', BUILD); if (!top || newer(BUILD, top)) put('.top', BUILD); };
let cur = null, id = null, W = 0, H = 0, last = 0, ui = 0, sv = 0, fbFor = null, face = '', chips = new Set(), db = null, asked = {}, toastAt = 0, noteT = 0;
// Only the claude.ai page can store notes. Anywhere else, the button copies the note instead.
const hosted = !!window.claude?.use; $('fbgo').textContent = hosted ? 'Send' : 'Copy note';
window.claude?.use?.('db').then(d => { db = d; if (d) $('lognote').hidden = false; }).catch(() => {});

// Nobody Home starts from wherever Turf the Planet was when the two split.
if (localStorage.getItem('slop.empty') === null && load('walk')) { const v = load('walk'); v.grid = Turf.first(v.grid); delete v.s?.towns; delete v.s?.low; store('empty', v); } // it reads only the first kind of save, and knows nothing of other towns
// The two big games lead, side by side, each with a picture of itself. The second one is only listed in a browser that has been in there before. Everything else waits behind a button.
const been = () => { try { return !!localStorage.getItem('slop.still'); } catch { return false; } }, NAMES = { still: 'Nobody Home', empty: 'Nobody Home, the first one' }, PICS = { walk: 'day', still: 'night' };
const card = k => { const g = GAMES[k], pic = PICS[k]; return `<button class="card${pic ? ' big' : ''}" id="c-${k}" data-k="${k}">${pic ? `<img src="pics/${pic}.jpg" alt="" loading="lazy">` : '<canvas></canvas>'}<div><h2>${NAMES[k] || g.title}</h2>${pic ? '' : `<p>${g.blurb}</p>`}<b>${load(k) ? 'Keep going' : 'Play'}</b></div></button>`; };
$('cards').innerHTML = ['walk', 'still'].map(card).join(''); $('old').innerHTML = ['popcorn', 'empty', 'planet', 'cheese', 'lawn', 'dog'].map(card).join(''); const listed = () => { $('c-still').hidden = !been(); }; listed();
$('more').onclick = () => { $('old').hidden = !$('old').hidden; $('more').setAttribute('aria-expanded', !$('old').hidden); if (!$('old').hidden) $('old').scrollIntoView({ block: 'end' }); };
// Two sets of saves: yours, and one for somebody else. Switching starts the page again, so nothing of one is still in memory in the other.
{ const b = $('who'), two = Saves.second; $('whop').textContent = two ? 'Second save. The first one is left alone.' : ''; $('whop').hidden = !two; b.textContent = two ? 'Back to the first save' : 'Second save, for someone else'; b.onclick = () => { if (!two && !Saves.room()) { $('whop').textContent = 'This browser is too full for a second save right now.'; $('whop').hidden = false; return; } if (Saves.go(!two)) location.replace(location.pathname + location.search); }; }
const cards = [...document.querySelectorAll('.card')];
cards.forEach(c => c.onclick = () => open(c.dataset.k));

const nums = () => opts.nums?.[id] ?? id !== 'still'; // the big numbers over the grass as you lay it by hand: each game keeps its own choice
const api = {
  nums,
  toast(t, hold) { const now = performance.now(); if (!hold && now - toastAt < 350 && $('toasts').children.length > 1) return; toastAt = now; if (cur) mark('marks', t); const p = document.createElement('p'); p.textContent = t; if (hold) p.className = 'hold'; $('toasts').append(p); while ($('toasts').children.length > 2) ($('toasts').querySelector(':not(.hold)') || $('toasts').firstChild).remove(); setTimeout(() => p.remove(), hold || 3200); },
  note(t, p) { mark('marks', t); $('nt').textContent = t; $('np').textContent = p; $('story').hidden = false; clearTimeout(noteT); noteT = setTimeout(() => { $('story').hidden = true; }, 14000); },
  ask(t, p, no, yes, fn) { $('qt').textContent = t; $('qp').textContent = p; $('qn').textContent = no; $('qy').textContent = yes; $('qy').onclick = () => { $('qs').close(); fn(); }; $('qs').showModal(); },
  pick(t, items, find, say = {}) { const part = q => q.area ? q.laid / q.area * 100 : 0, SORTS = [['% done', (a, b) => part(b) - part(a) || b.laid - a.laid], ['Most grass', (a, b) => b.laid - a.laid], ['Recent', (a, b) => b.at - a.at], ['Crew', (a, b) => b.crew - a.crew || b.laid - a.laid], ['Name', (a, b) => a.name.localeCompare(b.name)]];
    // Your towns from most done to least, numbered, with the percent beside each and as many decimals on every row, so the order reads at a glance. The first few, then all of them with other ways to sort when asked.
    let all = false; const board = list => { const few = list.length > 6 && !all, n = few || list.length < 7 ? 0 : Math.min(4, load('sort') ?? 0), low = Math.min(...list.map(part).filter(p => p > 0)), D = low < 1 ? Math.min(6, 1 - Math.floor(Math.log10(low))) : 1, done = q => { const p = part(q); return !p ? 'size not known' : p < .1 ** D ? `under ${(.1 ** D).toFixed(D)}%` : p.toFixed(D) + '%'; }; $('th').textContent = (say.head || 'Your towns') + ['. Most done first', '. Most grass first', '. Newest first', '. Biggest crew first', '. A to Z'][n]; $('ts').hidden = few || list.length < 7;
      $('ts').replaceChildren(...SORTS.map(([nm], k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = nm; b.setAttribute('aria-pressed', k === n); b.onclick = () => { store('sort', k); board(list); }; return b; }));
      const r = [...list].sort(SORTS[n][1]); show((few ? r.slice(0, 5) : r).map((q, i) => [`${i + 1}. ${q.name}`, (q.here ? 'You are here' : q.group.split(',')[0]) + `, ${q.laid.toLocaleString('en-US')} sq ft` + (q.crew && !q.here ? `, ${q.crew} working` : ''), q.go, done(q)]));
      if (few) { const b = document.createElement('button'); b.className = 'all'; b.textContent = `See all ${list.length} towns`; b.onclick = () => { all = true; board(list); $('tl').querySelector('button')?.focus(); }; $('tl').append(b); } };
    const show = list => $('tl').replaceChildren(...list.map(([n, note, fn, far]) => { const b = document.createElement('button'), i = document.createElement('small'); b.textContent = n; i.textContent = note; b.append(i); if (far) { const e = document.createElement('em'); e.textContent = far; b.append(e); } b.onclick = () => { $('tw').close(); fn(); }; return b; }));
    $('tq').onkeydown = e => { if (e.key === 'Enter' && $('tq').value.trim().length > 1) { e.preventDefault(); $('tl').querySelector('button')?.click(); } };
    $('tt').textContent = t; $('tw').classList.toggle('tight', !!say.tight); $('tw').querySelector('label').textContent = say.ask || 'Type any town on Earth'; $('tq').placeholder = say.hint || 'Paris, Tulum, Glenwood Springs'; $('tq').value = ''; $('tq').hidden = $('tw').querySelector('label').hidden = !find; $('tq').oninput = () => { const q = $('tq').value; $('th').textContent = q.trim().length > 1 ? '' : say.head || 'Your towns'; $('th').hidden = !find || q.trim().length > 1 || !items.length; const rank = !Array.isArray(items[0]) && items.length > 0 && q.trim().length < 2; $('ts').hidden = !rank; if (rank) return board(items); const r = q.trim().length > 1 ? find(q) : Array.isArray(items[0]) ? items : []; show(r); if (!r.length && q.trim().length > 1) $('tl').textContent = r.more ? 'Looking.' : say.none || 'No town by that name. Tiny places turn up once you are in a town near them.'; r.more?.then(() => { if ($('tw').open && $('tq').value === q) $('tq').oninput(); }); }; $('tq').oninput(); if (cur) cur.ptr.down = false; $('tw').showModal(); (find ? $('tq') : say.tight ? $('tx') : $('tl').querySelector('button') || $('tx')).focus(); },
  win(t, p) { mark('marks', 'WON'); $('wt').textContent = t; $('wp').textContent = p; if (cur) cur.ptr.down = false; setTimeout(() => { if (cur && !$('win').open) $('win').showModal(); }, 1200); } };

// Play log: one document per sitting, so pacing can be read without anyone writing it up.
let log = null, logKey = '', busy = false, logT = 0;
const startLog = k => { logKey = 'plays/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); log = { game: k, build: BUILD, started: new Date().toISOString(), resumedAt: cur.stats().minutes, buys: [], marks: [], presses: 0 }; logT = 0; };
const mark = (list, v) => { if (list === 'marks') Playtest.said(v); if (log && log[list].length < 600) log[list].push([+(cur.s.t / 60).toFixed(2), v]); };
async function flush(why) {
  if (!db || !log || !cur || (busy && !why)) return; const doc = JSON.parse(JSON.stringify({ ...log, stats: cur.stats(), hud: cur.hud(), last: why || 'playing', updated: new Date().toISOString() })), key = logKey;
  busy = true; try { await db.doc(key).set(doc); } catch {} busy = false;
}

// A save that is there but can't be read is never played over, and nothing of it is touched. The game stays shut and says so.
const text = k => { try { return localStorage.getItem('slop.' + k); } catch { return null; } }, torn = k => { const t = text(k); if (t === null) return false; try { const v = JSON.parse(t); return !v || typeof v !== 'object' || (k === 'walk' || k === 'still') && !Object.keys(v.s || {}).length; } catch { return true; } };
function shut(k) { full(text(k) || ''); const d = $('nosave'); d.firstChild.textContent = 'Your save is here, but this version of the game can\u2019t read it. Nothing was changed or saved over. Save a copy to a file, then tell Claude.'; }
// A browser can bring back an old copy of the page. It must never open, or write over, what a newer version saved: it fetches the newer page instead, once.
const behind = k => { try { const v = localStorage.getItem('slop.' + k + '.v'); return v && newer(v, BUILD) ? v : ''; } catch { return ''; } };
function open(k) {
  if (cur) close(); { const v = behind(k); if (v && !hosted && location.protocol !== 'file:' && !location.search.includes('again=')) return location.replace(location.pathname + '?v=' + v + '&again=' + Date.now().toString(36) + '#' + k); }
  if (torn(k)) { id = k; shut(k); id = null; return; }
  Sfx.wake(); id = k; const G = GAMES[k]; $('menu').hidden = true; $('game').hidden = false; $('toasts').textContent = ''; $('story').hidden = true;
  keep(k); const saved = load(k); try { cur = G.make(saved, api); } catch (e) { if (!saved) throw e; console.error(e); shut(k); cur = id = null; $('game').hidden = true; $('menu').hidden = false; return; }
  $('game').style.setProperty('--a', G.accent);
  $('game').classList.toggle('quiet', !!cur.quiet); $('pane').hidden = !cur.quiet; $('game').classList.remove('open'); $('shop').innerHTML = (cur.more ? '<p id="extra"></p>' : '') + (cur.journal ? '<button class="can" data-j="1" id="jb"></button>' : '') + cur.tools.map((t, i) => `<button class="can" data-t="${i}">${t[0]}</button>`).join('') + cur.shop.map((it, i) => `<button id="b-${it.id}" data-i="${i}"><span>${it.name}</span><i></i><small></small></button>`).join('') + '<button data-u="1" class="upd"></button><button data-r="1">Start over</button>'; showUpdate();
  if (k === 'walk' || G.ring) { Ring.say = cur.say || api.toast; Ring.pick = api.pick; Ring.start(cur); if (k === 'walk') Stats.start(cur, BUILD); Playtest.start(cur, k, BUILD); }
  Music.play(k); size(); shop(); startLog(k); if (location.hash !== '#' + k) location.hash = k;
}
function shop() {
  $('hud').innerHTML = cur.hud().map(t => `<span>${t}</span>`).join('');
  cur.tools.forEach((q, i) => { const b = $('shop').querySelector(`[data-t="${i}"]`); if (q[2]) b.hidden = !q[2](); if (b.textContent !== q[0]) b.textContent = q[0]; }); $('place').textContent = cur.place?.() || '';
  if (Ring.on) { Ring.tick(); $('extra').innerHTML = cur.more().map(q => `<span>${q}</span>`).join(''); }
  else if (cur.quiet) { const n = cur.shop.filter(it => canBuy(cur, it) && !(it.show && !it.show() && !lvl(cur, it.id))).length, t = $('game').classList.contains('open') ? 'Hide menu' : n ? `Menu, ${n} to buy` : 'Menu', c = n && t !== 'Hide menu' ? 'go' : ''; if ($('pane').textContent !== t) $('pane').textContent = t; if ($('pane').className !== c) $('pane').className = c; $('extra').innerHTML = cur.more().map(q => `<span>${q}</span>`).join(''); }
  const h = cur.hint(); if ($('hint').textContent !== h) $('hint').textContent = h;
  if (cur.journal) { const all = cur.journal().flatMap(q => q[1]); $('jb').textContent = `Journal ${all.filter(q => q[2]).length}/${all.length}`; }
  const unit = { crumbs: 'crumbs', funk: 'blue', treats: 'treats', coins: 'coins', cash: 'sq ft' };
  for (const it of cur.shop) { const b = $('b-' + it.id), m = maxed(cur, it), can = canBuy(cur, it); b.hidden = !!(it.show && !it.show() && !lvl(cur, it.id)); b.className = can ? 'can' : m ? 'max' : ''; b.setAttribute('aria-disabled', !can);
    b.children[1].textContent = m ? 'Max' : fmt(costOf(cur, it)) + (Ring.on ? '' : ' ' + unit[it.cur]); b.children[2].textContent = it.desc(); }
}
$('shop').onclick = e => { const b = e.target.closest('button'); if (!b || !cur) return; Sfx.wake(); if (b.dataset.u) return update(); if (b.dataset.r) { cur.ptr.down = false; $('rt').textContent = `Start ${GAMES[id].title} over?`; return $('rs').showModal(); } if (b.dataset.j) return journal(); if (b.dataset.t) return cur.tools[b.dataset.t][1](); if (!b.dataset.i) return; if (buy(cur, cur.shop[b.dataset.i])) { mark('buys', cur.shop[b.dataset.i].id); Sfx.blip(700, .1, 'triangle', .1, 0); shop(); } };
function journal() {
  $('jl').textContent = ''; for (const [h, list] of cur.journal()) { const e = document.createElement('h3'); e.textContent = h; $('jl').append(e); const missing = list.filter(q => !q[2]).length; for (const [d, t, ok] of [...list.filter(q => q[2]), ...(missing ? [['', `${missing} more to find.`, true]] : [])]) { const p = document.createElement('p'); if (d && ok) { const b = document.createElement('b'); b.textContent = d + '. '; p.append(b); } p.append(ok ? t : '???'); $('jl').append(p); } }
  cur.ptr.down = false; $('jr').showModal();
}
$('jx').onclick = () => $('jr').close(); $('nx').onclick = () => { $('story').hidden = true; };
const save = () => !cur || cur.nosave || behind(id) ? true : store(id, cur.save()); // false only when it could not be written
// Saves, then loads the newest build. The new address gets around the browser's cache.
let latest = BUILD; const newer = (a, b) => { const p = a.split('.').map(Number), q = b.split('.').map(Number); for (let i = 0; i < 4; i++) if ((p[i] || 0) !== (q[i] || 0)) return (p[i] || 0) > (q[i] || 0); return false; }; // a fourth number, like 0.0.67.1, is an update of Nobody Home alone
let news = '', told = '';
function update() { if (!save()) return api.toast('Not updating yet: your game could not be saved, and a reload would lose what is new. Keep this page open and tell Claude.'); location.replace(location.pathname + '?v=' + latest + '&t=' + Date.now().toString(36) + location.hash); }
function showUpdate() { const n = newer(latest, BUILD); for (const b of document.querySelectorAll('.upd')) { b.hidden = hosted; b.textContent = n ? `Get version ${latest}, keep progress` : 'Update, keep progress'; b.classList.toggle('new', n); }
  const show = n && !hosted; document.body.classList.toggle('bar', show); $('bar').hidden = !show; if (!show || told === latest) return; $('barv').textContent = `Version ${latest} is ready`; $('barn').textContent = (news ? news + ' ' : '') + 'Your progress is kept.'; if (told !== latest) { told = latest; dispatchEvent(new Event('resize')); Sfx.tune([523, 659, 880]); } }
async function check() { if (hosted || document.hidden) return; try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); const j = await r.json(), v = j.version; if (/^\d+\.\d+\.\d+(\.\d+)?$/.test(v)) { latest = v; news = String(j.news || '').slice(0, 140); showUpdate(); } } catch {} }
// Patch notes, read only when asked for. notes.json is newest first; each release adds its entry on top.
async function whatsNew() {
  let l = []; try { const r = await fetch('notes.json?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) l = await r.json(); } catch {}
  const add = (tag, t) => { const e = document.createElement(tag); e.textContent = t; return e; }, out = []; if (!Array.isArray(l)) l = []; if (!l.length && news) l = [{ v: latest, notes: [news] }];
  for (const q of l.slice(0, 15)) { const u = document.createElement('ul'); u.append(...(q.notes || []).map(t => add('li', String(t)))); out.push(add('h3', q.v === BUILD ? `${q.v}, the one you have` : newer(q.v, BUILD) ? `${q.v}, ready for you` : String(q.v)), u); }
  $('wnl').replaceChildren(...(out.length ? out : [add('p', "The notes didn't load. Try again in a minute.")])); if (cur) cur.ptr.down = false; if (!$('wnw').open) $('wnw').showModal(); $('wnl').scrollTop = 0;
}
window.whatsNew = whatsNew; $('barw').onclick = whatsNew; $('wnx').onclick = () => $('wnw').close();
$('upm').onclick = $('barb').onclick = update; addEventListener('keydown', e => { if (e.key.toLowerCase() === 'u' && !$('bar').hidden && !e.ctrlKey && !e.metaKey && !/TEXTAREA|INPUT/.test(e.target.tagName)) update(); }); if (location.protocol !== 'file:') { check(); setInterval(check, 60000); addEventListener('visibilitychange', check); } showUpdate();
// Wipes only the game being played.
$('rn').onclick = () => $('rs').close(); $('qn').onclick = () => $('qs').close(); $('tx').onclick = () => $('tw').close(); $('ry').onclick = () => { const k = id; $('rs').close(); if (!cur) return; flush('reset'); Playtest.stop(); Ring.stop(); Stats.stop(); cur.dispose?.(); cur = null; try { localStorage.removeItem('slop.' + k); } catch {} try { window.Mirror?.clear(k); } catch {} open(k); };
function close() { save(); flush('back to menu'); Playtest.stop(); Ring.stop(); Stats.stop(); document.exitPointerLock?.(); cur.dispose?.(); cur = null; Music.dark = false; if (location.hash) location.hash = ''; Music.play('menu'); $('game').hidden = true; $('menu').hidden = false; listed(); for (const c of cards) c.querySelector('b').textContent = load(c.dataset.k) ? 'Keep going' : 'Play'; }
// Straight to the main menu from inside a game. If the save can't be written, you stay where you are.
window.toMenu = () => { if (cur && save()) close(); };
$('pane').onclick = () => { if (Ring.on) return Ring.toggle(); $('game').classList.toggle('open'); size(); shop(); };
$('back').onclick = () => { if (!save()) return; const k = id, m = cur.stats().minutes; close(); if (GAMES[k].under) return open(GAMES[k].under); if (m >= 2 && !asked[k]) rate(k); };
// One button, three states: everything, effects only, silence.
// Music starts off. It has its own switch, apart from the sound effects.
let aud = load('audio') ?? { music: false, sound: (load('snd') ?? 0) < 2 }; const setSnd = () => { Music.on = aud.music; Sfx.on = aud.sound; $('mute').textContent = aud.music ? 'Music on' : 'Music off'; $('snd').textContent = aud.sound ? 'Sound on' : 'Sound off'; $('mute').setAttribute('aria-pressed', aud.music); $('snd').setAttribute('aria-pressed', aud.sound); };
for (const [id, k] of [['mute', 'music'], ['snd', 'sound']]) $(id).onclick = () => { aud[k] = !aud[k]; store('audio', aud); setSnd(); Sfx.wake(); }; document.querySelectorAll('.ver').forEach(e => { e.textContent = 'Version ' + BUILD; }); setSnd(); Music.play('menu');
// With two sets of saves, every game says which one it is, on a line of its own so no game's look can hide it.
$('whose').hidden = !Saves.two; $('whose').textContent = Saves.second ? 'Second save' : 'First save';

// Pause. Esc opens it in every game, everything stands still behind it, and Esc or Keep playing goes on. The few settings that matter are right there.
const opts = { vol: 1, look: 1, ...load('opts') }; Sfx.loud(opts.vol);
function pause() {
  if (!cur || document.querySelector('dialog[open]')) return; store.now = true; save(); store.now = false; { const k = id, say = () => { let t = ''; try { t = window.Mirror?.says(k) || ''; } catch {} $('psc').textContent = t; $('psc').hidden = !t; }; say(); try { window.Mirror?.idle().then(() => id === k && say()); } catch {} } cur.ptr.down = false; held.clear(); if (document.pointerLockElement) document.exitPointerLock(); psShow(); $('psv').value = opts.vol; $('psl').value = opts.look; $('psk').hidden = !Ring.on; const turns = !!(cur.look || cur.drag); $('psl').hidden = document.querySelector('label[for=psl]').hidden = !turns; $('psp').textContent = Ring.on ? 'Everything stands still, your crew too, until you come back.' : 'Everything stands still until you come back.'; $('ps').showModal(); $('psx').focus();
}
function psShow() { const sky = cur?.quiet && cur.tools?.[6]; $('psm').textContent = aud.music ? 'Music on' : 'Music off'; $('pss').textContent = aud.sound ? 'Sound on' : 'Sound off'; $('psm').setAttribute('aria-pressed', aud.music); $('pss').setAttribute('aria-pressed', aud.sound); $('psn').hidden = !Ring.on; $('psn').textContent = nums() ? 'Numbers over the grass: on' : 'Numbers over the grass: off'; $('psn').setAttribute('aria-pressed', nums()); const on = !!sky && !!sky[2]?.(); $('psd').hidden = !on; if (on) $('psd').textContent = sky[0]; }
window.pauseGame = pause; $('psx').onclick = () => $('ps').close(); $('psq').onclick = () => { $('ps').close(); toMenu(); }; $('psk').onclick = () => { $('ps').close(); Ring.keys(); };
$('psm').onclick = () => { $('mute').onclick(); psShow(); }; $('pss').onclick = () => { $('snd').onclick(); psShow(); }; $('psn').onclick = () => { opts.nums = { ...opts.nums, [id]: !nums() }; store('opts', opts); psShow(); }; $('psd').onclick = () => { cur.tools[6][1](); psShow(); };
$('psv').oninput = e => { opts.vol = +e.target.value; Sfx.loud(opts.vol); }; $('psl').oninput = e => { opts.look = +e.target.value; }; for (const i of ['psv', 'psl']) $(i).onchange = () => { store('opts', opts); if (i === 'psv') Sfx.tune([330]); };
$('ps').addEventListener('close', () => { held.clear(); last = performance.now(); });
addEventListener('keydown', e => { if (e.key !== 'Escape' || !cur || e.repeat || document.querySelector('dialog[open]') || (Ring.on && $('game').classList.contains('open'))) return; e.preventDefault(); pause(); }, true);
// In first person the browser keeps the first Esc for itself, to give the mouse back. That counts as Esc too.
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && cur?.wantLock?.() && document.hasFocus() && !(Ring.on && $('game').classList.contains('open'))) setTimeout(() => { if (!document.pointerLockElement && cur?.wantLock?.()) pause(); }, 60); });

const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.onpointerdown = e => { if (!cur || e.button) return; Sfx.wake(); try { cv.setPointerCapture(e.pointerId); } catch {} [cur.ptr.x, cur.ptr.y] = at(e); cur.ptr.down = true; if (cur.wantLock?.() && e.pointerType === 'mouse' && document.pointerLockElement !== cv) { try { cv.requestPointerLock?.()?.catch?.(() => {}); } catch {} } if (log) log.presses++; cur.down?.(cur.ptr.x, cur.ptr.y); };
let rx = 0, ry = 0; cv.addEventListener('pointerdown', e => { if (e.button) { rx = e.clientX; ry = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); } });
cv.oncontextmenu = e => e.preventDefault(); // right-drag moves the camera
cv.onpointermove = e => { if (!cur) return; if (document.pointerLockElement === cv) { cur.look?.(e.movementX * opts.look, e.movementY * opts.look); return; } [cur.ptr.x, cur.ptr.y] = at(e); if (e.buttons & 6 && !(e.buttons & 1)) { cur.drag?.((e.clientX - rx) * opts.look, (e.clientY - ry) * opts.look); rx = e.clientX; ry = e.clientY; } };
cv.onpointerup = cv.onpointercancel = () => { if (cur) cur.ptr.down = false; };
cv.onlostpointercapture = () => { if (cur && !cur.wantLock?.()) cur.ptr.down = false; }; // taking the mouse for first person also drops the capture
for (const e of ['blur', 'pointerup', 'pointercancel']) addEventListener(e, () => { if (cur) cur.ptr.down = false; }, true); // let go over a menu counts too, or you walk on by yourself
cv.addEventListener('wheel', e => { if (cur?.wheel) { e.preventDefault(); cur.wheel(...at(e), e.deltaY || e.deltaX); } }, { passive: false });

function size() { const r = $('stage').getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
const ro = new ResizeObserver(() => { if (cur) size(); }); ro.observe($('stage'));
// One error must never stop the game. The next frame is asked for before this one is played, what went wrong is kept (the last five, in this browser only, and in Copy report), and the player is told once.
const faults = window.Faults = { list: (() => { try { return JSON.parse(localStorage.getItem('brainslop.faults')) || []; } catch { return []; } })(), told: 0, note(e, what) {
  const at = (e?.stack || '').split('\n').filter(l => /\.js/.test(l)).slice(0, 4).map(l => l.replace(/^\s*at /, '').replace(/https?:\S*?\/(\w+\.js)[^:)]*/g, '$1').trim()).join(' < ').slice(0, 300), text = String(e?.message || e).slice(0, 200), l = this.list, old = l.find(q => q.text === text && q.v === BUILD); const now = Date.now(), fresh = !old || now - old.last > 6e4;
  if (old) { old.n++; old.last = now; } else { l.push({ v: BUILD, game: id || '', what, text, at, n: 1, last: now }); if (l.length > 5) l.shift(); console.error(e); } if (fresh) try { localStorage.setItem('brainslop.faults', JSON.stringify(l)); } catch {}
  if (now - this.told > 6e4) { this.told = now; api.toast(`Something went wrong, and the game kept going. Tell Claude: ${text} (${at.split(' < ')[0].slice(0, 60) || what}, ${BUILD})`, 20000); } },
  lines() { return this.list.map(q => `- v${q.v} ${q.game} ${q.what}, ${q.n} time${q.n > 1 ? 's' : ''}, last ${new Date(q.last).toISOString().slice(0, 16)} UTC: ${q.text} at ${q.at}`); } };
addEventListener('error', e => { if (e.error && /\/js\/\w+\.js/.test(e.filename || '')) faults.note(e.error, 'click or key'); });
document.addEventListener('webglcontextlost', e => { if (e.target.isConnected) faults.note({ message: 'The graphics card stopped drawing for a moment' }, 'graphics'); }, true);
function frame(t) { requestAnimationFrame(frame); try { play(t); } catch (e) { faults.note(e, 'frame'); } }
function play(t) {
  const gap = t - last, dt = Math.min(.05, gap / 1000 || 0), t0 = performance.now(); let t1 = t0; last = t;
  if (cur) { if (!$('fb').open && !$('wnw').open && !$('win').open && !$('jr').open && !$('rs').open && !$('qs').open && !$('tw').open && !$('ps').open && !Playtest.busy && !window.SLOP_PAUSE) { try { cur.step(dt); } catch (e) { faults.note(e, 'step'); } } t1 = performance.now(); if (cur) { if (document.pointerLockElement === cv && (!cur.wantLock?.() || document.querySelector('dialog[open]'))) document.exitPointerLock(); cur.draw(cx, W, H); Stats.frame(gap, t1 - t0, performance.now() - t1); Playtest.frame(gap); if ((ui += dt) > .15) { ui = 0; shop(); Music.heat = cur.heat(); Music.dark = !!cur.dark?.(); } if ((sv += dt) > 8) { sv = 0; save(); } if ((logT += dt) > 15) { logT = 0; flush(); } } }
  else cards.forEach(c => { const k = c.firstChild, w = c.clientWidth, h = c.clientHeight; if (!w || k.tagName !== 'CANVAS') return; if (k.width !== w || k.height !== h) { k.width = w; k.height = h; } const x = k.getContext('2d'); x.imageSmoothingEnabled = false; GAMES[c.dataset.k].poster(x, w, h, calm ? 1 : t / 1000); });
}
requestAnimationFrame(frame);
const held = new Set();
addEventListener('keydown', e => { if (!cur || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const k = e.key.toLowerCase(); cur.held = held; held.add(k); if (cur.drag && k.startsWith('arrow')) e.preventDefault(); if (!e.repeat) cur.key?.(k); });
// A button you clicked lets go of the keyboard, so Space afterward is a hop and not that button again. Reached with Tab, it works as usual.
addEventListener('click', e => { const b = e.detail && e.target.closest?.('button'); if (b && !b.closest('dialog')) b.blur(); });
addEventListener('keyup', e => held.delete(e.key.toLowerCase())); addEventListener('blur', () => held.clear());
addEventListener('pagehide', save); addEventListener('pointerdown', () => Sfx.wake()); document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); flush('tab hidden'); } });
let asking = Saves.ask; const route = () => { if (asking) return; const k = location.hash.slice(1); if (GAMES[k] ? k === id && cur : !cur) return; GAMES[k] ? open(k) : close(); };
addEventListener('hashchange', route);
// With two sets of saves in this browser, a new tab asks before it opens either.
if (Saves.ask) { let set = false; const n = Saves.laid(), pick = two => { set = true; asking = false; Saves.go(two); if (two) return location.reload(); listed(); $('ws').close(); route(); }; [['w1', 'First save', false], ['w2', 'Second save', true]].forEach(([i, t, two], k) => { $(i).textContent = `${t}, ${n[k].toLocaleString()} sq ft`; $(i).onclick = () => pick(two); }); $('ws').addEventListener('close', () => { if (!set) $('ws').showModal(); }); /* Esc is no answer */ $('c-still').hidden = true; $('ws').showModal(); } else route();

// Feedback: saved to the page's own database so the next build can use it.
$('faces').innerHTML = ['Tickled', 'Fine', 'Boring'].map((f, i) => `<button type="button" id="f${i}" aria-pressed="false">${f}</button>`).join('');
$('chips').innerHTML = ['Too slow', 'Too fast', 'Confusing', 'More things to find', 'Cuter please', 'Would play for hours'].map((f, i) => `<button type="button" id="h${i}" aria-pressed="false">${f}</button>`).join('');
const press = () => { for (const b of $('faces').children) b.setAttribute('aria-pressed', b.textContent === face); for (const b of $('chips').children) b.setAttribute('aria-pressed', chips.has(b.textContent)); };
$('faces').onclick = e => { if (e.target.id) { face = e.target.textContent === face || e.target === $('faces') ? '' : e.target.textContent; press(); } };
$('chips').onclick = e => { if (e.target.closest('button')) { const t = e.target.textContent; chips.has(t) ? chips.delete(t) : chips.add(t); press(); } };
function rate(k) { asked[k] = 1; fbFor = k; face = ''; chips.clear(); press(); $('note').value = ''; $('fbs').textContent = ''; $('fbc').hidden = true; $('fbgo').disabled = false; $('fbt').textContent = GAMES[k].title; $('fb').showModal(); }
$('rate').onclick = () => { save(); if (cur) cur.ptr.down = false; rate(id); };
$('fbx').onclick = () => $('fb').close(); $('wk').onclick = () => $('win').close(); $('wr').onclick = () => { $('win').close(); rate(id); };
const pack = () => ({ game: fbFor, build: BUILD, face, tags: [...chips], note: $('note').value.trim().slice(0, 4000), at: new Date().toISOString(), stats: cur && id === fbFor ? cur.stats() : statsOf(load(fbFor)) });
const statsOf = v => v?.s ? { minutes: +(v.s.t / 60).toFixed(1), won: v.s.won, lv: v.s.lv } : {};
$('fbf').onsubmit = async e => {
  e.preventDefault(); const p = pack(); if (!p.face && !p.note && !p.tags.length) { $('fbs').textContent = 'Pick a face or write something first.'; return; }
  if (!hosted) { store('notes', [...(load('notes') || []), p].slice(-50)); try { await navigator.clipboard.writeText(JSON.stringify(p)); $('fbs').textContent = 'Copied. Now paste it in our chat.'; } catch { $('fbs').textContent = 'Kept in this browser. Copying is blocked, so tell me in the chat that you left a note.'; } return; }
  $('fbgo').disabled = true; $('fbs').textContent = 'Saving...';
  try { if (!db) throw 0; await Promise.race([db.doc('feedback/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)).set(p), new Promise((_, n) => setTimeout(n, 10000))]); $('fbs').textContent = 'Saved. Thank you!'; setTimeout(() => $('fb').close(), 900); }
  catch { $('fbs').textContent = 'That did not save. Copy it and paste it in the chat.'; $('fbc').hidden = false; $('fbgo').disabled = false; }
};
$('fbc').onclick = () => navigator.clipboard.writeText(JSON.stringify(pack())).then(() => { $('fbs').textContent = 'Copied.'; }, () => { $('fbs').textContent = 'Copying is blocked here. Type it in the chat instead.'; });
window.SLOP = { get cur() { return cur; }, open, shop };
}
