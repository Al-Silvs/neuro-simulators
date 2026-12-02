// ===================== helpers =====================
const $ = id => document.getElementById(id);
const SVGNS = 'http://www.w3.org/2000/svg';
// icons (inline SVG, take the text colour)
const BOLT_D = 'M9.6 0.8 3 9.2h4.2L6.2 15.2l6.8-8.6H8.8z';
const ICON = {
  bolt: `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="${BOLT_D}"/></svg>`,
  soundOn: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 6v4h2.8L8 13V3L4.3 6z"/><path d="M10.2 5.4a3.6 3.6 0 0 1 0 5.2M12.1 3.6a6.2 6.2 0 0 1 0 8.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  soundOff: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 6v4h2.8L8 13V3L4.3 6z"/><path d="M10.6 6.2l3.6 3.6M14.2 6.2l-3.6 3.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  close: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
};
function E(tag, attrs, parent, text) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
const fmt = (x, d = 1) => x === null || x === undefined || !isFinite(x) ? '—' : x.toFixed(d);
function pickGain(maxv, options, divs) { for (const g of options) if (maxv / g <= divs) return g; return options[options.length - 1]; }
function pathFrom(y, dt, x0, pxPerMs, base, pxPerUnit, ymin, ymax, step = 1) {
  let d = '';
  for (let i = 0; i < y.length; i += step) {
    const x = x0 + i * dt * pxPerMs;
    let yy = base - y[i] * pxPerUnit;
    if (ymin !== undefined) yy = Math.max(ymin, Math.min(ymax, yy));
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + yy.toFixed(1);
  }
  return d;
}
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const tipEl = $('tip');
function showTip(e, html) { tipEl.innerHTML = html; tipEl.classList.remove('hidden'); const x = Math.min(innerWidth - tipEl.offsetWidth - 8, e.clientX + 14), y = Math.min(innerHeight - tipEl.offsetHeight - 8, e.clientY + 14); tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px'; }
function hideTip() { tipEl.classList.add('hidden'); }
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

