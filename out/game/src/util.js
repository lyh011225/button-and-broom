// Button & Broom — small pure helpers shared by the physics and the input.
export function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
