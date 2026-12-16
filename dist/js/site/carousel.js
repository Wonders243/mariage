const initializedCarousels = new WeakMap();

export function initCarouselControls({ viewport, previousButton, nextButton, itemSelector }) {
  if (!viewport || !previousButton || !nextButton) return;

  initializedCarousels.get(viewport)?.abort();
  const controller = new AbortController();
  const { signal } = controller;
  initializedCarousels.set(viewport, controller);

  const controls = previousButton.closest('.carousel-controls');

  const updateControls = () => {
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const canScroll = maxScroll > 2;

    viewport.tabIndex = canScroll ? 0 : -1;
    if (controls) controls.hidden = !canScroll;
    previousButton.disabled = !canScroll || viewport.scrollLeft <= 1;
    nextButton.disabled = !canScroll || viewport.scrollLeft >= maxScroll - 1;
  };

  const scrollByCard = (direction) => {
    const item = viewport.querySelector(itemSelector);
    if (!item) return;

    const nextItem = item.nextElementSibling?.matches(itemSelector) ? item.nextElementSibling : null;
    const itemRect = item.getBoundingClientRect();
    const step = nextItem
      ? nextItem.getBoundingClientRect().left - itemRect.left
      : itemRect.width;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    viewport.scrollBy({
      left: direction * step,
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  };

  previousButton.addEventListener('click', () => scrollByCard(-1), { signal });
  nextButton.addEventListener('click', () => scrollByCard(1), { signal });
  viewport.addEventListener('scroll', updateControls, { passive: true, signal });
  window.addEventListener('resize', updateControls, { passive: true, signal });

  updateControls();
}
