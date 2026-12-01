import { $ } from '../shared/dom.js';

export function carousel(id) {
  const el = $('#' + id),
    slides = [...el.children],
    controls = $(`[data-for="${id}"]`);
  let at = 0,
    startX = 0,
    startY = 0;
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot';
    dot.setAttribute('aria-label', `Show ${id === 'photos' ? 'photo' : 'function'} ${i + 1}`);
    dot.onclick = () => {
      at = i;
      render();
    };
    controls.querySelector('.dots').append(dot);
  });
  function render() {
    slides.forEach((s, i) => {
      const d = (i - at + slides.length) % slides.length;
      s.className =
        'slide ' +
        (d === 0 ? 'active' : d === 1 ? 'next' : d === slides.length - 1 ? 'prev' : 'hidden');
      s.setAttribute('aria-hidden', d !== 0);
      s.inert = d !== 0;
    });
    [...controls.querySelectorAll('.dot')].forEach((d, i) => {
      d.classList.toggle('active', i === at);
      d.setAttribute('aria-current', i === at ? 'true' : 'false');
    });
  }
  function step(n) {
    at = (at + n + slides.length) % slides.length;
    render();
  }
  controls
    .querySelectorAll('[data-step]')
    .forEach((b) => (b.onclick = () => step(+b.dataset.step)));
  el.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
    startY = e.clientY;
  });
  el.addEventListener('pointerup', (e) => {
    const dx = e.clientX - startX,
      dy = e.clientY - startY;
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });
  el.onkeydown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
  };
  render();
}

export function initCarouselGestures() {
  // Capture the end of a horizontal gesture even when the finger leaves the card.
  document.querySelectorAll('.carousel').forEach((el) =>
    el.addEventListener('pointerdown', (event) => {
      if (event.isPrimary) el.setPointerCapture(event.pointerId);
    }),
  );
}
