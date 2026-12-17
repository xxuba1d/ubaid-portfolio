const menu = document.querySelector('#toggle');
const links = document.querySelector('#links');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');

function showMenu(open) {
  menu.setAttribute('aria-expanded', open);
  links.classList.toggle('open', open);
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.onclick = () => showMenu(!links.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && links.classList.contains('open')) showMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

const dialog = document.querySelector('dialog');
if (dialog) {
  const projects = [...document.querySelectorAll('.project')];
  const stage = dialog.querySelector('.stage');
  const toggle = dialog.querySelector('.motion');
  let index = 0;
  function animate(playing) {
    stage.classList.toggle('playing', playing);
    toggle.textContent = playing ? 'Pause animation' : 'Play animation';
  }
  toggle.onclick = () => animate(!stage.classList.contains('playing'));
  function present(n) {
    index = (n + projects.length) % projects.length;
    const card = projects[index];
    const art = card.querySelector('.art').cloneNode(true);
    const img = art.querySelector('img');
    if (img) img.loading = 'eager';
    art.style.removeProperty('--px');
    art.style.removeProperty('--py');
    stage.replaceChildren(art);
    toggle.hidden = !art.classList.contains('phase');
    animate(!toggle.hidden && !reduced.matches);
    dialog.querySelector('h2').textContent = card.querySelector('.project-name').textContent;
    dialog.querySelector('p').textContent = card.querySelector('.desc').textContent;
    dialog.querySelector('.count').textContent = 'Concept  ·  ' + (index + 1) + ' of ' + projects.length;
    dialog.scrollTop = 0;
  }
  reduced.addEventListener('change', () => {if (reduced.matches) animate(false)});
  projects.forEach((card, i) => card.onclick = () => {
    present(i);
    dialog.showModal();
  });
  dialog.querySelector('.prev').onclick = () => present(index - 1);
  dialog.querySelector('.next').onclick = () => present(index + 1);
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclose = () => {animate(false); stage.replaceChildren()};
  dialog.onclick = e => {if (e.target === dialog) dialog.close()};
  dialog.onkeydown = e => {
    if (e.key === 'ArrowLeft') present(index - 1);
    if (e.key === 'ArrowRight') present(index + 1);
  };
  let touch;
  stage.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive: true});
  stage.addEventListener('touchend', e => {
    if (!touch || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) present(index + (dx > 0 ? -1 : 1));
    touch = null;
  }, {passive: true});
}

// The light follows the pointer only on the surface being explored.
document.querySelectorAll('.category,.project .art,.service-grid article,.intro,#skills').forEach(el => {
  let frame;
  el.addEventListener('pointermove', e => {
    if (!fine.matches || reduced.matches || e.pointerType === 'touch') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--px', 100 * x + '%');
      el.style.setProperty('--py', 100 * y + '%');
      if (el.classList.contains('intro')) {
        el.style.setProperty('--roll', (x - .5) * 12 + 'deg');
        el.style.setProperty('--rise', (y - .5) * -22 + 'px');
      }
      el.classList.add('lit');
    });
  }, {passive: true});
  function fadeLight() {
    cancelAnimationFrame(frame);
    el.classList.remove('lit');
    el.style.removeProperty('--roll');
    el.style.removeProperty('--rise');
  }
  el.addEventListener('pointerleave', fadeLight);
  if (el.classList.contains('intro')) {
    el.addEventListener('pointercancel', fadeLight);
    window.addEventListener('blur', fadeLight);
  }
});
if ('IntersectionObserver' in window && !reduced.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.add('arrive');
      reveal.unobserve(target);
    }
  }, {threshold: 0.03});
  document.querySelectorAll('.category,.project,.service-grid article,.skills-grid article,#about li').forEach(el => reveal.observe(el));
}
