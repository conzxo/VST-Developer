import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const MAX_LINES = 120;
const MIN_GOTCHAS = 3;

// Only the frontmatter shapes skills use: `key: value`, `key: "value"`, and `key:` followed by `  - item` lines.
function parseFrontmatter(text) {
  const fields = {};
  let listKey = null;
  for (const line of text.split(/\r?\n/)) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) { fields[listKey].push(unquote(item[1])); continue; }
    const pair = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!pair) continue;
    if (pair[2] === '') { listKey = pair[1]; fields[listKey] = []; } else { listKey = null; fields[pair[1]] = unquote(pair[2]); }
  }
  return fields;
}

const unquote = (s) => s.trim().replace(/^(["'])(.*)\1$/, '$2');

export function readSkill(dir) {
  const text = readFileSync(join(dir, 'SKILL.md'), 'utf8');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const fields = m ? parseFrontmatter(m[1]) : {};
  return {
    name: fields.name,
    description: fields.description,
    allowedTools: Array.isArray(fields.allowed_tools) ? fields.allowed_tools : undefined,
    body: m ? m[2] : text,
    lines: text.split('\n').length - (text.endsWith('\n') ? 1 : 0),
  };
}

export function checkSkill(skill, dir) {
  const problems = [];
  if (!skill.name) problems.push('missing name');
  if (!skill.description) problems.push('missing description');
  else if (!/Use when/.test(skill.description)) problems.push('description has no "Use when" trigger');
  if (!skill.allowedTools || skill.allowedTools.length === 0) problems.push('missing allowed_tools');
  if (skill.lines > MAX_LINES) problems.push(`SKILL.md is ${skill.lines} lines, over ${MAX_LINES}`);
  const gotchas = skill.body.match(/^## Gotchas\s*$([\s\S]*?)(?=^## |(?![\s\S]))/m);
  const bullets = gotchas ? gotchas[1].split('\n').filter((l) => l.startsWith('- ')).length : 0;
  if (!gotchas) problems.push('no ## Gotchas section');
  else if (bullets < MIN_GOTCHAS) problems.push(`## Gotchas has ${bullets} bullets, needs ${MIN_GOTCHAS}`);
  for (const ref of new Set(skill.body.match(/reference\/[\w./-]+\.md/g) ?? [])) {
    if (!existsSync(join(dir, ref))) problems.push(`${ref} is mentioned but missing`);
  }
  return problems;
}
