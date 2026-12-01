import { $, toast } from '../shared/dom.js';
export function initMusic() {
  const music = $('#music');
  let fade;
  function sound() {
    clearInterval(fade);
    music.volume = 0.02;
    music
      .play()
      .then(() => {
        updateMusic();
        let v = 0.02;
        fade = setInterval(() => {
          v = Math.min(0.3, v + 0.012);
          music.volume = v;
          if (v >= 0.3) clearInterval(fade);
        }, 100);
      })
      .catch(() => {
        updateMusic();
        toast('Tap the music button to play');
      });
  }
  function updateMusic() {
    $('#music-button').textContent = music.paused ? '♫' : 'Ⅱ';
    $('#music-button').setAttribute('aria-label', music.paused ? 'Play music' : 'Pause music');
  }
  $('#music-button').onclick = () => {
    if (music.paused) sound();
    else {
      clearInterval(fade);
      music.pause();
      updateMusic();
    }
  };
  return { play: sound };
}
