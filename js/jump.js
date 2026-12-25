// Jump anywhere: a splash of colour from the button you pressed, then you're there
const HUE = { top: '#0c2a7a', projects: '#0b5a2c', attune: '#0b5a2c', cheffy: '#a8441a', glasst: '#4a1fa0', samajh: '#c67a10', experience: '#1746d8', about: '#3b1a78', flicks: '#0d6a72', contact: '#222' };
const wipe = $('.wipe'); let jumping = false;
const land = id => { scrollTo({ top: L.go[id], behavior: 'instant' }); render(y = scrollY); };
// after a jump, Tab continues from where you landed instead of from the menu
const arrive = id => { land(id); const el = document.getElementById(id); el.tabIndex = -1; el.focus({ preventScroll: true }); };
async function jump(id, x = W / 2, top = H / 2) {
  if (jumping) return; if (still) return arrive(id);
  jumping = true; const label = links.find(a => a.hash === '#' + id);
  wipe.style.background = HUE[id]; $('b', wipe).textContent = id === 'top' ? '' : label.textContent; wipe.style.display = 'grid';
  const o = { duration: 420, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' };
  $('b', wipe).animate([{ transform: 'translateY(60%) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], o);
  await wipe.animate([{ clipPath: `circle(0px at ${x}px ${top}px)` }, { clipPath: `circle(${Math.hypot(W, H)}px at ${x}px ${top}px)` }], o).finished;
  arrive(id);
  await wipe.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { ...o, delay: 90 }).finished;
  wipe.style.display = 'none'; wipe.getAnimations({ subtree: true }).forEach(a => a.cancel()); jumping = false;
}
links.concat($('.down')).forEach(a => a.onclick = e => {
  e.preventDefault(); if (jumping) return; const r = a.getBoundingClientRect(), id = a.hash.slice(1);
  if (location.hash !== a.hash) history.pushState(null, '', a.hash); jump(id, r.left + r.width / 2, r.top + r.height / 2);
});
addEventListener('popstate', () => land(L.go[location.hash.slice(1)] === undefined ? 'top' : location.hash.slice(1)));
history.scrollRestoration = 'manual';
addEventListener('focusin', e => { // tabbing onto something that is covered or hasn't arrived brings it into view
  if (!L || jumping || !e.target.matches('.clip,.shot,.get') || !e.target.matches(':focus-visible')) return;
  const panel = e.target.closest('.panel');
  if (panel ? !panel.classList.contains('on') : !flicks.classList.contains('in')) land(panel ? panel.id : 'flicks');
});
addEventListener('resize', layout);
// refreshing, or coming back to the page, returns you to where you were
const kept = performance.getEntriesByType('navigation')[0]?.type === 'navigate' ? null : sessionStorage.getItem('at');
addEventListener('pagehide', () => sessionStorage.setItem('at', scrollY / H));
const first = () => { layout(true); const id = location.hash.slice(1); if (kept !== null) { scrollTo({ top: kept * H, behavior: 'instant' }); render(y = scrollY); } else if (L.go[id]) land(id); };
first(); document.fonts.load('800 expanded 100px "Mona Sans"').then(() => layout(true));
