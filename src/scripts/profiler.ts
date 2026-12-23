// Profiler: hovering or focusing a [data-target] row draws a line from
// the row to the panel and shows that row's profile. Desktop only.
const panel = document.getElementById('profiler')!;
const frame = document.getElementById('profiler-frame')!;
const trace = document.getElementById('trace')!;
const path = trace.querySelector('path')!;
const dot = trace.querySelector('circle')!;
const rows = document.querySelectorAll<HTMLElement>('[data-target]');
// The homepage falls back to Jashwanth's own profile; other pages keep the last row
const home = document.querySelector<HTMLElement>('[data-anchor="me"]');
const endOf = (row: HTMLElement) => row.querySelector<HTMLElement>('[data-row-end]') ?? row;

const wide = matchMedia('(min-width: 64rem)');
const still = matchMedia('(prefers-reduced-motion: reduce)');

let current = home ? 'me' : '';
let anchor: HTMLElement | null = home;
let leaving = 0;
let decoding = 0;

function place() {
  if (!anchor) return;
  const from = anchor.getBoundingClientRect();
  const to = frame.getBoundingClientRect();
  const y1 = Math.round(from.top + from.height / 2) + 0.5;
  const visible = wide.matches && from.width > 0 && y1 > 64 && y1 < innerHeight;
  trace.classList.toggle('on', visible);
  if (!visible) return;

  // On wide screens the note sits beside the title, so start after whichever ends last
  const note = anchor.parentElement?.querySelector('.note')?.getBoundingClientRect();
  const right = note && note.top < from.bottom - 4 ? Math.max(from.right, note.right) : from.right;
  const x1 = Math.round(right) + 12;
  const x2 = Math.round(to.left);
  const y2 = Math.round(to.top + to.height / 2) + 0.5;
  // Runs flat out of the row, then slants into the frame
  const bend = Math.max(x1 + 8, x2 - 56);
  path.setAttribute('d', `M${x1 + 3} ${y1}H${bend}L${x2 - 20} ${y2}H${x2}`);
  dot.setAttribute('cx', String(x1));
  dot.setAttribute('cy', String(y1));
}

const GLYPHS = '/\\|_-+=<>01';
function decode(el: HTMLElement) {
  const text = (el.dataset.text ??= el.textContent ?? '');
  cancelAnimationFrame(decoding);
  if (still.matches) { el.textContent = text; return; }
  const start = performance.now();
  const tick = (now: number) => {
    const done = Math.floor(Math.min(1, (now - start) / 320) * text.length);
    let out = text.slice(0, done);
    for (let i = done; i < text.length; i++) {
      out += text[i] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    el.textContent = out;
    if (done < text.length) decoding = requestAnimationFrame(tick);
  };
  decoding = requestAnimationFrame(tick);
}

function restart(el: Element, name: string) {
  el.classList.remove(name);
  el.getBoundingClientRect(); // restart the CSS animation
  el.classList.add(name);
}

function lock(id: string, from: HTMLElement) {
  clearTimeout(leaving);
  if (wide.matches && id !== current) show(id, from);
}

function show(id: string, from: HTMLElement) {
  current = id;
  anchor = from;
  panel.querySelectorAll<HTMLElement>('[data-profile]').forEach((p) => (p.hidden = p.dataset.profile !== id));
  const shots = [...panel.querySelectorAll<HTMLElement>('[data-shot]')];
  const shot = shots.some((s) => s.dataset.shot === id) ? id : 'none';
  shots.forEach((s) => (s.hidden = s.dataset.shot !== shot));
  rows.forEach((r) => r.classList.toggle('locked', wide.matches && r.dataset.target === id));

  place();
  restart(panel, 'locking');
  restart(trace, 'draw');
  const name = panel.querySelector<HTMLElement>(`[data-profile="${id}"] [data-decode]`);
  if (name) decode(name);
}

function reset() {
  if (home) return show('me', home);
  const first = [...rows].find((r) => r.offsetParent);
  if (first) show(first.dataset.target!, endOf(first));
}

// A short delay stops the panel flickering between neighbouring rows
const release = () => {
  clearTimeout(leaving);
  if (!home) return;
  leaving = window.setTimeout(() => lock('me', home), 220);
};

rows.forEach((row) => {
  const anchorEl = endOf(row);
  row.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') lock(row.dataset.target!, anchorEl); });
  row.addEventListener('pointerleave', release);
  row.addEventListener('focus', () => lock(row.dataset.target!, anchorEl));
  row.addEventListener('blur', release);
});

// Fetch the pictures once the page is idle, so the first hover is instant
if (wide.matches) {
  window.addEventListener('load', () => {
    panel.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
  });
}

window.addEventListener('scroll', place, { passive: true });
window.addEventListener('resize', place);
wide.addEventListener('change', reset);
window.addEventListener('rowschange', () => { if (!anchor?.offsetParent) reset(); else place(); });
document.fonts.ready.then(reset);
