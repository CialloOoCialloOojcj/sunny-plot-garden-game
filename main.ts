// Sunny Plot — the hand-in program (Node 22, standard library only).
// It copies game/ and screenshots/ from this repository into /output and
// writes /output/dossier.json, the summary the judge reads, using the
// vendored make.fun library. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// Caps the scorer enforces: 4 screenshots at most, 256 KiB each; the game
// stays under 993 files / 48 MiB, and no path under game/ over 1000 bytes.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function isDir(path) {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function listEntries(path) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    return [];
  }
}

// Every refusal buildDossier would make, one readable line each: the
// dossier stops at the first, so this gathers them all for a local run.
function allRefusals(dir, root) {
  const lines = [];
  const maxFiles = caps[`${root}_max_files`];
  const maxBytes = caps[`${root}_max_bytes`];
  const maxPath = caps[`${root}_path_max_bytes`];
  let files = 0;
  let bytes = 0;
  const walk = (path, shown) => {
    for (const entry of listEntries(path)) {
      const child = join(path, entry.name);
      const shownChild = `${shown}/${entry.name}`;
      if (shownChild.length > maxPath) lines.push(`dossier cap: ${shownChild} path over ${maxPath} bytes`);
      if (isDir(child)) {
        walk(child, shownChild);
      } else {
        files += 1;
        try {
          bytes += lstatSync(child).size;
        } catch {
          lines.push(`dossier: ${shownChild} cannot be read`);
        }
      }
    }
  };
  walk(dir, root);
  if (files > maxFiles) lines.push(`dossier cap: ${root} has ${files} files, over ${maxFiles}`);
  if (bytes > maxBytes) lines.push(`dossier cap: ${root} is ${bytes} bytes, over ${maxBytes}`);
  return lines;
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const extra = allRefusals(join(outDir, 'game'), 'game');
  console.error(`dossier: ${err.message}`);
  for (const line of extra) console.error(line);
  process.exitCode = 1;
}
