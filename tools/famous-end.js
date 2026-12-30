// How far from one spot to another, in feet: [east, south].
const feetTo = (la, lo, q) => [(q.lo - lo) * Math.cos(la * Math.PI / 180) * 365221, (la - q.la) * 364567];
// Every famous sight within `r` feet, nearest first.
const famousBy = (la, lo, r = 42000) => FAMOUS.map(q => ({ q, d: Math.hypot(...feetTo(la, lo, q)) })).filter(e => e.d < r).sort((a, b) => a.d - b.d).map(e => e.q);
// Where a first visit to a town should begin when its famous part is far from its middle, as Las Vegas is: the sight to start by, or null to start in the middle. Big towns may reach further, so a suburb never borrows its neighbor's sights.
const famousStart = t => { const l = famousBy(t.la, t.lo).filter(q => q.w > 1), d = q => Math.hypot(...feetTo(t.la, t.lo, q)); if (!l.length || d(l[0]) < 4000) return null; const reach = Math.min(5.5, .0062 * Math.sqrt(t.pop || 0)) * 5280; return l.find(q => q.w > 2 && d(q) < reach) || null; };
