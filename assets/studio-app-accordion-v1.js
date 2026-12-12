(() => {
  const root = document.querySelector('[data-app-accordion]');
  if (!root) return;
  const cards = Array.from(root.querySelectorAll('.app-fold')).map((fold) => {
    const button = fold.querySelector('.app-fold-trigger');
    const panel = fold.querySelector('.app-fold-details');
    return { fold, button, panel };
  });
  if (cards.length < 2 || cards.some(({ button, panel }) => !button || !panel)) return;

  let active = 0;
  const activate = (index) => {
    active = index;
    cards.forEach(({ fold, button, panel }, i) => {
      fold.classList.toggle('is-active', i === active);
      button.setAttribute('aria-expanded', String(i === active));
      panel.hidden = i !== active;
    });
  };
  const hover = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 54rem)');
  const keyDirection = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  cards.forEach(({ button }, index) => {
    button.hidden = false;
    button.addEventListener('click', () => activate(index));
    button.addEventListener('keydown', (event) => {
      let next = index;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = cards.length - 1;
      else if (Object.hasOwn(keyDirection, event.key)) next = (index + keyDirection[event.key] + cards.length) % cards.length;
      else return;
      event.preventDefault();
      cards[next].button.focus();
      activate(next);
    });
  });
  // A layout change can dispatch pointerenter for an unmoving mouse.
  // React only to actual movement so keyboard selection is stable.
  let lastX, lastY;
  root.addEventListener('pointermove', (event) => {
    if (!hover.matches || event.pointerType !== 'mouse') return;
    if (event.clientX === lastX && event.clientY === lastY) return;
    lastX = event.clientX;
    lastY = event.clientY;
    if (cards[active].panel.contains(document.activeElement)) return;
    const target = event.target.closest('.app-fold');
    const index = cards.findIndex(({ fold }) => fold === target);
    if (index >= 0 && index !== active) activate(index);
  });
  activate(0);
  root.classList.add('is-ready');
})();
