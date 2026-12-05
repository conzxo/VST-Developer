// The reference hunt's contact sheet: one page of candidates, grouped by direction, each picture shown from its source.

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const filled = (s) => typeof s === 'string' && s.trim() !== '';
const isHttps = (s) => { try { return new URL(s).protocol === 'https:'; } catch { return false; } };

export function checkCandidates({ round, description, searches, candidates } = {}) {
  const problems = [];
  if (!Number.isInteger(round) || round < 1) problems.push('round must be a whole number from 1 up.');
  if (!filled(description)) problems.push('description: the user\'s own words for the look are missing.');
  if (!Array.isArray(searches) || !searches.length || !searches.every(filled)) problems.push('searches: list the searches that were run.');
  if (!Array.isArray(candidates)) return [...problems, 'candidates must be a list.'];
  if (candidates.length < 8 || candidates.length > 12) problems.push(`${candidates.length} candidates: a sheet has 8 to 12.`);
  const directions = new Set(candidates.map((c) => c?.direction).filter(filled));
  if (directions.size < 2 || directions.size > 3) problems.push(`${directions.size} directions: a sheet has 2 or 3.`);
  candidates.forEach((c, i) => {
    const at = `candidate ${i + 1}`;
    if (!c || typeof c !== 'object') { problems.push(`${at}: not an object.`); return; }
    if (!filled(c.direction)) problems.push(`${at}: no direction.`);
    if (!filled(c.title)) problems.push(`${at}: no title.`);
    if (!filled(c.shows)) problems.push(`${at}: say what the picture shows.`);
    if (!isHttps(c.image)) problems.push(`${at}: image must be an https:// URL.`);
    if (!isHttps(c.source)) problems.push(`${at}: source must be an https:// URL.`);
    if (!Array.isArray(c.matches) || !c.matches.some(filled)) problems.push(`${at}: list the user's words it matches.`);
  });
  return problems;
}

const QUESTIONS = [
  'Which are right?',
  'Which are close, and what\'s off about them?',
  'Which are wrong?',
];

export function renderContactSheet({ round, description, candidates }) {
  const groups = new Map();
  for (const c of candidates) groups.set(c.direction, [...(groups.get(c.direction) ?? []), c]);
  let n = 0;
  const card = (c) => {
    n += 1;
    const host = new URL(c.source).host;
    return `<figure>
<img src="${esc(c.image)}" alt="${esc(c.title)}" referrerpolicy="no-referrer" loading="lazy">
<figcaption><b>${n}. ${esc(c.title)}</b>
<p>${esc(c.shows)}</p>
<p class="quiet">Matches your words: ${c.matches.filter(filled).map(esc).join(', ')}</p>
<p><a href="${esc(c.source)}" rel="noopener noreferrer">${esc(host)}</a></p></figcaption>
</figure>`;
  };
  const sections = [...groups].map(([d, cs]) => `<section>\n<h2>${esc(d)}</h2>\n<div class="grid">\n${cs.map(card).join('\n')}\n</div>\n</section>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>References, round ${esc(round)}</title>
<style>
body { margin: 0 auto; max-width: 1100px; padding: 32px 24px 64px; font: 16px/1.5 -apple-system, "Helvetica Neue", Arial, sans-serif; color: #1d1d1f; background: #fff; }
h1 { font-size: 28px; margin: 0 0 4px; }
h2 { font-size: 20px; margin: 40px 0 12px; }
.quiet { color: #6e6e73; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 28px 24px; }
figure { margin: 0; }
img { display: block; width: 100%; height: auto; }
figcaption p { margin: 4px 0; }
figcaption b { display: block; margin-top: 10px; }
a { color: inherit; }
ol { padding-left: 22px; }
</style>
</head>
<body>
<h1>References, round ${esc(round)}</h1>
<p class="quiet">What you described: ${esc(description)}</p>
${sections}
<h2>Tell me</h2>
<ol>
${QUESTIONS.map((q) => `<li>${q}</li>`).join('\n')}
</ol>
<p class="quiet">Answer by number. The next round looks closer to what's right and away from what's wrong.</p>
</body>
</html>
`;
}
