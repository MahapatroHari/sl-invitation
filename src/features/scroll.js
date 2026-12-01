export function initScroll() {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        e.target.classList.toggle('paused', !e.isIntersecting);
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
    { threshold: 0.08 },
  );
  document.querySelectorAll('section').forEach((e) => observer.observe(e));
  let scheduled = false;
  addEventListener(
    'scroll',
    () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(() => {
          document.documentElement.style.setProperty(
            '--scroll',
            `${Math.sin(scrollY / 700) * 18}px`,
          );
          scheduled = false;
        });
      }
    },
    { passive: true },
  );
  document.addEventListener('visibilitychange', () =>
    document.body.classList.toggle('backgrounded', document.hidden),
  );
}
