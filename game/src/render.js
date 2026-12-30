// Button & Broom — everything drawn on the canvas: the ice sheet with its
// house, hog lines and hack, the stones (with their brush trails and throw
// numbers), and the aim guide. All drawing reads from the shared state in
// state.js and takes the canvas context as an argument.
import { BTN, HACK, HOG_Y, HOUSE_R, SHEET, STONE_R } from './config.js';
import { G, currentThrower } from './state.js';

export function drawSheet(ctx, W, H) {
  // Ice.
  ctx.fillStyle = '#cfeefb';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#bfe3f2';
  ctx.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  // Pebble texture.
  ctx.fillStyle = '#ffffff';
  for (const p of G.pebble) {
    ctx.globalAlpha = p.a;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Sheet borders.
  ctx.strokeStyle = '#2b6a8a';
  ctx.lineWidth = 3;
  ctx.strokeRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  // Centre line.
  ctx.strokeStyle = 'rgba(43,106,138,.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(BTN.x, SHEET.y);
  ctx.lineTo(BTN.x, SHEET.y + SHEET.h);
  ctx.stroke();
  // House rings (top).
  const rings = [
    [HOUSE_R, '#d23c3c'],
    [78, '#ffffff'],
    [48, '#2b6cb0'],
    [16, '#ffffff'],
  ];
  for (const [r, c] of rings) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(BTN.x, BTN.y, r, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#d23c3c';
  ctx.beginPath();
  ctx.arc(BTN.x, BTN.y, 6, 0, 7);
  ctx.fill();
  // Hog lines.
  ctx.strokeStyle = '#d23c3c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(SHEET.x, HOG_Y);
  ctx.lineTo(SHEET.x + SHEET.w, HOG_Y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(SHEET.x, BTN.y + HOUSE_R + 40);
  ctx.lineTo(SHEET.x + SHEET.w, BTN.y + HOUSE_R + 40);
  ctx.stroke();
  // Hack.
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.ellipse(HACK.x - 26, HACK.y, 12, 20, 0, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(HACK.x + 26, HACK.y, 12, 20, 0, 0, 7);
  ctx.fill();
  // Labels (kept clear of the sheet borders and the hog lines).
  ctx.fillStyle = '#2b6a8a';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOUSE', BTN.x, BTN.y + HOUSE_R + 22);
  ctx.fillText('HOG LINE', BTN.x, HOG_Y + 22);
  ctx.fillText('HACK', HACK.x, HACK.y + 38);
}

export function drawStones(ctx) {
  for (const s of G.stones) {
    if (!s.active) continue;
    // Brush trail left by sweeping.
    if (s.trail && s.trail.length > 1) {
      ctx.strokeStyle = 'rgba(255,255,255,.85)';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.trail[0].x, s.trail[0].y);
      for (const p of s.trail) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath();
    ctx.ellipse(s.x + 3, s.y + 4, STONE_R, STONE_R * 0.9, 0, 0, 7);
    ctx.fill();
    // Granite body.
    const g = ctx.createRadialGradient(s.x - 5, s.y - 6, 3, s.x, s.y, STONE_R);
    g.addColorStop(0, '#e8edf2');
    g.addColorStop(0.7, '#9aa7b1');
    g.addColorStop(1, '#5d6b76');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s.x, s.y, STONE_R, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Team handle, with the stone's throw number so the end reads at a glance.
    ctx.fillStyle = s.team === 'Y' ? '#ffd166' : '#e63946';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 8, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.4)';
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(s.num ?? s.team), s.x, s.y + 0.5);
  }
  ctx.textBaseline = 'alphabetic';
}

export function drawAim(ctx, H) {
  if (G.state !== 'aim') return;
  const t = currentThrower();
  const len = 60 + G.aimPower * 260;
  const ex = HACK.x + Math.cos(G.aimAngle) * len;
  const ey = HACK.y + Math.sin(G.aimAngle) * len;
  ctx.strokeStyle = t === 'Y' ? 'rgba(200,140,0,.9)' : 'rgba(200,40,40,.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(HACK.x, HACK.y);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.setLineDash([]);
  // Ghost stone at the hack.
  ctx.fillStyle = t === 'Y' ? '#ffd166' : '#e63946';
  ctx.beginPath();
  ctx.arc(HACK.x, HACK.y, STONE_R, 0, 7);
  ctx.fill();
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Curl hint.
  ctx.fillStyle = '#22303c';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(G.handle === 1 ? 'curls ↷ right as it slows' : 'curls ↶ left as it slows', 12, H - 12);
}
