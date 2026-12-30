// How many pixels the picture gets. It starts at full size, gives some up only when frames stay slow while nothing is loading, and takes them back once frames are steady.
// `at(now, busy)` is called once a frame and returns the size to draw at, from .5 to 1. Sizes change one small step at a time, seconds apart, so nobody sees a jump.
window.Sharp = () => {
  const STEPS = [1, .92, .84, .76, .68, .6, .5]; let i = 0, last = 0, quiet = 0, from = 0, n = 0, slow = 0, bad = 0, good = 0, may = 0, raised = -1e9, back = 8000, load = 0, seen = -1e9;
  const clear = t => { from = t; n = slow = 0; }, go = (k, t) => { i = k; bad = good = 0; quiet = t + 700; clear(t); return STEPS[i]; };
  return { at(t, busy) { const d = t - last; last = t;
      if (busy) { if (t - seen > 3500) load = t; seen = t; if (t - load < 12000) quiet = Math.max(quiet, t + 3000); } // streets, houses or a new town still arriving. Helpers spread around a city keep map pieces coming for minutes, so after a while that is no excuse
      if (d > 1000 || d <= 0) quiet = Math.max(quiet, t + 1500); // the tab was away or something big just happened, which says nothing about the picture's size
      if (t < quiet) { clear(t); return STEPS[i]; }
      n++; if (d > 23) slow++; if (t - from < 2000) return STEPS[i];
      const share = slow / n; clear(t); if (share > .5) { bad++; good = 0; } else if (share < .06) { good++; bad = 0; } else bad = good = 0; // two seconds at a time: mostly slow, clean, or neither
      if (bad >= 3 && i < STEPS.length - 1) { back = t - raised < 2e4 ? Math.min(back * 3, 6e5) : 8000; may = t + back; return go(i + 1, t); } // a size that was only just tried and didn't hold is left alone for longer each time
      if (i && good >= 3 && t >= may) { raised = t; return go(i - 1, t); }
      return STEPS[i]; } };
};
