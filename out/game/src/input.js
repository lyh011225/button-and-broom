// Button & Broom — mouse, touch and keyboard input. Drag on the sheet to
// aim (angle from the hack, power from the pull distance), release to throw;
// hold Space while a stone slides to sweep. Arrow keys aim and set power,
// Space throws, T switches the handle.
import { HACK } from './config.js';
import { G, currentThrower } from './state.js';
import { clamp } from './util.js';
import { throwStone, maybeAI } from './world.js';
import { msg, updateHUD } from './ui.js';

function canvasPos(e) {
  const cv = G.canvas;
  const r = cv.getBoundingClientRect();
  const cx = e.touches ? e.touches[0].clientX : e.clientX;
  const cy = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: (cx - r.left) * (cv.width / r.width), y: (cy - r.top) * (cv.height / r.height) };
}

function aimFromPoint(p) {
  const dx = p.x - HACK.x;
  const dy = p.y - HACK.y;
  if (Math.hypot(dx, dy) < 8) return;
  G.aimAngle = Math.atan2(dy, dx);
  G.aimAngle = clamp(G.aimAngle, -Math.PI + 0.25, -0.25); // must throw up-sheet
  G.aimPower = clamp(Math.hypot(dx, dy) / 320, 0.15, 1);
  updateHUD();
}

function isRivalTurn() {
  return G.mode === 'ai' && currentThrower() === 'R';
}

export function bindInput() {
  const cv = G.canvas;
  cv.addEventListener('mousedown', (e) => {
    if (G.state !== 'aim' || isRivalTurn()) return;
    G.dragging = true;
    aimFromPoint(canvasPos(e));
  });
  cv.addEventListener('mousemove', (e) => {
    if (G.dragging) aimFromPoint(canvasPos(e));
  });
  window.addEventListener('mouseup', () => {
    if (G.dragging && G.state === 'aim') {
      G.dragging = false;
      throwStone();
    }
    G.dragging = false;
  });
  cv.addEventListener(
    'touchstart',
    (e) => {
      e.preventDefault();
      if (G.state !== 'aim') return;
      G.dragging = true;
      aimFromPoint(canvasPos(e));
    },
    { passive: false },
  );
  cv.addEventListener(
    'touchmove',
    (e) => {
      e.preventDefault();
      if (G.dragging) aimFromPoint(canvasPos(e));
    },
    { passive: false },
  );
  cv.addEventListener(
    'touchend',
    (e) => {
      e.preventDefault();
      if (G.dragging && G.state === 'aim') throwStone();
      G.dragging = false;
    },
    { passive: false },
  );

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (G.state === 'sliding') {
        G.sweeping = true;
        updateHUD();
      } else if (G.state === 'aim' && !isRivalTurn()) throwStone();
    }
    if (G.state === 'aim') {
      if (e.key === 'ArrowLeft') {
        G.aimAngle = clamp(G.aimAngle - 0.03, -Math.PI + 0.25, -0.25);
        updateHUD();
      }
      if (e.key === 'ArrowRight') {
        G.aimAngle = clamp(G.aimAngle + 0.03, -Math.PI + 0.25, -0.25);
        updateHUD();
      }
      if (e.key === 'ArrowUp') {
        G.aimPower = clamp(G.aimPower + 0.03, 0.15, 1);
        updateHUD();
      }
      if (e.key === 'ArrowDown') {
        G.aimPower = clamp(G.aimPower - 0.03, 0.15, 1);
        updateHUD();
      }
      if (e.key === 't' || e.key === 'T') {
        G.handle *= -1;
        updateHUD();
      }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      G.sweeping = false;
      updateHUD();
    }
  });
}

// The side-panel buttons: switch handle, switch mode, restart the match.
export function bindButtons() {
  document.getElementById('btnTurn').addEventListener('click', () => {
    G.handle *= -1;
    updateHUD();
    msg(
      G.handle === 1
        ? 'In-turn: the stone will curl right as it slows.'
        : 'Out-turn: the stone will curl left as it slows.',
    );
  });
  document.getElementById('btnMode').addEventListener('click', (ev) => {
    G.mode = G.mode === 'ai' ? '2p' : 'ai';
    ev.target.textContent = G.mode === 'ai' ? 'Mode: vs AI' : 'Mode: 2 players';
    msg(
      G.mode === 'ai'
        ? 'Now playing against the AI rivals.'
        : 'Two-player mode: Yellow and Red take turns on this device.',
    );
    maybeAI();
    updateHUD();
  });
  document.getElementById('btnRestart').addEventListener('click', () => {
    G.stones = [];
    G.endNum = 1;
    G.scores = { Y: 0, R: 0 };
    G.throwIndex = 0;
    G.hammer = 'Y';
    G.state = 'aim';
    G.aimAngle = -Math.PI / 2;
    G.aimPower = 0.45;
    msg('New match — end 1, you have the hammer. Drag to aim, release to throw.');
    updateHUD();
    maybeAI();
  });
}
