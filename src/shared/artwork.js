import { $ } from './dom.js';
import { events } from '../data/wedding.js';
import { carousel } from '../features/carousel.js';
// Rasterize decorative artwork once; the animation loop only moves cached images.
function raster(svg, w = 300, h = 300) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = () => resolve('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
const roseSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><radialGradient id="p" cx="35%" cy="25%"><stop stop-color="#ffe5df"/><stop offset=".5" stop-color="#e8a5ac"/><stop offset="1" stop-color="#a34662"/></radialGradient><radialGradient id="q"><stop stop-color="#a74a62"/><stop offset="1" stop-color="#e8acb4"/></radialGradient></defs><g fill="#7e8970"><ellipse cx="80" cy="225" rx="30" ry="67" transform="rotate(-48 80 225)"/><ellipse cx="224" cy="196" rx="24" ry="65" transform="rotate(45 224 196)"/></g><g fill="url(#p)" stroke="#bc7182" stroke-width=".6">${Array.from({ length: 9 }, (_, i) => `<ellipse cx="150" cy="99" rx="48" ry="68" transform="rotate(${i * 40} 150 150)"/>`).join('')}${Array.from({ length: 7 }, (_, i) => `<ellipse cx="150" cy="117" rx="34" ry="47" transform="rotate(${i * 51 + 15} 150 150)"/>`).join('')}<ellipse cx="150" cy="150" rx="34" ry="31" fill="url(#q)"/><path d="M126 145Q150 113 171 145Q151 135 141 164Q123 162 126 145"/><path d="M144 146Q166 133 165 155Q153 171 144 146"/></g></svg>`;
const garlandSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 240"><defs><radialGradient id="marigold-gold" cx="35%" cy="25%"><stop stop-color="#fff397"/><stop offset=".5" stop-color="#f9ce35"/><stop offset="1" stop-color="#dc920d"/></radialGradient></defs><path d="M24 0V221" stroke="#bc8c31" stroke-width="2"/>${Array.from(
  { length: 10 },
  (_, i) => {
    const y = 7 + i * 21;
    return `<g transform="translate(24 ${y}) rotate(${i * 23})"><circle r="15" fill="#dc9c18"/>${Array.from({ length: 14 }, (_, j) => `<ellipse cx="0" cy="-9" rx="4.1" ry="7.3" fill="url(#marigold-gold)" transform="rotate(${(j * 360) / 14})"/>`).join('')}${Array.from({ length: 10 }, (_, j) => `<ellipse cx="0" cy="-5.7" rx="3" ry="5" fill="${j % 2 ? '#ffe66a' : '#f8c62d'}" transform="rotate(${j * 36 + 12})"/>`).join('')}<circle r="4.5" fill="#e8aa18"/><path d="M-2-2L1-3 3 0 0 2-2 0" fill="none" stroke="#ffe978" stroke-width="1.5"/></g>`;
  },
).join(
  '',
)}<path d="M24 213Q8 215 17 231Q25 230 24 213M24 213Q40 215 31 231Q23 230 24 213" fill="#819343"/><circle cx="24" cy="216" r="3" fill="#dca629"/></svg>`;
function scene(type) {
  const art =
    type === 'sangeet'
      ? '<g fill="#8e547c"><circle cx="100" cy="50" r="12"/><path d="M100 63L65 117H137L110 63M99 72L60 53M110 72L143 42" stroke="#8e547c" stroke-width="9"/><circle cx="215" cy="50" r="12"/><path d="M215 64L199 113M215 65L234 115M214 70L176 50M217 70L253 40" stroke="#8e547c" stroke-width="10"/></g>'
      : type === 'haldi'
        ? Array.from(
            { length: 12 },
            (_, i) =>
              `<g fill="${i % 2 ? '#edbd47' : '#d99428'}"><circle cx="${i * 30}" cy="${30 + (i % 3) * 30}" r="22"/><circle cx="${i * 30}" cy="${30 + (i % 3) * 30}" r="12" fill="#f5d37b"/></g>`,
          ).join('')
        : '<path d="M65 125V40H255V125M50 42Q160-20 270 42" stroke="#b78948" stroke-width="9" fill="none"/><path d="M75 43Q100 90 125 43M125 43Q160 90 195 43M195 43Q225 90 245 43" stroke="#bc626d" stroke-width="6" fill="none"/><path d="M150 133Q125 113 158 89Q154 110 173 105Q190 129 165 137" fill="#dd9e37"/><path d="M145 141H180" stroke="#77503b" stroke-width="7"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150"><defs><linearGradient id="b" x2="0" y2="1"><stop stop-color="${type === 'sangeet' ? '#ecd7e5' : '#f7e5bf'}"/><stop offset="1" stop-color="#faf1e2"/></linearGradient></defs><rect width="320" height="150" fill="url(#b)"/>${art}</svg>`;
}

export async function artwork() {
  const [rose, garland, ...scenes] = await Promise.all([
    raster(roseSVG),
    raster(garlandSVG, 144, 720),
    ...events.map((e) => raster(scene(e.type), 640, 300)),
  ]);
  document.querySelectorAll('.rose-asset').forEach((i) => (i.src = rose));
  for (let i = 0; i < 9; i++) {
    const img = new Image();
    img.src = garland;
    img.className = 'garland';
    img.alt = '';
    img.style.setProperty('--hang', [0, -24, -42, -52, -58, -52, -42, -24, 0][i] + 'px');
    img.style.setProperty('--sway-delay', -i * 0.65 + 's');
    $('#garlands').append(img);
  }
  events.forEach((e, i) => {
    const card = document.createElement('article');
    card.className = 'slide';
    card.innerHTML = `<img class="scene" src="${scenes[i]}" alt=""><div class="event-content"><span class="event-icon">${e.icon}</span><h3>${e.name}</h3><p>${e.day} 2027</p><p>${e.time} · Pottangi village</p><div class="dress"><span class="swatch" style="background:${e.color}"></span>${e.dress}</div></div>`;
    $('#events').append(card);
  });
  carousel('events');
  carousel('photos');
}
