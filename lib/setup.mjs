import { statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { copyTree } from './copy.mjs';

const TEMPLATES = fileURLToPath(new URL('../templates/project', import.meta.url));

function target(rel, { name, date }) {
  if (rel === 'HANDBOOK.md') return `${name}.md`;
  if (rel === 'docs/07-logs/SESSION-LOG.md') return `docs/07-logs/SESSION-LOG-${date}.md`;
  return rel;
}

export function setupProject(dir, { name, date }) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new Error(`The folder ${dir} doesn't exist. Make it first.`);
  if (!name || /[\\/]/.test(name)) throw new Error('The plugin name must not be empty or contain a slash.');
  // Function replacers, so a $ in the name is written as typed.
  return copyTree(TEMPLATES, dir, {
    rename: (rel) => target(rel, { name, date }),
    transform: (text) => text.replaceAll('{{PLUGIN}}', () => name).replaceAll('{{DATE}}', () => date),
  });
}
