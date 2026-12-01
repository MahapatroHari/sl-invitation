import { initMusic } from './features/music.js';
import { initBook } from './features/book.js';
import { initSaveDate } from './features/save-date.js';
import { initLocation } from './features/location.js';
import { initScroll } from './features/scroll.js';
import { initPetals } from './features/petals.js';
import { initCarouselGestures } from './features/carousel.js';
import { initLoader } from './features/loader.js';

// Page lifecycle: wire controls, create decorations, then unlock the invitation.
const music = initMusic();
initBook(music);
initSaveDate();
initLocation();
initScroll();
initPetals();
initCarouselGestures();
initLoader();
