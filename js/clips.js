// The four project recordings.
/* Real recordings, cut into pieces that assemble, react to the pointer and replay on tap
   Every piece has a k: 1 = fully scattered, 0 = in place. draw(g, piece, k, t, w, h, blit) paints one piece;
   blit(x, y, w, h) paints that part of the recording where it belongs. */
const rnd = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
const CLIPS = [
  { id: 'attune', name: 'Attune', about: 'Finds you new artists on Spotify, based on what you really listen to and the mood you’re in.', tech: 'Python, XGBoost, LLM agent, React, Docker', w: 1600, h: 1000, near: .3, // album covers flip over into the app
    pieces: () => Array.from({ length: 40 }, (_, i) => ({ c: i % 8, r: i >> 3, x: (i % 8 + .5) / 8, y: ((i >> 3) + .5) / 5, wait: rnd(i) * .5 + (i % 8) * .05 })),
    draw(g, p, k, t, w, h, blit) {
      const s = w / 8, i = p.c + p.r * 8, flip = Math.cos(clamp(k, 0, 1) * Math.PI);
      g.translate((p.c + .5) * s + (rnd(i + 9) - .5) * w * .7 * k, (p.r + .5) * s + (rnd(i + 40) - .5) * h * 1.1 * k);
      g.rotate((rnd(i + 70) - .5) * 2 * k); g.scale(Math.max(.02, Math.abs(flip)) * (1 - .25 * Math.sin(clamp(k) * Math.PI)), 1 - .15 * clamp(k));
      if (flip > 0) { g.translate(-(p.c + .5) * s, -(p.r + .5) * s); return blit(p.c * s, p.r * s, s, s); }
      const hue = rnd(i + 3) * 360, f = g.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
      f.addColorStop(0, `hsl(${hue} 85% 62%)`); f.addColorStop(1, `hsl(${hue + 70} 80% 28%)`);
      g.fillStyle = f; g.beginPath(); g.roundRect(-s * .46, -s * .46, s * .92, s * .92, s * .06); g.fill();
      g.fillStyle = `hsl(${hue + 180} 90% 70%/.8)`; g.beginPath(); g.arc((rnd(i) - .5) * s * .4, (rnd(i + 5) - .5) * s * .4, s * (.1 + rnd(i + 8) * .16), 0, 7); g.fill();
    } },
  { id: 'cheffy', name: 'Cheffy', about: 'Tracks your groceries and suggests meals that use them, so you don’t overspend. It started as something I needed at home.', tech: 'Python, FastAPI, React', w: 780, h: 1688, near: .22, // chopped into slices
    pieces: () => Array.from({ length: 9 }, (_, i) => ({ i, x: .5, y: (i + .5) / 9, wait: i * .07 })),
    draw(g, p, k, t, w, h, blit) {
      const s = h / 9, tilt = w * .16, y0 = p.i * s, side = p.i % 2 ? 1 : -1;
      g.translate(w / 2 + side * w * 1.5 * k, y0 + s / 2 + (p.i - 4) * s * .35 * k); g.rotate(side * .55 * k); g.translate(-w / 2, -y0 - s / 2);
      g.beginPath(); // slanted cuts; the first and last slices keep the straight edge
      g.moveTo(0, p.i ? y0 + tilt / 2 : 0); g.lineTo(w, p.i ? y0 - tilt / 2 : 0); g.lineTo(w, p.i < 8 ? y0 + s - tilt / 2 + .7 : h); g.lineTo(0, p.i < 8 ? y0 + s + tilt / 2 + .7 : h);
      g.clip(); blit(0, 0, w, h);
    } },
  { id: 'glasst', name: 'Glass Tab', about: 'A new tab page for Chrome with widgets and live wallpapers. More than 100 people use it.', tech: 'JavaScript, WebGL, GLSL', link: ['Get it on Chrome', 'https://chromewebstore.google.com/detail/glass-tab/fhjfmkjhchflbbgklhabbgomnkadcmlp'], w: 1600, h: 1000, near: .6, // ribbed glass that melts clear
    pieces: () => Array.from({ length: 26 }, (_, i) => ({ i, x: (i + .5) / 26, y: .5, wait: Math.abs(i - 12.5) * .05 })),
    draw(g, p, k, t, w, h, blit, video, V) {
      const s = w / 26, a = clamp(Math.abs(k) * 1.4), x = p.i * s;
      if (a < .01) return blit(x, 0, s, h);
      const span = mix(s, s * 7, a), c = clamp(x + s / 2 + Math.sin(t * 1.3 + p.i * .5) * s * a, span / 2, w - span / 2), n = 6;
      g.globalAlpha = clamp(1.7 - k * 1.3); g.beginPath(); g.roundRect(x, 0, s + .7, h, a * s * .4); g.clip();
      for (let q = 0; q < n; q++) { // each rib squeezes a wide slice of the picture, like a lens
        const u = q / n, v = (q + 1) / n; g.drawImage(video, (c - span / 2 + u * span) / w * V.w, 0, span / n / w * V.w, V.h, x + u * s, 0, (v - u) * s + .7, h);
      }
      const f = g.createLinearGradient(x, 0, x + s, 0); f.addColorStop(0, `rgb(255 255 255/${.38 * a})`); f.addColorStop(.3, 'rgb(255 255 255/0)'); f.addColorStop(1, `rgb(0 0 0/${.42 * a})`);
      g.fillStyle = f; g.fillRect(x, 0, s + .7, h);
    } },
  { id: 'samajh', name: 'Samajh', about: 'Listens to live singing and shows what each line means in English, all on your iPhone.', tech: 'Swift, SwiftUI, Core ML, Whisper', w: 780, h: 1696, near: .4, // a sound wave that grows into the screen
    pieces: () => Array.from({ length: 13 }, (_, i) => ({ i, x: (i + .5) / 13, y: .5, wait: .25 + Math.abs(i - 6) * .07 })),
    draw(g, p, k, t, w, h, blit) {
      const s = w / 13, a = clamp(k), spread = 1 + a * 1.1, wave = .06 + .5 * Math.abs(Math.sin(t * 3.1 + p.i * .8) * Math.sin(t * 1.9 - p.i * .45));
      const hh = h * mix(1, wave, a) * (1 + .06 * (k - a)), gap = s * .28 * clamp(a * 3), cw = s - gap * 2;
      g.translate((p.i - 6) * s * (spread - 1), 0);
      g.beginPath(); g.roundRect(p.i * s + gap, (h - hh) / 2, cw + (gap ? 0 : .7), hh, Math.min(cw / 2, a * cw * 3)); g.clip();
      blit(p.i * s, 0, s, h);
      g.fillStyle = `hsl(${32 + p.i * 1.4} 100% 60%/${clamp(a * 1.6)})`; g.fillRect(p.i * s, 0, s + 1, h);
    } },
];
const projects = $('.projects');
const panels = CLIPS.map(C => {
  const el = document.createElement('article'); el.className = `panel ${C.id} ${C.w > C.h ? 'wide' : 'tall'}`; el.id = C.id;
  el.innerHTML = `<div class="pane">${C.id === 'glasst' ? '<canvas class="glow" width="16" height="10" aria-hidden="true"></canvas>' : ''}<h3 class="title" aria-label="${C.name}">${[...C.name].map((c, n) => `<span aria-hidden="true" style="--i:${n}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</h3><p class="info">${C.about}<small>${C.tech}${C.link ? `<a class="get" href="${C.link[1]}" target="_blank" rel="noopener">${C.link[0]}</a>` : ''}</small></p>
    <button class="clip" type="button" style="--r:${C.w / C.h}" aria-label="Recording of ${C.name}. Press to scatter it."><video data-src="media/${C.id}.mp4" data-poster="media/${C.id}.jpg" muted loop playsinline preload="auto"></video></button><canvas class="bits" aria-hidden="true"></canvas></div>`;
  projects.append(el);
  const pane = $('.pane', el), clip = $('.clip', el), v = $('video', el), cv = $('.bits', el), g = cv.getContext('2d'), glow = $('.glow', el)?.getContext('2d'), poster = new Image();
  const S = document.createElement('canvas'), sg = S.getContext('2d'); // the current video frame, copied once so the pieces are cheap to cut (Safari is slow at cutting from a video)
  const P = C.pieces().map(p => ({ ...p, k: 1, v: 0, left: p.wait, kick: 0 }));
  let on = false, seen = false, raf = 0, last = 0, t = 0, n = 0, B, ptr = null, shown = -1, hinted = false;
  const box = () => { B = { x: clip.offsetLeft, y: clip.offsetTop, w: clip.offsetWidth, h: clip.offsetHeight, r: parseFloat(getComputedStyle(clip).borderTopLeftRadius) }; const d = Math.min(1.5, devicePixelRatio); cv.width = pane.offsetWidth * d; cv.height = pane.offsetHeight * d; B.d = d; S.width = Math.min(C.w, B.w * d); S.height = Math.min(C.h, B.h * d); shown = -1; };
  const blit = (x, y, w, h) => { const X = Math.min(w + .7, B.w - x), Y = Math.min(h + .7, B.h - y); const sw = S.width, sh = S.height; g.drawImage(S, x / B.w * sw, y / B.h * sh, X / B.w * sw, Y / B.h * sh, x, y, X, Y); };
  const reset = () => { P.forEach(p => { p.k = 1; p.v = 0; p.left = p.wait; p.kick = 0; }); };
  const ripple = (q, push, wait) => P.forEach(p => { p.push = push; p.kick = wait + Math.hypot(p.x - q.x, p.y === .5 ? 0 : p.y - q.y) * .45; });
  const tick = now => {
    raf = on ? requestAnimationFrame(tick) : 0;
    const dt = Math.min(.033, (now - last) / 1000 || 0); last = now; t += dt;
    const src = v.readyState < 2 ? poster : v; if (src === poster && !(poster.complete && poster.naturalWidth)) return; // the still stands in until the recording is ready
    if (glow && n++ % 8 === 0) glow.drawImage(src, 0, 0, 16, 10);
    let busy = false;
    for (const p of P) {
      let goal = seen ? 0 : 1;
      if (seen && p.left > 0) { p.left -= dt; goal = 1; }
      if (p.kick > 0 && (p.kick -= dt) <= 0) p.v += p.push; // a tap sends a ripple through the pieces
      if (ptr && goal === 0) goal = C.near * Math.max(0, 1 - Math.hypot((p.x - ptr.x) * (C.w > C.h ? 1.6 : 1), p.y === .5 ? 0 : (p.y - ptr.y) * (C.w > C.h ? 1 : 2.2)) * 3.4);
      p.v += ((goal - p.k) * 70 - p.v * 11) * dt; p.k += p.v * dt;
      if (Math.abs(p.k) > .003 || Math.abs(p.v) > .02 || p.kick > 0 || goal) busy = true;
    }
    if (!busy && seen && !hinted && !paused) { hinted = true; busy = true; ripple({ x: .1, y: .1 }, 5, .5); } // one small ripple by itself, a hint that the clip can be played with
    clip.classList.toggle('whole', !busy);
    if (cv.hidden && !busy) return;
    if (busy && shown !== v.currentTime + (src === v)) { shown = v.currentTime + (src === v); sg.drawImage(src, 0, 0, S.width, S.height); }
    cv.hidden = !busy; if (!busy) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    for (const p of [...P].sort((a, b) => a.k - b.k)) {
      g.setTransform(B.d, 0, 0, B.d, B.x * B.d, B.y * B.d); g.save();
      const k = Math.abs(p.k) < .003 ? 0 : p.k;
      if (Math.abs(k) < .12) { g.beginPath(); g.roundRect(0, 0, B.w, B.h, B.r * (1 - Math.abs(k) / .12)); if (!k) g.clip(); }
      C.draw(g, p, k, t, B.w, B.h, blit, S, { w: S.width, h: S.height }); g.restore();
    }
  };
  const at = e => { const r = clip.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  if (!still) {
    clip.onpointermove = e => { if (e.pointerType === 'mouse') ptr = at(e); };
    clip.onpointerleave = () => ptr = null;
    clip.onclick = e => { const q = e.detail ? at(e) : { x: .5, y: .5 }; // keyboard presses have no position
      hinted = true; ripple(q, 9, .01); };
  } else clip.classList.add('whole');
  return { el, pane, box, load() { poster.src = `media/${C.id}.jpg`; load(el); }, show(s) { if (s === seen) return; seen = s; if (s) { P.forEach(p => p.left = p.wait); rewind(v); play(v); } },
    run: { start() { if (on || still) return; on = true; reset(); last = 0; play(v); raf = requestAnimationFrame(tick); }, stop() { if (!on) return; on = false; seen = false; ptr = null; halt(v); } } };
});
