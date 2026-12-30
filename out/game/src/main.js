// Button & Broom — browser entry point. Wires the canvas, the pebble ice,
// the input handlers and the main loop together, then starts the match.
// Runs only in a browser; the game logic lives in world.js and can be
// tested in Node without this file.
import { G, currentThrower, initPebble } from './state.js';
import { STONES_PER_TEAM } from './config.js';
import { drawAim, drawSheet, drawStones } from './render.js';
import { endOfEnd, maybeAI, stepPhysics } from './world.js';
import { bindButtons, bindInput } from './input.js';
import { demoScene } from './shots.js';
import { msg, updateHUD } from './ui.js';

const cv = document.getElementById('game');
G.canvas = cv;
G.ctx = cv.getContext('2d');
const W = cv.width;
const H = cv.height;

initPebble();
bindInput();
bindButtons();
const sceneActive = demoScene();

let last = performance.now();

function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (G.state === 'sliding') {
    const moving = stepPhysics(dt);
    if (!moving) {
      G.sweeping = false;
      G.throwIndex++;
      if (G.throwIndex >= STONES_PER_TEAM * 2) {
        G.state = 'endScoring';
        setTimeout(endOfEnd, 700);
      } else {
        G.state = 'aim';
        G.aimAngle = -Math.PI / 2;
        G.aimPower = 0.45;
        updateHUD();
        maybeAI();
        if (G.state === 'aim' && !(G.mode === 'ai' && currentThrower() === 'R')) {
          msg('Your turn — drag to aim, release to throw.');
        }
      }
    }
  }
  const ctx = G.ctx;
  ctx.clearRect(0, 0, W, H);
  drawSheet(ctx, W, H);
  drawStones(ctx);
  drawAim(ctx, H);
  requestAnimationFrame(loop);
}

updateHUD();
if (!sceneActive) {
  msg('End 1 — you have the hammer. Drag on the sheet to aim, pull back for power, release to throw.');
}
// Paint the first frame synchronously: the loop's first frame comes from
// requestAnimationFrame, which may run after a screenshot is taken, so the
// sheet is drawn once here so the game is visible from the first paint.
G.ctx.clearRect(0, 0, W, H);
drawSheet(G.ctx, W, H);
drawStones(G.ctx);
drawAim(G.ctx, H);
requestAnimationFrame(loop);
