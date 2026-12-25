// Small helpers shared by every section, plus loading and the pause button.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const part = (p, a, b) => clamp((p - a) / (b - a)), soft = t => t * t * (3 - 2 * t);
// Phones and portrait tablets use one layout, everything wider than it is tall uses the other (matches style.css).
const portrait = matchMedia('(max-aspect-ratio:1/1)');

/* ---------- media: nothing is fetched until its section is close ---------- */
const load = root => $$('[data-src]', root).concat(root.matches('[data-src]') ? root : []).forEach(m => {
  if (m.dataset.poster) m.poster = m.dataset.poster;
  m.src = m.dataset.src; m.removeAttribute('data-src'); if (m.decode) m.decode().catch(() => {});
});

/* ---------- pause: stops looping clips and background motion ---------- */
let paused = false;
const live = new Set(); // clips that should be playing right now
const play = v => { live.add(v); if (!still && !paused) v.play().catch(() => {}); }; // a refused play (Low Power Mode) leaves the still image
const halt = v => { live.delete(v); v.pause(); };
const rewind = v => { if (v.currentTime > .1) v.currentTime = 0; };
$('.pause').onclick = e => {
  paused = !paused; document.body.classList.toggle('paused', paused);
  e.currentTarget.setAttribute('aria-pressed', paused); live.forEach(v => paused ? v.pause() : play(v));
};
