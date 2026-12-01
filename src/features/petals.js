export function initPetals() {
  // Paint one curled rose petal once; every drifting petal reuses the cached image.
  const petalCanvas = document.createElement('canvas');
  petalCanvas.width = 96;
  petalCanvas.height = 112;
  const petalContext = petalCanvas.getContext('2d');
  const petalGradient = petalContext.createRadialGradient(28, 25, 3, 48, 55, 64);
  petalGradient.addColorStop(0, '#f9d1d5');
  petalGradient.addColorStop(0.45, '#e9a1b1');
  petalGradient.addColorStop(0.8, '#c86d88');
  petalGradient.addColorStop(1, '#9f3e60');
  petalContext.fillStyle = petalGradient;
  petalContext.beginPath();
  petalContext.moveTo(48, 101);
  petalContext.bezierCurveTo(16, 85, 3, 51, 14, 27);
  petalContext.bezierCurveTo(24, 7, 52, 10, 67, 19);
  petalContext.bezierCurveTo(100, 37, 81, 79, 48, 101);
  petalContext.fill();
  petalContext.strokeStyle = '#ffe0e455';
  petalContext.lineWidth = 1.5;
  petalContext.beginPath();
  petalContext.moveTo(48, 96);
  petalContext.bezierCurveTo(58, 69, 60, 38, 37, 21);
  petalContext.stroke();
  const floatingPetalSource = petalCanvas.toDataURL('image/png');
  // Fixed edge petals respond to scroll with independent depth and eased motion.
  document.querySelectorAll('.decor').forEach((element) => element.remove());
  const flowerLayer = document.createElement('div');
  flowerLayer.className = 'floating-flower-layer';
  flowerLayer.setAttribute('aria-hidden', 'true');
  document.body.append(flowerLayer);
  const floatingFlowers = Array.from({ length: 8 }, (_, index) => {
    const accent = document.createElement('span');
    accent.className = 'floating-flower';
    const side = index % 2 ? 'right' : 'left';
    accent.style.cssText =
      'top:' +
      (17 + Math.floor(index / 2) * 23) +
      '%;' +
      side +
      ':' +
      (index % 3 === 0 ? -10 : 2) +
      'px;width:' +
      (24 + (index % 3) * 6) +
      'px;height:' +
      (24 + (index % 3) * 6) +
      'px';
    const flower = new Image();
    flower.alt = '';
    flower.className = 'floating-petal-image';
    flower.src = floatingPetalSource;
    flower.style.animationDelay = -index * 1.3 + 's';
    accent.append(flower);
    flowerLayer.append(accent);
    return {
      element: accent,
      speed: (index % 2 ? 1 : -1) * (0.32 + (index % 3) * 0.09),
      phase: index * 0.7,
      angle: index * 43,
    };
  });
  let flowerPosition = scrollY,
    flowerTarget = scrollY,
    flowerFrame = 0,
    lastFlowerTime = 0;
  function paintFlowers() {
    floatingFlowers.forEach(({ element, speed, phase, angle }) => {
      const y = Math.sin((flowerPosition / 290) * speed + phase) * 70;
      const x = Math.sin(flowerPosition / 510 + phase) * 5;
      const rotation = angle + Math.sin(flowerPosition / 420 + phase) * 18;
      element.style.transform =
        'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + rotation + 'deg)';
    });
  }
  function animateFlowers(time) {
    flowerFrame = 0;
    if (document.hidden) {
      lastFlowerTime = 0;
      return;
    }
    const dt = lastFlowerTime ? Math.min(50, time - lastFlowerTime) : 16.7;
    lastFlowerTime = time;
    flowerPosition += (flowerTarget - flowerPosition) * (1 - Math.exp(-dt / 95));
    if (Math.abs(flowerTarget - flowerPosition) < 0.15) flowerPosition = flowerTarget;
    paintFlowers();
    if (flowerPosition !== flowerTarget) flowerFrame = requestAnimationFrame(animateFlowers);
    else lastFlowerTime = 0;
  }
  function queueFlowers() {
    flowerTarget = scrollY;
    if (!flowerFrame && !document.hidden) flowerFrame = requestAnimationFrame(animateFlowers);
  }
  addEventListener('scroll', queueFlowers, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) queueFlowers();
  });
  paintFlowers();
}
