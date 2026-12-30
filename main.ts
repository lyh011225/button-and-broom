// Button & Broom — the make.fun hand-in program (Node 22, standard library
// only). It copies game/ and screenshots/ from beside this file to /output
// and writes /output/dossier.json with the vendored make.fun library, the
// summary the judge reads. Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs it twice in a fresh container with no network; both runs
// must write the same bytes, so this program does nothing time- or
// randomness-dependent: it only copies files and builds the dossier.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// --- Preflight: fail fast with a readable reason instead of a bare crash. ---
// (buildDossier would refuse these too; checking first names the problem
// in plain words while we are still on our own machine.)
const preflight: string[] = [];
const gameDir = join(here, 'game');
if (!existsSync(join(gameDir, 'index.html'))) {
  preflight.push('game/index.html is missing (the page a browser opens, at game/\'s root)');
}
const shotsDir = join(here, 'screenshots');
if (!existsSync(shotsDir)) {
  preflight.push('screenshots/ is missing (it holds the 3 or 4 PNG/JPEG screenshots, the first by name the cover)');
} else {
  const shots = readdirSync(shotsDir)
    .filter((n) => !n.startsWith('.'))
    .sort();
  if (shots.length < 3 || shots.length > 4) {
    preflight.push(`screenshots/ holds ${shots.length} image(s), need 3 or 4`);
  }
  for (const name of shots) {
    const bytes = lstatSync(join(shotsDir, name)).size;
    if (bytes > 262144) preflight.push(`screenshots/${name} is ${bytes} bytes (max 262,144)`);
    const head = readFileSync(join(shotsDir, name)).subarray(0, 8);
    const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) preflight.push(`screenshots/${name} is neither a PNG nor a JPEG`);
  }
}
if (preflight.length > 0) {
  console.error(`main.ts: cannot hand in this entry (${preflight.length} problem${preflight.length === 1 ? '' : 's'}):`);
  for (const line of preflight) console.error(`  ${line}`);
  process.exitCode = 1;
} else {
  mkdirSync(out, { recursive: true });
  cpSync(gameDir, join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

  // The scorer's own caps (reference/gate.json): only text_max_bytes shapes
  // the dossier's bytes; the others refuse an entry the scorer would refuse
  // (more than 4 screenshots or one over 256 KiB; more than 993 files in
  // game/ or 48 MiB of game files in all, or a path under game/ over
  // 1000 bytes).
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log(`main.ts: wrote ${join(out, 'dossier.json')}`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error('  (caps: game/ ≤ 993 files / 48 MiB, index.html ≤ 1 MiB, screenshots 3–4 × ≤ 256 KiB, dossier text ≤ 160 KiB)');
    process.exitCode = 1;
  }
}

// Re-exported so the grader's type checks see the caps this program uses.
export { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES };
