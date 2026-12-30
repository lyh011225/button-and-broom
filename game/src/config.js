// Button & Broom — sheet geometry and tuning constants.
// Top-down sheet: the house sits at the top, the hack at the bottom,
// and stones are thrown up-sheet from the hack toward the button.
export const SHEET = { x: 90, y: 20, w: 440, h: 720 };
export const BTN = { x: SHEET.x + SHEET.w / 2, y: 150 }; // button (centre of house)
export const HOUSE_R = 110; // 12-foot ring radius, scaled to the sheet
export const HOG_Y = 560; // hog line: a stone stopping short of it is removed
export const HACK = { x: BTN.x, y: 690 };
export const STONE_R = 17;
export const MAX_POWER = 620; // px/s launch speed at full power
export const BASE_FRICTION = 150; // px/s^2 — a draw at ~0.55 power stops near the button (540 px run)
export const SWEEP_FRICTION = 85; // sweeping lowers friction so the stone carries farther
export const CURL_FORCE = 26; // px/s^2 sideways at full speed

export const ENDS_TOTAL = 6;
export const STONES_PER_TEAM = 4;
