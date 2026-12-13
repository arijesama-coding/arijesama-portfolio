import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { gsap } from 'gsap';
import { isSmallViewport, isTouchDevice } from '../utils/dom';

const HOVER_TARGETS = 'a,button,.stack-card,.project-card,.why-card';
const RING_EASING = 0.18;

@Injectable({ providedIn: 'root' })
export class CursorService implements OnDestroy {
  private mx = 0;
  private my = 0;
  private rx = 0;
  private ry = 0;
  private cleanup: (() => void)[] = [];

  constructor(private ngZone: NgZone) {}

  init(): void {
    if (isTouchDevice() || isSmallViewport()) {
      document.body.classList.add('no-cursor');
      return;
    }

    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    if (!dot || !ring) return;

    const onMove = (e: MouseEvent) => {
      this.mx = e.clientX;
      this.my = e.clientY;
      dot.style.left = this.mx + 'px';
      dot.style.top = this.my + 'px';
    };
    // Delegated, so elements rendered later (dialogs) are covered too.
    const onOver = (e: MouseEvent) =>
      ring.classList.toggle('hover-link', !!(e.target as Element).closest(HOVER_TARGETS));
    const tick = () => {
      this.rx += (this.mx - this.rx) * RING_EASING;
      this.ry += (this.my - this.ry) * RING_EASING;
      ring.style.left = this.rx + 'px';
      ring.style.top = this.ry + 'px';
    };

    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('mousemove', onMove);
      document.addEventListener('mouseover', onOver);
      gsap.ticker.add(tick);
    });
    this.cleanup = [
      () => window.removeEventListener('mousemove', onMove),
      () => document.removeEventListener('mouseover', onOver),
      () => gsap.ticker.remove(tick)
    ];
  }

  ngOnDestroy(): void {
    this.cleanup.forEach((dispose) => dispose());
  }
}
