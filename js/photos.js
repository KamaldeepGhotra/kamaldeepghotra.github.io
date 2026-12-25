// Tap a photo to see it whole.
const pic = $('.big-pic'), close = document.createElement('button'); let from;
close.className = 'close'; close.type = 'button'; close.ariaLabel = 'Close'; close.textContent = '×';
const morph = fn => !still && document.startViewTransition ? document.startViewTransition(fn).finished : (fn(), Promise.resolve());
shots.forEach(s => s.onclick = () => {
  from = s; const m = s.firstElementChild.cloneNode(); if (m.play) m.autoplay = !still && !paused;
  s.style.viewTransitionName = 'pic';
  morph(() => { s.style.viewTransitionName = ''; pic.replaceChildren(m, close); pic.setAttribute('aria-label', m.alt || m.getAttribute('aria-label')); m.style.viewTransitionName = 'pic'; pic.showModal(); });
});
const shut = () => { if (!pic.open) return; morph(() => { pic.close(); pic.replaceChildren(); from.style.viewTransitionName = 'pic'; }).then(() => from.style.viewTransitionName = ''); };
pic.onclick = shut; pic.oncancel = e => { e.preventDefault(); shut(); };
