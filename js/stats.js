// How the game is running on this machine: frame rate, stutters, map downloads, how long a click takes to show, and a short list of the bad moments.
// It only watches Turf the Planet. Nothing here is ever sent anywhere: it stays in this browser until the player presses Copy report.
{
const $ = i => document.getElementById(i), N = 1800, gaps = new Float32Array(N), steps = new Float32Array(N), draws = new Float32Array(N), ends = new Float64Array(N);
const load = () => { try { return JSON.parse(localStorage.getItem('slop.stats')) || {}; } catch { return {}; } }, keep = () => { try { localStorage.setItem('slop.stats', JSON.stringify({ on, moments })); } catch {} };
const got = load(); let on = !!got.on, moments = Array.isArray(got.moments) ? got.moments.slice(-30) : [];
let n = 0, cur = null, skip = 0, yaw = null, turn = 0, was = [0, 0], pace = 0, size = '', shown = 0, saved = 0, el = null, build = '', started = Date.now(), sum = null;
const fresh = () => ({ t: 0, frames: 0, hist: new Uint32Array(1001), stutters: 0, worst: 0, step: 0, draw: 0, resizes: 0, tears: 0 }), maps = { n: 0, ms: 0, worst: 0, last: -1e9, late: [] }, taps = { n: 0, ms: 0, worst: 0 };
sum = fresh();
const watch = (type, fn, more) => { try { if (PerformanceObserver.supportedEntryTypes.includes(type)) new PerformanceObserver(l => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...more }); } catch {} };
watch('resource', e => { if (!/amazonaws\.com/.test(e.name)) return; maps.n++; maps.ms += e.duration; maps.worst = Math.max(maps.worst, e.duration); maps.last = e.responseEnd; });
watch('event', e => { if (!cur || !/^(pointerdown|keydown|click)$/.test(e.name)) return; taps.n++; taps.ms += e.duration; taps.worst = Math.max(taps.worst, e.duration); }, { durationThreshold: 16 });
// The browser can say which piece of code held up a slow frame. It arrives a little later, so it is matched to its moment by time.
watch('long-animation-frame', e => { const s = [...(e.scripts || [])].sort((a, b) => b.duration - a.duration)[0]; if (!s || !cur) return; const m = moments.findLast(m => m.p && Math.abs(m.p - e.startTime - e.duration) < 400); if (m && !m.by) m.by = `${s.sourceFunctionName || s.invoker || 'script'} ${(s.sourceURL || '').split('/').pop().split('?')[0]} ${Math.round(s.duration)} ms`; });
document.addEventListener('visibilitychange', () => { skip = 3; }); addEventListener('focus', () => { skip = Math.max(skip, 2); });

const round = (v, k = 0) => +v.toFixed(k), at = p => { let c = 0; const all = sum.frames; for (let i = 0; i <= 1000; i++) if ((c += sum.hist[i]) >= all * p) return i; return 0; };
const recent = (a, s) => { const o = []; let t = 0; for (let i = n - 1; i >= 0 && i > n - N && t < s * 1000; i--) { t += gaps[i % N]; o.push(a[i % N]); } return o; }, mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const usual = () => { const a = recent(gaps, 2).sort((x, y) => x - y); return a[a.length >> 1] || 16.7; };
function doing() { const g = cur.s, o = []; if ($('game').classList.contains('open')) o.push('in the upgrades list'); if (Math.abs(turn) > 25) o.push(`turning ${Math.round(Math.abs(turn))} degrees a second`); if (pace > 1) o.push(pace > 9 ? 'jogging' : 'walking'); if (cur.ptr.down) o.push('holding the mouse'); if (performance.now() - maps.last < 1200) o.push('map loading'); const d = cur.peek?.().cam?.dist || 0; if (d > 3e3) o.push('zoomed out'); if (!g.town) o.push('picking a town'); return o.join(', ') || 'standing still'; }
// Where, to the nearest 50 feet from the town's starting point. That is close enough to find the spot again.
function where() { const T = cur.peek?.().T, s = cur.s, f = v => Math.round(v / 50) * 50; return s.town ? `${T?.name || 'Somewhere'}, ${Math.abs(f(s.x))} ft ${s.x < 0 ? 'west' : 'east'}, ${Math.abs(f(s.z))} ft ${s.z < 0 ? 'north' : 'south'}` : 'space'; }
function moment(kind, ms, extra) {
  const p = performance.now(), l = moments[moments.length - 1]; if (kind === 'slow' && l?.kind === 'slow' && l.p && p - l.p < 1500) { l.n++; l.p = p; if (ms > l.ms) Object.assign(l, { ms: Math.round(ms), ...extra }); return; }
  moments.push({ kind, at: new Date().toISOString().slice(0, 19), ms: Math.round(ms), n: 1, p, doing: doing(), where: where(), build, ...extra }); if (moments.length > 30) { const i = moments.findIndex(m => m.kind === 'slow'); moments.splice(i < 0 ? 0 : i, 1); }
}
function frame(gap, step, draw) {
  if (!cur || document.hidden) return; const c = cur.peek?.().cam, s = cur.s, dt = Math.max(gap, 1) / 1000; if (c) { let d = yaw === null ? 0 : c.yaw - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); turn += (d / dt * 57.3 - turn) * .3; yaw = c.yaw; } const v = Math.hypot(s.x - was[0], s.z - was[1]) / dt; pace += ((v < 200 ? v : 0) - pace) * .2; was = [s.x, s.z];
  if (skip > 0) { skip--; return; } const mid = usual(), i = n++ % N; gaps[i] = gap; steps[i] = step; draws[i] = draw; ends[i] = performance.now();
  sum.t += gap; sum.frames++; sum.hist[Math.min(1000, Math.round(gap))]++; sum.step += step; sum.draw += draw; sum.worst = Math.max(sum.worst, gap);
  if (gap > 45 && gap > mid * 2.2 && n > 30) { sum.stutters++; moment('slow', gap, { step: Math.round(step), draw: Math.round(draw) }); }
  // Changing the picture's size blanks it for a moment, so it is worth knowing when the game does that by itself.
  const g = $('gl'); if (g) { const k = `${g.width}x${g.height}`, w = `${innerWidth}x${innerHeight}`; if (size && size[0] !== k && size[1] === w) { sum.resizes++; moment('picture size changed', 0, { size: `${size[0]} to ${k}` }); } size = [k, w]; if (!g.dataset.seen) { g.dataset.seen = 1; g.addEventListener('webglcontextlost', () => cur && moment('graphics card reset', 0)); } }
  if (el && on && ends[i] - shown > 500) { shown = ends[i]; paint(); } if (ends[i] - saved > 10000) { saved = ends[i]; keep(); }
}
const grade = ms => ms > 100 ? '#ff9b7a' : ms > 45 ? '#ffe3a3' : '#a9dd63';
function paint() {
  const a = recent(gaps, 10); if (!a.length) return; const fps = 1000 / mean(recent(gaps, 2)), put = (k, v) => { const e = el.querySelector(`[data-k=${k}]`); if (e.textContent !== v) e.textContent = v; };
  put('fps', `${Math.round(fps)} frames a second`); put('worst', `${Math.round(Math.max(...a))} ms`); put('stut', String(a.filter(g => g > 45).length)); put('work', `${round(mean(recent(steps, 2)), 1)} + ${round(mean(recent(draws, 2)), 1)} ms`); put('map', maps.n ? `${Math.round(maps.ms / maps.n)} ms, slowest ${Math.round(maps.worst)}` : 'none yet'); put('tap', taps.n ? `${Math.round(taps.ms / taps.n)} ms` : 'under 16 ms');
  const c = el.querySelector('canvas'), w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w) return; if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(255,244,220,.25)'; x.fillRect(0, h - 16.7 / 120 * h, w, 1);
  const cols = Math.floor(w / 3), big = new Float32Array(cols); let t = 0; for (const g of a) { const k = cols - 1 - Math.floor(t / 10000 * cols); if (k >= 0) big[k] = Math.max(big[k], g); t += g; } for (let k = 0; k < cols; k++) if (big[k]) { const v = Math.min(1, big[k] / 120) * h; x.fillStyle = grade(big[k]); x.fillRect(k * 3, h - v, 2, v); }
}
function card() { const c = $('gl')?.getContext('webgl2') || $('gl')?.getContext('webgl'); if (!c) return 'unknown'; const e = c.getExtension('WEBGL_debug_renderer_info'); return `${c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER)}`; }
function browser() { const b = navigator.userAgentData?.brands?.filter(q => !/not.*brand/i.test(q.brand)).map(q => `${q.brand} ${q.version}`).join(', '); return `${b || navigator.userAgent}, ${navigator.userAgentData?.platform || navigator.platform || ''}`; }
function report() {
  const f = sum.frames || 1, g = $('gl'), L = [`Turf the Planet stats, version ${build}, ${new Date().toISOString().slice(0, 16)} UTC`, `Watched ${round(sum.t / 60000, 1)} minutes. Average ${round(1000 / (sum.t / f || 16.7))} fps, half of frames under ${at(.5)} ms, slowest 1% over ${at(.99)} ms, worst ${Math.round(sum.worst)} ms.`,
    `Stutters ${sum.stutters}, picture size changes ${sum.resizes}, tears marked ${sum.tears}. Per frame: game ${round(sum.step / f, 1)} ms, drawing ${round(sum.draw / f, 1)} ms, and the rest of each frame is the graphics card, the browser or waiting for the screen.`,
    `Map downloads ${maps.n}, average ${maps.n ? Math.round(maps.ms / maps.n) : 0} ms, slowest ${Math.round(maps.worst)} ms. Click to picture: ${taps.n ? `average ${Math.round(taps.ms / taps.n)} ms, slowest ${Math.round(taps.worst)} ms over ${taps.n}` : 'nothing over 16 ms'}.`,
    `Graphics: ${card()}. Browser: ${browser()}.`, `Window ${innerWidth}x${innerHeight} at ${round(devicePixelRatio || 1, 2)}, drawn at ${g ? g.width + 'x' + g.height : 'nothing'}.${performance.memory ? ` Memory ${Math.round(performance.memory.usedJSHeapSize / 1048576)} MB.` : ''}${cur ? ` Now: ${where()}, ${doing()}.` : ''}`, ...(window.Faults?.list.length ? ['Errors the game kept going after:', ...Faults.lines()] : []), `Last ${moments.length} moments, newest first:`];
  for (const m of [...moments].reverse()) L.push(`- ${m.at} v${m.build} ${m.kind}${m.kind === 'slow' ? ` ${m.ms} ms${m.n > 1 ? `, ${m.n} in a row` : ''} (game ${m.step}, drawing ${m.draw})` : ''}${m.size ? ` ${m.size}` : ''}${m.frames ? `, frames before it ${m.frames}` : ''}. ${m.where}. ${m.doing}.${m.by ? ` Held up by ${m.by}.` : ''}`); return L.join('\n');
}
function tear() { if (!cur) return; sum.tears++; moment('tear seen', 0, { frames: recent(gaps, 1.5).slice(0, 60).reverse().map(Math.round).join(' ') }); keep(); say('Marked. Copy the report when you are done.'); }
const say = t => { el.querySelector('[data-k=said]').textContent = t; clearTimeout(say.t); say.t = setTimeout(() => { el.querySelector('[data-k=said]').textContent = ''; }, 5000); };
async function copy() { const t = report(), box = el.querySelector('textarea'); keep(); try { await navigator.clipboard.writeText(t); box.hidden = true; say('Copied. Paste it in our chat.'); } catch { box.hidden = false; box.value = t; box.focus(); box.select(); say('Press Ctrl and C, then paste it in our chat.'); } }
window.Stats = {
  get on() { return on; }, frame, report, tear,
  start(g, v) {
    cur = g; build = v; yaw = null; skip = 3; size = ''; if (!el) { el = document.createElement('div'); el.id = 'rstat'; el.innerHTML = '<b data-k="fps"></b><canvas aria-hidden="true"></canvas><dl><dt>Slowest frame</dt><dd data-k="worst"></dd><dt>Stutters, last 10 s</dt><dd data-k="stut"></dd><dt>Game + drawing</dt><dd data-k="work"></dd><dt>Map download</dt><dd data-k="map"></dd><dt>Click to picture</dt><dd data-k="tap"></dd></dl><p><button data-do="tear" title="Or press T">Saw it tear</button><button data-do="copy">Copy report</button><button data-do="off" title="Or press P">Hide</button></p><p data-k="said" role="status"></p><textarea hidden readonly rows="4" aria-label="Report"></textarea>'; $('stage').append(el);
      el.onclick = e => { const k = e.target.dataset.do; if (k) e.target.blur(); if (k === 'tear') tear(); else if (k === 'copy') copy(); else if (k === 'off') Stats.toggle(false); }; } el.hidden = !on; shown = 0;
  },
  stop() { if (!cur) return; keep(); cur = null; el.hidden = true; },
  toggle(v = !on) { on = v; if (el) el.hidden = !on; shown = 0; keep(); if (on && cur) paint(); },
};
addEventListener('pagehide', () => { if (cur) keep(); });
addEventListener('keydown', e => { if (!cur || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /TEXTAREA|INPUT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (k === 'p') Stats.toggle(); else if (k === 't' && on) tear(); });
}
