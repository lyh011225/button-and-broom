// Button & Broom — the match itself: sliding physics (friction, curl,
// collisions, hog-line rule), throwing, the AI rival, and scoring an end.
// Everything here mutates the shared state in state.js and reports to the
// player through ui.js.
import {
  BASE_FRICTION,
  BTN,
  CURL_FORCE,
  ENDS_TOTAL,
  HACK,
  HOG_Y,
  HOUSE_R,
  MAX_POWER,
  SHEET,
  STONES_PER_TEAM,
  STONE_R,
  SWEEP_FRICTION,
} from './config.js';
import { G, currentThrower } from './state.js';
import { dist, clamp } from './util.js';
import { blip } from './audio.js';
import { msg, updateHUD } from './ui.js';

// Advance every moving stone by dt seconds. Returns true while any stone
// is still sliding. Friction slows the stone; sweeping (only the stone
// just thrown) lowers friction so it carries farther; the handle makes the
// stone curl sideways, more as it slows down.
export function stepPhysics(dt) {
  let moving = false;
  for (const s of G.stones) {
    if (!s.active) continue;
    const speed = Math.hypot(s.vx, s.vy);
    if (speed < 2) {
      s.vx = 0;
      s.vy = 0;
      continue;
    }
    moving = true;
    const fric = G.sweeping && s === G.stones[G.stones.length - 1] ? SWEEP_FRICTION : BASE_FRICTION;
    const ns = Math.max(0, speed - fric * dt);
    s.vx *= ns / speed;
    s.vy *= ns / speed;
    // Curl: sideways force, stronger as the stone slows, direction by handle.
    const curl = CURL_FORCE * G.handle * (1 - speed / MAX_POWER) * dt;
    const px = -s.vy / speed;
    const py = s.vx / speed; // perpendicular to travel
    s.vx += px * curl;
    s.vy += py * curl;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s === G.stones[G.stones.length - 1] && G.sweeping) {
      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 60) s.trail.shift();
    }
    // Side walls: bounce softly, lose energy.
    if (s.x < SHEET.x + STONE_R) {
      s.x = SHEET.x + STONE_R;
      s.vx = Math.abs(s.vx) * 0.4;
    }
    if (s.x > SHEET.x + SHEET.w - STONE_R) {
      s.x = SHEET.x + SHEET.w - STONE_R;
      s.vx = -Math.abs(s.vx) * 0.4;
    }
    // Out the back (past the house) or off the sheet: the stone is dead.
    if (s.y < SHEET.y + 6 || s.y > SHEET.y + SHEET.h - 6) s.active = false;
  }
  // Stone-stone collisions (elastic, equal mass).
  for (let i = 0; i < G.stones.length; i++) {
    for (let j = i + 1; j < G.stones.length; j++) {
      const a = G.stones[i];
      const b = G.stones[j];
      if (!a.active || !b.active) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < STONE_R * 2) {
        const nx = dx / d;
        const ny = dy / d;
        const overlap = STONE_R * 2 - d;
        a.x -= (nx * overlap) / 2;
        a.y -= (ny * overlap) / 2;
        b.x += (nx * overlap) / 2;
        b.y += (ny * overlap) / 2;
        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          const imp = -vn;
          a.vx -= imp * nx;
          a.vy -= imp * ny;
          b.vx += imp * nx;
          b.vy += imp * ny;
          blip(220 + Math.min(300, Math.abs(vn)), 0.08, 0.08);
        }
      }
    }
  }
  // Hog-line rule: a stone that stops short of the hog line is removed.
  for (const s of G.stones) {
    if (s.active && Math.hypot(s.vx, s.vy) === 0 && s.y > HOG_Y && s.thrown) {
      s.active = false;
      s.hogged = true;
    }
  }
  return moving;
}

export function throwStone() {
  const t = currentThrower();
  const speed = 120 + G.aimPower * (MAX_POWER - 120);
  G.stones.push({
    x: HACK.x,
    y: HACK.y - 4,
    vx: Math.cos(G.aimAngle) * speed,
    vy: Math.sin(G.aimAngle) * speed,
    team: t,
    active: true,
    trail: [],
    thrown: true,
    num: Math.floor(G.throwIndex / 2) + 1,
  });
  blip(330, 0.12, 0.07);
  G.state = 'sliding';
  G.sweeping = false;
  msg(`${t === 'Y' ? 'Your stone is sliding' : 'Rivals stone is sliding'} — hold SPACE to sweep!`);
  updateHUD();
}

// Simple AI: aim at the button with noise; if a yellow stone sits close to
// the button, aim at it for a takeout; occasionally play a guard.
export function aiTakeTurn() {
  const target = { x: BTN.x, y: BTN.y };
  const yellowNear = G.stones
    .filter((s) => s.active && s.team === 'Y' && dist(s, BTN) < 70)
    .sort((a, b) => dist(a, BTN) - dist(b, BTN))[0];
  let power = 0.52 + Math.random() * 0.1;
  if (yellowNear && Math.random() < 0.55) {
    target.x = yellowNear.x;
    target.y = yellowNear.y;
    power = 0.68 + Math.random() * 0.12;
  } else if (Math.random() < 0.2) {
    target.y = HOG_Y - 120;
    target.x = BTN.x + (Math.random() - 0.5) * 160;
    power = 0.38;
  }
  const dx = target.x - HACK.x;
  const dy = target.y - HACK.y;
  G.aimAngle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.06;
  G.aimPower = clamp(power, 0.2, 0.95);
  G.handle = Math.random() < 0.5 ? 1 : -1;
  updateHUD();
  setTimeout(() => {
    if (G.state === 'aim') throwStone();
  }, 900);
}

// Score the end: the team with the stone closest to the button scores one
// point for each of its stones closer than the opponent's best. The hammer
// goes to the team that did not score.
export function scoreEnd() {
  const inHouse = G.stones.filter((s) => s.active && dist(s, BTN) <= HOUSE_R);
  inHouse.sort((a, b) => dist(a, BTN) - dist(b, BTN));
  let pts = 0;
  let winner = null;
  if (inHouse.length) {
    winner = inHouse[0].team;
    const oppBest = inHouse.find((s) => s.team !== winner);
    const oppDist = oppBest ? dist(oppBest, BTN) : Infinity;
    pts = inHouse.filter((s) => s.team === winner && dist(s, BTN) < oppDist).length;
    G.scores[winner] += pts;
  }
  const lines = [];
  if (winner) lines.push(`${winner === 'Y' ? 'You score' : 'Rivals score'} ${pts} in end ${G.endNum}.`);
  else lines.push(`End ${G.endNum}: no stones in the house — no score.`);
  if (winner) G.hammer = winner === 'Y' ? 'R' : 'Y';
  return lines.join(' ');
}

export function endOfEnd() {
  const summary = scoreEnd();
  updateHUD();
  if (G.endNum >= ENDS_TOTAL) {
    G.state = 'over';
    const w =
      G.scores.Y === G.scores.R
        ? 'A tie!'
        : G.scores.Y > G.scores.R
          ? '🏆 You win the match!'
          : 'Rivals win the match.';
    msg(`${summary} Final score — You ${G.scores.Y}, Rivals ${G.scores.R}. ${w} Press Restart to play again.`);
    blip(523, 0.3, 0.1);
    setTimeout(() => blip(659, 0.3, 0.1), 180);
    return;
  }
  G.endNum++;
  G.throwIndex = 0;
  G.stones = [];
  G.state = 'aim';
  G.aimAngle = -Math.PI / 2;
  G.aimPower = 0.45;
  msg(`${summary} End ${G.endNum} — ${G.hammer === 'Y' ? 'you have' : 'rivals have'} the hammer. Your turn to throw first.`);
  updateHUD();
  maybeAI();
}

// Called whenever it is someone's turn to aim: hand over to the AI rival,
// or prompt the human player in two-player mode.
export function maybeAI() {
  if (G.state !== 'aim') return;
  const t = currentThrower();
  if (G.mode === 'ai' && t === 'R') {
    msg('Rivals are thinking…');
    aiTakeTurn();
  } else if (G.mode === '2p') {
    msg(`${t === 'Y' ? 'Yellow' : 'Red'} player — drag to aim, release to throw.`);
  }
}
