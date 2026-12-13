export const isTouchDevice = (): boolean => 'ontouchstart' in window;

export const isSmallViewport = (): boolean => window.innerWidth < 900;

export const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function lockScroll(locked: boolean): void {
  document.body.style.overflow = locked ? 'hidden' : '';
}
