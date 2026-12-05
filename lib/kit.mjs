// Puts the look kit into a user's project, under look/, never overwriting what's there.
import { statSync, existsSync, mkdirSync, copyFileSync, constants } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { copyTree } from './copy.mjs';

export const KIT_LOOK = fileURLToPath(new URL('../kit/look', import.meta.url));
const PARTS = ['README.md', 'THIRD-PARTY.md', 'ViewConstants.h', 'constants.py', 'look.json', 'studio', 'viewer', 'checks'];
const DEMOS = { pedal: 'demo', keyboard: 'instrument' };

export function addLookKit(projectDir, { demo, kit = KIT_LOOK } = {}) {
  if (!existsSync(projectDir) || !statSync(projectDir).isDirectory()) {
    throw new Error(`The folder ${projectDir} doesn't exist. Make it first.`);
  }
  if (demo !== undefined && !DEMOS[demo]) throw new Error(`The demo is pedal or keyboard, not "${demo}".`);
  const parts = demo ? [...PARTS, DEMOS[demo]] : PARTS;
  const made = [];
  const skipped = [];
  for (const part of parts) {
    const src = join(kit, part);
    if (!existsSync(src)) continue;
    if (statSync(src).isDirectory()) {
      const r = copyTree(src, join(projectDir, 'look', part));
      made.push(...r.made.map((f) => `${part}/${f}`));
      skipped.push(...r.skipped.map((f) => `${part}/${f}`));
    } else if (existsSync(join(projectDir, 'look', part))) {
      skipped.push(part);
    } else {
      mkdirSync(join(projectDir, 'look'), { recursive: true });
      copyFileSync(src, join(projectDir, 'look', part), constants.COPYFILE_EXCL);
      made.push(part);
    }
  }
  return { made, skipped };
}
