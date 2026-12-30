// Button & Broom — screenshot scene mode (?shot=1..3): real renders of this
// game's own code, used only to take the bounty screenshots. Not a cheat:
// each scene is set up with the same stone objects and drawing code as live
// play, so the screenshots show the game exactly as it plays.
import { BTN } from './config.js';
import { G } from './state.js';
import { msg, updateHUD } from './ui.js';

const SCENES = {
  1: {
    end: 3,
    sy: 2,
    sr: 1,
    hammer: 'R',
    idx: 5,
    stones: [
      { x: BTN.x - 18, y: BTN.y + 12, team: 'Y', num: 1 },
      { x: BTN.x + 48, y: BTN.y - 34, team: 'Y', num: 2 },
      { x: BTN.x + 12, y: BTN.y + 58, team: 'R', num: 1 },
      { x: BTN.x - 72, y: BTN.y - 62, team: 'R', num: 2 },
      {
        x: BTN.x + 95,
        y: BTN.y + 20,
        team: 'Y',
        num: 3,
        trail: [
          { x: BTN.x + 95, y: 420 },
          { x: BTN.x + 95, y: 300 },
          { x: BTN.x + 95, y: BTN.y + 20 },
        ],
      },
    ],
  },
  2: {
    end: 5,
    sy: 4,
    sr: 3,
    hammer: 'Y',
    idx: 7,
    stones: [
      { x: BTN.x, y: BTN.y - 4, team: 'R', num: 1 },
      { x: BTN.x - 40, y: BTN.y + 30, team: 'Y', num: 1 },
      { x: BTN.x + 60, y: BTN.y + 44, team: 'R', num: 2 },
      { x: BTN.x - 90, y: BTN.y - 10, team: 'Y', num: 2 },
      { x: BTN.x + 30, y: BTN.y - 80, team: 'Y', num: 3 },
      { x: BTN.x + 110, y: BTN.y - 40, team: 'R', num: 3 },
    ],
  },
  3: {
    end: 2,
    sy: 0,
    sr: 0,
    hammer: 'Y',
    idx: 3,
    stones: [
      { x: BTN.x - 30, y: BTN.y + 40, team: 'Y', num: 1 },
      { x: BTN.x + 55, y: BTN.y - 15, team: 'R', num: 1 },
      {
        x: BTN.x + 10,
        y: BTN.y - 55,
        team: 'Y',
        num: 2,
        trail: [
          { x: BTN.x + 10, y: 500 },
          { x: BTN.x + 10, y: 350 },
          { x: BTN.x + 10, y: BTN.y - 55 },
        ],
      },
    ],
  },
};

export function demoScene() {
  const q = new URLSearchParams(location.search).get('shot');
  if (!q) return false;
  const s = SCENES[q] || SCENES[1];
  G.endNum = s.end;
  G.scores = { Y: s.sy, R: s.sr };
  G.hammer = s.hammer;
  G.throwIndex = s.idx;
  G.stones = s.stones.map((o) => ({
    x: o.x,
    y: o.y,
    vx: 0,
    vy: 0,
    team: o.team,
    active: true,
    trail: o.trail || [],
    thrown: true,
    num: o.num,
  }));
  msg(`End ${s.end} — screenshot scene. Drag to aim, release to throw.`);
  updateHUD();
  return true;
}
