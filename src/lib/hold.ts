import { ScrollTrigger } from './gsap';

/** While an accordion folds, keep the pressed row where the finger is. Then re-measure the page below it. */
export function holdRow(row: HTMLElement) {
  const top = row.getBoundingClientRect().top;
  const start = performance.now();
  const hold = () => {
    window.scrollBy(0, row.getBoundingClientRect().top - top);
    if (performance.now() - start < 560) requestAnimationFrame(hold);
    else ScrollTrigger.refresh();
  };
  requestAnimationFrame(hold);
}
