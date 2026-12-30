// Button & Broom — the scoreboard and message line beside the sheet.
// These touch the DOM only when called, so the game logic can be tested
// in Node with a stubbed document.
import { G, currentThrower, stonesLeft } from './state.js';

export function msg(t) {
  G.message = t;
  document.getElementById('msg').textContent = t;
}

export function updateHUD() {
  document.getElementById('scoreY').textContent = G.scores.Y;
  document.getElementById('scoreR').textContent = G.scores.R;
  document.getElementById('endNum').textContent = G.state === 'over' ? '—' : G.endNum;
  document.getElementById('hammerTxt').textContent =
    G.hammer === 'Y' ? '🔨 You have hammer' : '🔨 Rivals have hammer';
  const t = currentThrower();
  const name = t === 'Y' ? 'You' : G.mode === 'ai' ? 'Rivals (AI)' : 'Red player';
  document.getElementById('turnTxt').textContent =
    G.state === 'aim'
      ? `${name} — stone ${Math.floor(G.throwIndex / 2) + 1} of 4`
      : name;
  document.getElementById('leftTxt').textContent =
    `You ${stonesLeft('Y')} · Rivals ${stonesLeft('R')}`;
  document.getElementById('turnDir').textContent = G.handle === 1 ? '↻ In-turn' : '↺ Out-turn';
  document.getElementById('sweepTxt').textContent = G.sweeping ? '🧹 Sweeping!' : '—';
  document.getElementById('powerFill').style.width = G.aimPower * 100 + '%';
}
