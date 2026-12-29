// Lets the first screen wait for the intro to open instead of playing behind it.
let opened = false;
const waiting = new Set<() => void>();

export const introOpened = () => opened;

export function openPage() {
  opened = true;
  waiting.forEach((run) => run());
  waiting.clear();
}

export function whenPageOpens(run: () => void) {
  if (opened) {
    run();
    return () => {};
  }
  waiting.add(run);
  return () => void waiting.delete(run);
}
