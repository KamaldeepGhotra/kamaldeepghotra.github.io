// Everything tied to scroll position. The page scrolls normally; this only paints progress.
const cv = $('.name'), cx = cv.getContext('2d');
$('.bars').innerHTML = Array.from({ length: 8 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
const bars = $$('.bars i'), shots = $$('.shot');
const watch = new Map();
$$('.shot video').forEach(v => watch.set(v, { start() { play(v); }, stop() { halt(v); } }));
watch.set($('.hi'), { start() { $('.kid').classList.add('in'); }, stop() { $('.kid').classList.remove('in'); } });
$$('.work li').forEach(li => watch.set(li, { start() { li.classList.add('in'); }, stop() { if (li.getBoundingClientRect().top > 0) li.classList.remove('in'); } }));
const io = new IntersectionObserver(es => es.forEach(e => watch.get(e.target)[e.isIntersecting ? 'start' : 'stop']()));
watch.forEach((_, el) => io.observe(el));

/* ---------- scroll: the page scrolls normally, this only paints progress ---------- */
const hero = $('.hero'), exp = $('.exp'), flicks = $('.flicks'), hi = $('.hi');
const links = $$('.nav a'), nav = $('.nav'), role = $('.role'), down = $('.down'), wProjects = $('#w-projects'), wExp = $('#w-exp'), ibm = $('.ibm'), about = $('.about');
let W, H, zoom = 0, geo, y = scrollY, prev = 0, lastZoom = -1;
let L; // page positions, read once per resize so scrolling never forces layout
const topOf = el => { let t = 0; for (; el; el = el.offsetParent) t += el.offsetTop; return t; };
function measure() {
  const d = Math.min(2, devicePixelRatio);
  cv.width = W * d; cv.height = H * d;
  const lines = ['Kamaldeep', 'Ghotra'];
  const font = px => { cx.font = `800 expanded ${px}px "Mona Sans", sans-serif`; };
  const wide = (t, px) => cx.measureText(t).width - .035 * px * t.length; // tight tracking, done by hand because Safari's canvas has none
  font(100); const px = Math.min(H * .33, 100 * (W * .9) / Math.max(...lines.map(l => wide(l, 100)))); font(px);
  const top = H * (portrait.matches ? .44 : .47), last = lines.at(-1);
  geo = { d, px, font, lines: lines.map((t, i) => ({ glyphs: [...t].map((c, n) => [c, wide(t.slice(0, n + 1), px) - wide(c, px)]), x: (W - wide(t, px)) / 2, y: top + px * (.36 + (i - (lines.length - 1) / 2) * .9) })) };
  const l = geo.lines.at(-1);
  geo.fx = l.x + wide(last.slice(0, last.indexOf('h')), px) + px * .15; geo.fy = l.y - px * .36; // inside the stem of the h
  role.style.top = `${l.y + px * .3}px`;
  paint();
}
function paint() {
  cv.style.display = zoom >= 1 ? 'none' : ''; if (zoom >= 1) return;
  const { d, px, font, lines, fx, fy } = geo, s = Math.exp(zoom * Math.log(portrait.matches ? 90 : 110)), t = Math.min(1, zoom * 1.6);
  cx.setTransform(d, 0, 0, d, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#000'; cx.clearRect(0, 0, W, H); cx.fillRect(0, 0, W, H);
  cx.translate(mix(fx, W / 2, t), mix(fy, H / 2, t)); cx.scale(s, s); cx.translate(-fx, -fy); font(px);
  const write = () => lines.forEach(l => l.glyphs.forEach(([c, x]) => cx.fillText(c, l.x + x, l.y)));
  cx.globalCompositeOperation = 'destination-out'; write();
  const veil = .3 * (1 - Math.min(1, zoom * 2)); // keeps the letters readable over dark scenes
  if (veil) { cx.globalCompositeOperation = 'source-over'; cx.fillStyle = `rgb(255 255 255/${veil})`; write(); }
}

function layout(force) {
  const w = document.documentElement.clientWidth, h = $('.hero .pin').offsetHeight;
  if (L && force !== true && w === W && h === H) return; // a phone's address bar sliding away changes neither
  const old = L && w !== W ? L.stops : null, n = old ? old.findLastIndex(s => y >= s) : 0, along = old && n < old.length - 1 ? (y - old[n]) / (old[n + 1] - old[n]) : 0;
  W = w; H = h; measure();
  // sticky panels report a moved offsetTop while stuck, so work theirs out from the section
  const p0 = topOf(projects) + parseFloat(getComputedStyle(projects).paddingTop), stepY = H + parseFloat(getComputedStyle(panels[1].el).marginTop);
  L = { panels: panels.map((_, i) => p0 + i * stepY), hero: hero.offsetHeight - H, exp: topOf(exp), expLen: exp.offsetHeight - H, work: topOf($('.work')), me: topOf(me), meLen: me.offsetHeight - H, fl: topOf(flicks), hi: topOf(hi) };
  L.go = { top: 0, projects: L.panels[0], experience: L.exp + L.expLen, about: L.me + L.meLen * .8, flicks: L.fl + H * .4, contact: document.documentElement.scrollHeight - H, ...Object.fromEntries(CLIPS.map((c, i) => [c.id, L.panels[i]])) };
  L.from = { top: 0, projects: L.hero * .8, experience: L.exp - H * .4, about: L.me - H * .4, flicks: L.fl - H * .4, contact: L.hi - H * .5 };
  L.stops = [0, ...L.panels, L.exp, L.work, L.me, L.fl, L.hi, document.documentElement.scrollHeight - H];
  panels.forEach(p => p.box());
  if (old) { scrollTo({ top: L.stops[n] + along * ((L.stops[n + 1] ?? L.stops[n]) - L.stops[n]), behavior: 'instant' }); y = scrollY; } // rotating keeps your place
  render(y);
}
const me = $('.me'), words = [];
$$('.me p').forEach(p => [...p.childNodes].forEach(n => { // one span per word, so the words can light up in turn
  const hold = n.nodeType === 3 ? document.createDocumentFragment() : n, text = n.textContent; if (hold === n) n.textContent = '';
  text.split(/(\s+)/).forEach(w => { if (!w.trim()) return hold.append(w); const s = document.createElement('span'); s.textContent = w; words.push(s); hold.append(s); });
  if (hold !== n) n.replaceWith(hold);
}));
const near = [];
function render(y) {
  for (let i = near.length; i--;) if (y > near[i][0]()) { near[i][1](); near.splice(i, 1); }

  // opening: fly through the name, land on "Projects"
  const p = clamp(y / L.hero);
  zoom = still ? +(p > .3) : soft(part(p, 0, .66));
  if (zoom !== lastZoom) { paint(); lastZoom = zoom; }
  role.style.opacity = 1 - part(p, .02, .12);
  down.style.opacity = 1 - part(p, .02, .1); down.style.visibility = p > .1 ? 'hidden' : '';
  const w = part(p, .5, .74); wProjects.style.cssText = `opacity:${w};transform:scale(${mix(.72, 1, soft(w))})`;

  // projects: each one slides over the last; the clip then assembles by itself, on its own clock
  let now = -1;
  panels.forEach((o, i) => {
    const e = clamp(1 - (L.panels[i] - y) / H), c = i < panels.length - 1 ? clamp(1 - (L.panels[i + 1] - y) / H) : 0;
    o.pane.style.transform = still ? '' : `translateY(${c * -14}%) scale(${1 - .06 * c})`;
    o.pane.style.setProperty('--dim', (c * .75).toFixed(3));
    o.el.classList.toggle('on', e > .5 && c < .9); o.run[e > 0 && c < 1 ? 'start' : 'stop'](); o.show(e > .5 && c < .9); if (e > .5) now = i;
  });

  // experience: bars close over the word, then IBM
  const x = clamp((y - L.exp) / L.expLen);
  wExp.style.transform = `scale(${mix(1, .86, x)})`;
  bars.forEach((b, i) => { const t = soft(part(x, .12 + i * .035, .42 + i * .035)); b.style.transform = `translateX(${(i % 2 ? 1 : -1) * (1 - t) * 101}%)`; });
  const m = soft(part(x, .58, .8)); ibm.style.cssText = `opacity:${part(x, .58, .68)};transform:translateY(${(1 - m) * 22}vh) scale(${mix(.8, 1, m)})`;
  about.style.opacity = part(x, .8, .88);

  // about: words light up as you read
  const lit = still ? words.length : part(y, L.me - H * .45, L.me + L.meLen * .7) * words.length;
  words.forEach((s, i) => s.classList.toggle('lit', i < lit));

  // flicks: the wall of photos arrives on its own clock and covers the word
  const wall = flicks.classList.contains('in'), want = y > L.fl + H * (wall ? -.3 : .1);
  if (want !== wall) { flicks.classList.toggle('in', want); if (want) $$('video', flicks).forEach(rewind); }

  hi.style.setProperty('--w', mix(75, 125, clamp((y + H - L.hi) / (H * .75))).toFixed(1));
  let at = 'top'; for (const id in L.from) if (y >= L.from[id] - 4) at = id;
  const sub = at === 'projects' && now >= 0 ? CLIPS[now].id : '';
  links.forEach(a => { const id = a.hash.slice(1); a.setAttribute('aria-current', id === at || id === sub); });
  nav.classList.toggle('more', at === 'projects');
}
panels.forEach((p, i) => near.push([() => L.panels[i] - H * 1.9, p.load]));
near.push([() => L.fl - H * 2, () => load(flicks)], [() => L.hi - H * 2, () => load($('.kid'))]);

(function frame(now = 0) { // light smoothing, so a mouse wheel glides
  requestAnimationFrame(frame);
  if (!L) return;
  const dt = Math.min(.05, (now - prev) / 1000), goal = scrollY; prev = now;
  if (Math.abs(goal - y) < .2) { if (y !== goal) render(y = goal); return; }
  y = still ? goal : goal + (y - goal) * Math.exp(-dt * 16); render(y);
})();
