const WEIGHT_TOLERANCE = 0.01;
// Half a tenth either way, so 12.75 written as 12.7 or 12.8 both pass; the epsilon absorbs float error at exactly half.
const POINTS_TOLERANCE = 0.05 + 1e-9;

const round1 = (n) => Math.round(n * 10) / 10;
const num = (s) => Number(String(s).replace('%', '').trim());

export function rescore(parts) {
  const scored = parts.map((p) => ({ ...p, points: round1((p.weight * p.done) / 100) }));
  return { parts: scored, total: round1(scored.reduce((sum, p) => sum + p.points, 0)) };
}

export function parseStatus(md) {
  const lines = md.split(/\r?\n/);
  const updated = lines.map((l) => l.match(/^Updated:\s*(\S+)/)).find(Boolean)?.[1] ?? null;
  const parts = [];
  for (const line of lines) {
    if (!line.trim().startsWith('|')) continue;
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (cells.length < 6 || /^-+$/.test(cells[0]) || cells[0] === 'Part') continue;
    const [part, weight, done, points, state, truth] = cells;
    parts.push({ part, weight: num(weight), done: num(done), points: num(points), state, truth });
  }
  const totalMatch = md.match(/\*\*Total:\s*([\d.]+)\s*\/\s*100\*\*/);
  const total = totalMatch ? Number(totalMatch[1]) : null;

  const problems = [];
  if (!updated) problems.push('There is no "Updated:" date.');
  const weights = parts.reduce((s, p) => s + p.weight, 0);
  if (Number.isFinite(weights) && Math.abs(weights - 100) > WEIGHT_TOLERANCE) problems.push(`The weights add to ${weights}, not 100.`);
  for (const p of parts) {
    const bad = ['weight', 'done', 'points'].filter((k) => !Number.isFinite(p[k]));
    if (bad.length) { problems.push(`${p.part}: ${bad.join(', ')} must be a number.`); continue; }
    if (p.weight < 0) problems.push(`${p.part}: the weight is negative (${p.weight}).`);
    if (!(p.done >= 0 && p.done <= 100)) problems.push(`${p.part}: done is ${p.done}%, outside 0 to 100.`);
    if (Math.abs(p.points - (p.weight * p.done) / 100) > POINTS_TOLERANCE) {
      problems.push(`${p.part}: points are ${p.points}, but weight × done is ${round1((p.weight * p.done) / 100)}.`);
    }
    if (p.done > 0 && !p.truth) problems.push(`${p.part}: ${p.done}% with nothing in the truth column; a percent moves only on evidence.`);
  }
  const sum = round1(parts.reduce((s, p) => s + p.points, 0));
  if (total === null) problems.push('The **Total: N / 100** line is missing.');
  else if (Math.abs(total - sum) > POINTS_TOLERANCE) problems.push(`The total says ${total}, but the points add to ${sum}.`);
  return { updated, parts, total, problems };
}
