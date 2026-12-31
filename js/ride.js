// Your own ride-on roller in Turf the Planet. Climb on, drive it like a car, and it rolls out one wide stripe behind you.
// It steers like the real thing: slow to turn, quicker on a wide bend than on the spot. Nothing here needs a key held down: F keeps it rolling.
{
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), NOSE = 5.4, turn = d => Math.atan2(Math.sin(d), Math.cos(d));
window.Ride = w => {
  const { s, cam } = w; let v = 0, bend = 0, looked = 9, on = false, far = 0, round = 0;
  const R = {
    get on() { return on; }, get v() { return v; }, get bend() { return bend; },
    // How wide it rolls, and its best speed. Better boots don't fit a machine, but they do keep it close to how fast you run.
    wide: () => 10 + 2 * w.lvl('roll'), top: () => 26 + 2 * w.lvl('boots'),
    has: () => w.lvl('ride') > 0,
    // R, or the menu. It waits where you left it. If that is a long way off, it is brought to you.
    toggle() {
      if (!R.has()) return ''; if (on) { on = false; v = bend = 0; s.rr = [s.x, s.z, w.face()]; const a = w.face(); for (const e of [Math.PI / 2, -Math.PI / 2, Math.PI]) { const x = s.x + Math.sin(a + e) * 4.5, z = s.z + Math.cos(a + e) * 4.5; if (w.ok(x, z)) { s.x = x; s.z = z; break; } } return 'off'; }
      if (s.rr) { const d = Math.hypot(s.rr[0] - s.x, s.rr[1] - s.z); if (d < 400 && d > 30) { far = d; return 'far'; } if (d <= 30) { [s.x, s.z] = s.rr; w.turn(s.rr[2]); } }
      s.rr = null; on = true; v = bend = 0; looked = 9; return 'on';
    },
    get far() { return Math.round(far / 10) * 10; },
    // Somewhere new, it comes along on the trailer.
    moved() { on = false; v = bend = 0; s.rr = null; },
    looked() { looked = 0; },
    // One step of driving. Gas and wheel come from the keys, or it heads for the spot you hold the mouse on. `go` keeps the gas down.
    step(dt, gas, wheel, to, go) {
      const top = R.top(); let a = w.face(); looked += dt;
      if (to && !gas) { const x = to[0] - s.x, z = to[1] - s.z, d = Math.hypot(x, z); if (d > 9) { gas = 1; if (!wheel) wheel = clamp(-turn(Math.atan2(x, z) - a) * 2.2, -1, 1); } } else if (go && gas >= 0) gas = 1;
      const want = gas > 0 ? top : gas < 0 ? v > .5 ? 0 : -7 : 0, rate = gas < 0 && v > 0 ? 34 : gas ? 13 : 11; v += clamp(want - v, -rate * dt, rate * dt);
      bend += clamp(wheel - bend, -3.2 * dt, 3.2 * dt); a = turn(a - bend * v / (15 + Math.abs(v) * .42) * dt); w.turn(a);
      // A foot at a time, so it can't cut through a wall and the stripe has no gaps on a slow computer.
      const n = Math.max(1, Math.ceil(Math.abs(v) * dt)), l = v * dt / n; let went = 0, any = false;
      for (let q = 0; q < n && l; q++) {
        // A wall at one corner of the nose turns you along it. A wall at both stops you, and you back out.
        if (l > 0) { const c = Math.cos(a), k = Math.sin(a), at = e => w.ok(s.x + k * NOSE + c * e, s.z + c * NOSE - k * e), left = at(1.6), right = at(-1.6); if (!left && !right) { v = 0; if (gas > 0) { const open = e => { const h = a + e, x = Math.sin(h), z = Math.cos(h); let n = 0; for (let f = 1; f <= 14; f++) { if (!w.ok(s.x + x * f, s.z + z * f)) break; n++; } return n; }, side = wheel ? Math.sign(wheel) : round ||= open(-.9) >= open(.9) ? 1 : -1; a = turn(a - side * 1.1 * dt); } break; } else if (left && right) round = 0; if (!left || !right) a = turn(a + (left ? .06 : -.06) * l); }
        const x = s.x + Math.sin(a) * l, z = s.z + Math.cos(a) * l, x0 = s.x, z0 = s.z; if (w.ok(x, s.z)) s.x = x; if (w.ok(s.x, z)) s.z = z; w.nudge(Math.abs(l), Math.sin(a) * Math.sign(l), Math.cos(a) * Math.sign(l)); went += Math.hypot(s.x - x0, s.z - z0); if (l > 0) any = R.roll(a) || any; }
      if (went < Math.abs(v * dt) * .6) v *= .86; // up against something
      if (any) w.wake(s.x, s.z, 6 + R.wide() / 2);
      w.turn(a);
      // The camera swings around behind you, without hurry, slower the farther out it is, and leaves you be for a while after you look around.
      if (v > 3 && looked > 1.6 && cam.dist < 400) cam.yaw = turn(cam.yaw + clamp(turn(a + Math.PI - cam.yaw) * 1.7, -1.1, 1.1) * Math.min(1, 70 / cam.dist) * dt * clamp((looked - 1.6) / 1.5, 0, 1));
      return went > dt * .5;
    },
    // The grass comes out where the roll meets the ground, a little ahead of the wheels.
    roll(a) { const b = R.wide(), x = Math.sin(a), z = Math.cos(a); let any = false; for (let e = NOSE; e < NOSE + 1.9; e += .6) for (let q = -(b - 1) / 2; q <= (b - 1) / 2 + .01; q += .5) any = w.lay(Math.floor(s.x + x * e + z * q), Math.floor(s.z + z * e - x * q)) || any; return any; },
  };
  return R;
};
}
