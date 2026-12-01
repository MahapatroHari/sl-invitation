import { $ } from '../shared/dom.js';
import { artwork } from '../shared/artwork.js';
async function ready() {
  const music = $('#music');
  await artwork();
  const images = [...document.images].map((i) => i.decode().catch(() => {}));
  const audioReady = new Promise((resolve) => {
    if (music.readyState >= 3) return resolve();
    music.addEventListener('canplaythrough', resolve, { once: true });
    music.addEventListener('error', resolve, { once: true });
    setTimeout(resolve, 8000);
  });
  await Promise.all([...images, document.fonts.ready, audioReady]);
  $('#book').disabled = false;
  $('#load-status').textContent = 'Tap the book to open';
}
export function initLoader() {
  return ready().catch(() => {
    $('#book').disabled = false;
    $('#load-status').textContent = 'Tap the book to open';
  });
}
