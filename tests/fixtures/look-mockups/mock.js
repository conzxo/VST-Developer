// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Shared by the test mockups. Knobs, faders and wheels turn by dragging up or down (Shift for fine) or by the arrow
// keys once clicked, and a sprung wheel (pitch) goes back to center when let go; a switch steps one position on each click, wherever it's clicked; a menu is drawn by the page. And
// window.layout() measures every [data-kind] box, relative to the window, in the form align.mjs reads.
const clamp = (v) => Math.min(1, Math.max(0, v));

function shown(el, v) {
  const [lo, hi] = (el.dataset.range ?? '0,100').split(',').map(Number);
  const n = lo + (hi - lo) * v;
  const digits = Math.abs(hi - lo) <= 30 ? 1 : 0;
  const unit = el.dataset.unit ? ` ${el.dataset.unit}` : '';
  const sign = lo < 0 && n.toFixed(digits) > 0 ? '+' : ''; // a cut and a boost read apart
  return `${sign}${n.toFixed(digits)}${unit}`;
}

function set(el, v) {
  el.dataset.value = String(v);
  el.style.setProperty('--v', v);
  const out = el.dataset.out && document.getElementById(el.dataset.out);
  if (out) out.textContent = shown(el, v);
  el.setAttribute('aria-valuenow', shown(el, v));
  el.dispatchEvent(new CustomEvent('turn', { detail: v }));
}

for (const k of document.querySelectorAll('[data-kind="knob"], [data-kind="fader"], [data-kind="wheel"]')) {
  k.tabIndex = 0;
  k.setAttribute('role', 'slider');
  set(k, Number(k.dataset.value ?? 0.5));
  k.addEventListener('pointerdown', (e) => {
    k.focus();
    k.setPointerCapture(e.pointerId);
    let y = e.clientY;
    const move = (m) => {
      set(k, clamp(Number(k.dataset.value) + ((y - m.clientY) / 200) * (m.shiftKey ? 0.2 : 1)));
      y = m.clientY;
    };
    k.addEventListener('pointermove', move);
    k.addEventListener('pointerup', () => {
      k.removeEventListener('pointermove', move);
      if ('spring' in k.dataset) set(k, 0.5);
    }, { once: true });
  });
  k.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 0.01 : 0.05;
    const d = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step }[e.key];
    if (d) { e.preventDefault(); set(k, clamp(Number(k.dataset.value) + d)); }
  });
}

for (const s of document.querySelectorAll('[data-kind="switch"]')) {
  s.tabIndex = 0;
  s.setAttribute('role', 'button');
  const step = () => { s.dataset.pos = String((Number(s.dataset.pos ?? 0) + 1) % Number(s.dataset.positions ?? 2)); };
  s.addEventListener('click', step);
  s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(); } });
}

// A button steps the stepper it names (data-steps) one position (data-by), stopping at the ends, or else latches on and
// off; a lamp (data-kind="led") lights while what it follows is on, or with data-lit="off-center" while that is away
// from its middle.
const lamps = () => {
  for (const l of document.querySelectorAll('[data-kind="led"]')) {
    const v = Number(document.getElementById(l.dataset.follows)?.dataset.value ?? 0);
    l.classList.toggle('on', l.dataset.lit === 'off-center' ? Math.abs(v - 0.5) > 1e-6 : v >= 0.5);
  }
};
for (const b of document.querySelectorAll('[data-kind="button"]')) {
  b.tabIndex = 0;
  b.setAttribute('role', 'button');
  const press = () => {
    const t = b.dataset.steps ? document.getElementById(b.dataset.steps) : b;
    const n = Number(t.dataset.positions ?? 2) - 1;
    const now = Math.round(Number(t.dataset.value ?? 0) * n);
    const next = b.dataset.steps ? Math.min(n, Math.max(0, now + Number(b.dataset.by))) : 1 - now;
    t.dataset.value = String(next / n);
    lamps();
  };
  b.addEventListener('click', press);
  b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } });
}
lamps();

for (const m of document.querySelectorAll('[data-kind="menu"]')) {
  const list = document.getElementById(m.dataset.list);
  const value = m.querySelector('.menu-value');
  m.tabIndex = 0;
  m.addEventListener('click', () => list.classList.toggle('open'));
  for (const row of list.querySelectorAll('li')) {
    row.addEventListener('click', (e) => {
      e.stopPropagation();
      list.querySelector('[aria-selected="true"]')?.setAttribute('aria-selected', 'false');
      row.setAttribute('aria-selected', 'true');
      value.textContent = row.textContent;
      list.classList.remove('open');
    });
  }
}

// An on-screen keyboard: .keys[data-octaves] gets its keys drawn; a pressed key lights while held.
for (const kb of document.querySelectorAll('.keys[data-octaves]')) {
  const whites = 7 * Number(kb.dataset.octaves) + 1;
  const w = 100 / whites;
  let html = '';
  for (let i = 0; i < whites; i++) html += `<i class="white" style="left:${i * w}%;width:${w}%"></i>`;
  for (let i = 0; i < whites - 1; i++) {
    if ([0, 1, 3, 4, 5].includes(i % 7)) html += `<i class="black" style="left:${(i + 0.68) * w}%;width:${w * 0.64}%"></i>`;
  }
  kb.innerHTML = html;
  kb.addEventListener('pointerdown', (e) => {
    if (e.target.tagName !== 'I') return;
    e.target.classList.add('down');
    window.addEventListener('pointerup', () => e.target.classList.remove('down'), { once: true });
  });
}

window.layout = () => {
  const root = document.querySelector('[data-window]').getBoundingClientRect();
  const r2 = (v) => Math.round(v * 100) / 100;
  const elements = [...document.querySelectorAll('[data-kind]')].map((e) => {
    const r = e.getBoundingClientRect();
    const box = { id: e.id, kind: e.dataset.kind, x: r2(r.x - root.x), y: r2(r.y - root.y), w: r2(r.width), h: r2(r.height) };
    if (e.dataset.label) box.label = e.dataset.label;
    return box;
  });
  const groups = (attr) => {
    const by = new Map();
    for (const e of document.querySelectorAll(`[data-${attr}]`)) {
      for (const g of e.dataset[attr].split(' ')) by.set(g, [...(by.get(g) ?? []), e.id]);
    }
    return [...by.values()].filter((g) => g.length > 1);
  };
  return { elements, rows: groups('row'), columns: groups('col') };
};
