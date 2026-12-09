(() => {
  const target = document.querySelector('[data-app-detail-reveal]');
  if (!target || !target.animate || !window.IntersectionObserver ||
      !window.CSS?.supports('clip-path', 'inset(0 0 20% 0)')) return;

  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  if (!motion.matches) return;

  // Leave the visual fully visible until the one-shot enhancement can play.
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.2)) return;
    observer.disconnect();
    if (!motion.matches) return;
    const reveal = target.animate([
      { clipPath: 'inset(0 0 20% 0)' },
      { clipPath: 'inset(0 0 0 0)' }
    ], { duration: 260, easing: 'cubic-bezier(.2,.65,.3,1)' });

    if (!motion.addEventListener) return;
    const stopOnReducedMotion = event => {
      if (!event.matches) reveal.cancel();
    };
    const cleanup = () => motion.removeEventListener('change', stopOnReducedMotion);
    motion.addEventListener('change', stopOnReducedMotion);
    reveal.addEventListener('finish', cleanup, { once: true });
    reveal.addEventListener('cancel', cleanup, { once: true });
  }, { threshold: 0.2 });
  observer.observe(target);
})();
