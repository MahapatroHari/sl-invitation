export function burst(confetti = false) {
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('i');
    p.className = 'petal';
    p.style.cssText = `left:${Math.random() * 100}vw;top:${confetti ? '25vh' : '-20px'};--drift:${Math.random() * 180 - 90}px;animation-delay:${Math.random() * 0.6}s;background:${confetti && i % 2 ? '#c6a25c' : '#c47a8c'};width:${6 + Math.random() * 8}px`;
    document.body.append(p);
    setTimeout(() => p.remove(), 4700);
  }
}

let celebrationAudio;
export function celebrateDate() {
  // Unlock audio during the tap/drag gesture, then sync the pop with the scroll reveal.
  try {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (AudioEngine) {
      celebrationAudio ||= new AudioEngine();
      celebrationAudio.resume().catch(() => {});
    }
  } catch {}
  setTimeout(() => {
    partyPopperBurst();
    playCelebrationPop();
  }, 600);
}
function playCelebrationPop() {
  const ctx = celebrationAudio;
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const output = ctx.createGain();
  output.gain.value = 0.24;
  output.connect(ctx.destination);
  // A soft broadband pop with a low thump and a quick sparkling tail.
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.28), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++)
    samples[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.045));
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 5000;
  noise.connect(filter);
  filter.connect(output);
  noise.start(now);
  const thump = ctx.createOscillator(),
    thumpGain = ctx.createGain();
  thump.frequency.setValueAtTime(160, now);
  thump.frequency.exponentialRampToValueAtTime(45, now + 0.16);
  thumpGain.gain.setValueAtTime(0.65, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  thump.connect(thumpGain);
  thumpGain.connect(output);
  thump.start(now);
  thump.stop(now + 0.21);
  [1046.5, 1318.5, 1568].forEach((frequency, i) => {
    const tone = ctx.createOscillator(),
      envelope = ctx.createGain(),
      start = now + 0.07 + i * 0.055;
    tone.frequency.value = frequency;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(0.11, start + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
    tone.connect(envelope);
    envelope.connect(output);
    tone.start(start);
    tone.stop(start + 0.32);
  });
  setTimeout(() => {
    output.disconnect();
  }, 1000);
}
function partyPopperBurst() {
  const rect = document.querySelector('#scroll-shell').getBoundingClientRect();
  const originY = Math.max(130, Math.min(innerHeight - 60, rect.top + 210));
  const colors = ['#e75786', '#e8b840', '#9b6bd3', '#53b9b1', '#ef8354', '#6e1f2f'];
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText =
    'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:70;contain:strict';
  document.body.append(layer);
  for (let i = 0; i < 64; i++) {
    const side = i % 2,
      originX = side ? Math.min(innerWidth - 16, rect.right) : Math.max(16, rect.left);
    const vx = (side ? -1 : 1) * (45 + Math.random() * 190),
      vy = -(200 + Math.random() * 220);
    const duration = 1.7 + Math.random() * 0.6,
      spin = (Math.random() - 0.5) * 1000;
    const piece = document.createElement('i');
    const ribbon = i % 7 === 0;
    piece.style.cssText =
      'position:absolute;left:' +
      originX +
      'px;top:' +
      originY +
      'px;width:' +
      (ribbon ? 4 : 5 + Math.random() * 4) +
      'px;height:' +
      (ribbon ? 24 : 7 + Math.random() * 5) +
      'px;background:' +
      colors[i % colors.length] +
      ';border-radius:' +
      (ribbon ? '3px' : '1px') +
      ';will-change:transform,opacity';
    layer.append(piece);
    const frames = Array.from({ length: 17 }, (_, j) => {
      const p = j / 16,
        t = p * duration;
      return {
        offset: p,
        transform:
          'translate3d(' +
          vx * t * 0.72 +
          'px,' +
          (vy * t + 245 * t * t) +
          'px,0) rotate(' +
          spin * p +
          'deg) rotateY(' +
          p * 540 +
          'deg)',
        opacity: p < 0.65 ? 1 : Math.max(0, (1 - p) / 0.35),
      };
    });
    piece.animate(frames, {
      duration: duration * 1000,
      delay: Math.random() * 65,
      easing: 'linear',
      fill: 'forwards',
    });
  }
  setTimeout(() => layer.remove(), 2600);
}
