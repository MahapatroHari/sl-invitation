import { $ } from '../shared/dom.js';
import { burst } from './celebration.js';
export function initBook(music) {
  const sound = music.play;
  let opened = false;
  $('#book').onclick = () => {
    if (opened) return;
    opened = true;
    $('#book').classList.add('open');
    $('#load-status').style.opacity = 0;
    sound();
    burst();
    setTimeout(() => {
      $('#opening').classList.add('leaving');
      $('#main').inert = false;
      document.body.classList.remove('locked');
      $('#music-button').hidden = false;
      let offset = 0;
      document.querySelectorAll('.typed').forEach((el) => {
        el.textContent = '';
        el.setAttribute('aria-label', el.dataset.name);
        [...el.dataset.name].forEach((ch, i) => {
          const s = document.createElement('span');
          s.textContent = ch;
          s.setAttribute('aria-hidden', 'true');
          s.style.animationDelay = `${offset + i * 0.085}s`;
          el.append(s);
        });
        offset += 1.15;
      });
      $('#home').setAttribute('tabindex', '-1');
      $('#home').focus({ preventScroll: true });
      setTimeout(() => $('#opening').remove(), 900);
    }, 1350);
  };
  // Pointer-driven cover tilt uses only compositor transforms. Touch keeps a gentle idle float.
  const bookElement = document.querySelector('#book');
  const shine = document.createElement('span');
  shine.className = 'cover-shine';
  shine.setAttribute('aria-hidden', 'true');
  bookElement.querySelector('.book-cover').append(shine);
  let tiltFrame = 0;
  bookElement.addEventListener('pointermove', (event) => {
    if (opened || event.pointerType === 'touch') return;
    const rect = bookElement.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    cancelAnimationFrame(tiltFrame);
    tiltFrame = requestAnimationFrame(() => {
      bookElement.style.setProperty('--rx', `${-y * 12}deg`);
      bookElement.style.setProperty('--ry', `${x * 18 - 5}deg`);
    });
  });
  bookElement.addEventListener('pointerleave', () => {
    cancelAnimationFrame(tiltFrame);
    bookElement.style.removeProperty('--rx');
    bookElement.style.removeProperty('--ry');
  });
}
