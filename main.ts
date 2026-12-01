// STARFALL HARVEST hands its game in. main.ts (Node 22, standard library
// only) copies the static game/ folder and the screenshots/ folder beside
// this file into the output directory and writes /output/dossier.json with
// the vendored make.fun library (vendor/makefun-game.ts, unchanged from the
// kit). The grader runs it as `node /bot/main.ts` with no network, twice,
// and both runs must write the same bytes — so this program does nothing
// but copy and build the dossier, with no timestamps or random output.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, from the kit: at most 4 screenshots of at most
// 256 KiB each, game/ at most 993 files and 48 MiB in all, and the dossier's
// text at most 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// Screenshots are the entry's face: refuse early, with a plain message,
// instead of letting the dossier fail on them later.
function checkScreenshots(dir: string): void {
  const names = readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (names.length < 3) {
    fail(`screenshots/ holds ${names.length} image(s), need 3 or 4 (the first by name is the cover)`);
  }
  if (names.length > 4) {
    fail(`screenshots/ holds ${names.length} images, at most 4`);
  }
  for (const name of names) {
    const bytes = statSync(join(dir, name)).size;
    if (bytes > 262144) {
      fail(`screenshots/${name} is ${bytes.toLocaleString('en-US')} bytes (max 262,144)`);
    }
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
checkScreenshots(join(out, 'screenshots'));

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    fail(`no dossier.json written: ${err.message}`);
  }
  throw err;
}
const dossierBytes = statSync(join(out, 'dossier.json')).size;
const gameFiles = readdirSync(join(out, 'game'), { recursive: true }).length;
console.log(`STARFALL HARVEST handed in: ${out}/dossier.json (${dossierBytes.toLocaleString('en-US')} bytes, ${gameFiles} game entries, ${readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).length} screenshots)`);
