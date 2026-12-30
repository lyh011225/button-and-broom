// Button & Broom — the game's mutable state, kept in one object so every
// module reads and writes the same match. `G` is the single source of truth;
// nothing else in the game holds a copy of these values.
import { SHEET, STONES_PER_TEAM } from './config.js';

export const G = {
  state: 'aim', // aim | sliding | endScoring | over
  stones: [], // {x, y, vx, vy, team, active, trail: [], thrown, hogged, num}
  endNum: 1,
  scores: { Y: 0, R: 0 },
  throwIndex: 0, // 0..7 within an end
  hammer: 'Y', // team with the last stone this end
  mode: 'ai', // 'ai' | '2p'
  aimAngle: -Math.PI / 2,
  aimPower: 0.45,
  handle: 1, // 1 = in-turn (curls right), -1 = out-turn
  dragging: false,
  sweeping: false,
  message: '',
  aiTimer: null,
  pebble: [], // ice texture dots, generated once per page load
  canvas: null,
  ctx: null,
};

// Pebble texture dots (deterministic-ish, generated once).
export function initPebble() {
  G.pebble = [];
  for (let i = 0; i < 900; i++) {
    G.pebble.push({
      x: SHEET.x + Math.random() * SHEET.w,
      y: SHEET.y + Math.random() * SHEET.h,
      r: Math.random() * 1.3 + 0.4,
      a: Math.random() * 0.25 + 0.05,
    });
  }
}

// Who throws next: the hammer team throws stones 1, 3, 5, 7 (indices 1, 3, 5, 7).
export function currentThrower() {
  const other = G.hammer === 'Y' ? 'R' : 'Y';
  return G.throwIndex % 2 === 0 ? other : G.hammer;
}

export function stonesLeft(team) {
  const thrown = G.stones.filter((s) => s.team === team).length;
  return STONES_PER_TEAM - thrown;
}

// Reset for a brand-new match (keeps the canvas, context and pebble).
export function resetMatch() {
  G.stones = [];
  G.endNum = 1;
  G.scores = { Y: 0, R: 0 };
  G.throwIndex = 0;
  G.hammer = 'Y';
  G.state = 'aim';
  G.aimAngle = -Math.PI / 2;
  G.aimPower = 0.45;
}
