// One night in Denver: a try-out, picked from Still Nobody Home's own list. The rest of that game stays endless and knows nothing of this one.
// It is the same game with one more thing in its save, `s.night`, which js/still.js looks for. Light twelve things around town and morning comes, slowly, once and for good.
// Its save is its own, slop.night. slop.still is read once, for what you carry, and never written. Turf the Planet's isn't touched at all. Please keep it out of release notes.
{
const N = 12, AT = [39.74, -104.98], H = 36e5, ease = v => v * v * (3 - 2 * v), WAYS = ['east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast'];
// When the night starts, when the sky first pales, and full morning. The start is the blue moonlit hour the other game keeps, or earlier the same night if dawn is too close to it.
function hours(la, lo) { const sun = t => Heavens.altOf(Heavens.above(t).sun.v, la, lo), up = (t, a) => { for (let i = 0; i < 400 && sun(t) < a; i++) t += 3e5; return t; }, mid = Still.night(la, lo), pale = up(mid, -11); return [Math.min(mid, pale - 3 * H), pale, up(pale, 9)]; }
// What js/still.js asks, all in one place. `n` is how many lights are on.
window.Night = { N, hours,
  // The sky follows the lights, never the clock: a little later with each one, at the pace of a slow cloud, and it only ever goes forward. The last one brings the sun up over about three minutes.
  step(s, n, dt) { const q = s.night; if (q.done) return false; q.p = Math.min(q.p + dt * .0016, Math.min(1, n / N)); if (n < N) return false; if (q.p < 1) q.p = Math.min(1, q.p + dt * .01); else q.up = Math.min(1, q.up + dt / 170); if (q.up < 1) return false; q.done = Math.max(1, Math.round((s.t - q.from) / 60)); return true; },
  sky(s) { const [a, b, c] = s.night.at; return a + (b - a) * s.night.p + (c - b) * ease(s.night.up); },
  way(x, z) { const d = Math.hypot(x, z); return `${d < 1000 ? Math.max(10, Math.round(d / 10) * 10) : (Math.round(d / 100) * 100).toLocaleString('en-US')} ft ${WAYS[Math.round(Math.atan2(z, x) / .7854 + 8) % 8]}`; } };
Music.SONGS.night = Music.SONGS.still;
const mine = () => { try { return JSON.parse(localStorage.getItem('slop.still'))?.s || {}; } catch { return {}; } }, CARRY = ['hands', 'stack', 'grow', 'arms', 'boots', 'roll'];
GAMES.night = { title: 'One night in Denver', accent: '#8a9a78', ring: true, under: 'still', poster() {},
  make(sv, api) {
    const fresh = !sv?.s?.town, was = fresh ? mine() : null, lv = {}; if (fresh) for (const k of CARRY) if (was.lv?.[k]) lv[k] = was.lv[k];
    const say = (t, hold) => { t = Still.plain(t); if (t) api.toast(t, hold); }, g = GAMES.walk.make(fresh ? { s: { from: 2, first: was.first, lv, night: { p: 0, up: 0, from: 0, at: hours(...AT), lit: {} } } } : sv, { ...api, toast: say }, true), H = g.haunt = Still.now(), s = g.s, { dispose, more } = g; document.body.classList.add('still'); g.say = say;
    if (fresh) { g.start(...AT); const n = Math.min(3, Math.max(1, (was.homes || []).filter(h => h[4]?.t === 'tag').length)), tag = g.shop.find(q => q.id === 'tag'); for (let i = 0; i < n; i++) tag.on(); setTimeout(() => api.toast(`Light ${N} things around Denver and morning comes. Lay grass all the way around one to light it.`, 12000), 1500); }
    H.morning = () => api.win('Morning in Denver', `All ${N} lights are on and the sun is up. It took you ${s.night.done} minute${s.night.done === 1 ? '' : 's'}, and you laid ${Math.round(g.book?.you() || 0).toLocaleString('en-US')} sq ft of grass with your own hands. Stay as long as you like. When you want your own towns, they are where you left them, under Back to Nobody Home.`);
    // There is only Denver tonight.
    const only = () => api.toast('Tonight there is only Denver.'); g.trips = only; for (const k of [0, 2, 3, 6]) g.tools[k][2] = () => false; g.home = 'Back to Nobody Home'; const { hint } = g; g.hint = () => g.peek().inside ? hint() : H.hint();
    g.night = () => { const n = H.lights(), q = H.next(); return [s.night.done ? 'Morning' : n >= N ? `All ${N} lights are on` : `${n} of ${N} lights on`, s.night.done ? '' : n >= N ? 'The sky is getting lighter' : q ? `Next one: ${Night.way(q[0], q[1])}` : 'None close by. Walk on a few blocks']; };
    g.more = () => more().map(t => t.replace(/, [\d,]+ with flowers.*/, '')).filter(t => !/to go$/.test(t)); g.dispose = () => { dispose(); H.stop(); }; return g; } };
}
