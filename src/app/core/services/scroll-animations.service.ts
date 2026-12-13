import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ThreeSceneService } from './three-scene.service';
import { isSmallViewport, isTouchDevice, prefersReducedMotion } from '../utils/dom';
import { makeFloatingTilt, makeMagnetic } from '../animations/hover-effects';

gsap.registerPlugin(ScrollTrigger);

@Injectable({ providedIn: 'root' })
export class ScrollAnimationsService implements OnDestroy {
  private prefersReducedMotion = false;
  private isMobile = false;
  private isTouch = false;
  private hoverCleanup: (() => void)[] = [];
  private revealObserver?: IntersectionObserver;

  constructor(
    private ngZone: NgZone,
    private three: ThreeSceneService
  ) {}

  init(): void {
    this.prefersReducedMotion = prefersReducedMotion();
    this.isMobile = isSmallViewport();
    this.isTouch = isTouchDevice();

    this.ngZone.runOutsideAngular(() => {
      this.initNavbar();
      this.initHeroScroll();
      this.initReveals();
      this.initGlobalParallax();
      this.initShowroom();
      this.initMagneticButtons();
      this.initStackInteractions();
      this.initExperienceTimeline();
      this.initStatsCounters();
      this.initWhyCards();
      this.initServiceRows();
      ScrollTrigger.refresh();

      // Trigger positions above are calculated against whatever the layout
      // looks like right now. If images or webfonts finish loading (and
      // shift layout) after this point, those positions go stale and
      // reveals can fire against the wrong scroll offset — which is what
      // made several sections appear to reveal all at once on refresh.
      // Refresh again once everything has actually settled.
      window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    });
  }

  private initNavbar(): void {
    const nav = document.getElementById('navbar');
    if (!nav) return;
    ScrollTrigger.create({
      start: 40,
      onUpdate: (self) => {
        if (self.scroll() > 40) nav.classList.add('scrolled');
        else nav.classList.remove('scrolled');
      }
    });
  }

  playHeroIntro(): void {
    if (this.prefersReducedMotion) {
      const core = this.three.getCoreGroup();
      if (core) core.scale.set(1, 1, 1);
      gsap.set('[data-reveal]', { opacity: 1, y: 0, scale: 1, filter: 'none' });
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    const core = this.three.getCoreGroup();
    const particles = this.three.getParticleSystem();

    if (core) {
      tl.to(core.scale, { x: 1, y: 1, z: 1, duration: 1.4, ease: 'power4.out' }, 0);
    }
    if (particles) {
      tl.fromTo(particles.material, { opacity: 0 }, { opacity: 0.5, duration: 1.6 }, 0.1);
    }
    tl.fromTo('#hero .eyebrow', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7 }, 0.3)
      .fromTo(
        '.hero-title span em',
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.09 },
        0.42
      )
      .fromTo('.hero-desc', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7 }, 0.75)
      .fromTo('.hero-actions', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7 }, 0.85)
      .fromTo('.scroll-indicator', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 1)
      .fromTo('.hero-tagline', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7 }, 0.34);
  }

  private initHeroScroll(): void {
    if (this.prefersReducedMotion) return;
    ScrollTrigger.create({
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.8,
      onUpdate: (self) => {
        this.three.onHeroScroll(self.progress);
      }
    });
    gsap.to('.hero-text', {
      opacity: 0,
      y: -40,
      scrollTrigger: { trigger: '#hero', start: 'top top', end: '70% top', scrub: 0.6 }
    });
  }

  private initReveals(): void {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
      (el) => !el.closest('#hero')
    );
    if (!elements.length) return;

    if (this.prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      gsap.set(elements, { opacity: 1, y: 0, filter: 'none' });
      return;
    }

    // Hide everything up front, synchronously, so nothing can flash fully
    // visible before the observer has a chance to run.
    gsap.set(elements, { opacity: 0, y: 36, filter: 'blur(6px)' });

    // IntersectionObserver instead of a ScrollTrigger position calculation:
    // it re-evaluates against real, current viewport intersection rather
    // than a pixel offset computed once (and possibly stale). Elements
    // already on screen at load reveal right away; everything else stays
    // hidden until it's actually scrolled into view.
    this.revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          gsap.to(entry.target, {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.9,
            ease: 'power3.out'
          });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0, rootMargin: '0px 0px -12% 0px' } // roughly matches the old 'top 88%' start line
    );

    elements.forEach((el) => this.revealObserver!.observe(el));
  }

  private initGlobalParallax(): void {
    if (this.prefersReducedMotion) return;
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const strength = parseFloat(el.getAttribute('data-parallax') || '0.1') || 0.1;
      gsap.to(el, {
        yPercent: strength * 100,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('section') || el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });
  }

  private initShowroom(): void {
    if (this.prefersReducedMotion) return;
    gsap.to('.showroom-grid', {
      scale: 2.6,
      ease: 'none',
      scrollTrigger: { trigger: '#showroom', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }

  private initMagneticButtons(): void {
    if (this.isTouch || this.prefersReducedMotion) return;
    document.querySelectorAll<HTMLElement>('.btn').forEach((btn) => this.hoverCleanup.push(makeMagnetic(btn)));
  }

  private initStackInteractions(): void {
    gsap.utils.toArray<HTMLElement>('.stack-card').forEach((card, i) => {
      this.revealOnScroll(
        card,
        { opacity: 0, y: 50, rotateX: 12, rotateY: -6, transformPerspective: 800 },
        { opacity: 1, y: 0, rotateX: 0, rotateY: 0, duration: 0.8, ease: 'power3.out', delay: (i % 6) * 0.06 },
        'top 90%'
      );
      if (!this.prefersReducedMotion && !this.isMobile) {
        this.hoverCleanup.push(makeFloatingTilt(card));
      }
    });
  }

  private initExperienceTimeline(): void {
    gsap.utils.toArray<HTMLElement>('.timeline-item').forEach((item, i) => {
      const fromX = i % 2 === 0 ? -40 : 40;
      this.revealOnScroll(
        item,
        { opacity: 0, x: this.isMobile ? 0 : fromX, y: this.isMobile ? 30 : 0 },
        { opacity: 1, x: 0, y: 0, duration: 0.9, ease: 'power3.out' },
        'top 85%'
      );
    });

    gsap.to('#timeline-fill', {
      height: '100%',
      ease: 'none',
      scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 70%', scrub: 0.5 }
    });
  }

  private initStatsCounters(): void {
    document.querySelectorAll<HTMLElement>('.stat-cell').forEach((cell) => {
      const numEl = cell.querySelector('.stat-num') as HTMLElement;
      if (!numEl) return;
      const span = numEl.querySelector('span');
      if (!span) return;
      const target = numEl.dataset['target'] || '0';
      const numeric = parseInt(target.replace(/\D/g, ''), 10) || 0;
      const suffix = target.replace(/[0-9]/g, '');

      gsap.fromTo(
        numEl,
        {
          opacity: 0,
          y: 24,
          scale: 0.85,
          filter: this.prefersReducedMotion ? 'none' : 'blur(10px)'
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: cell,
            start: 'top 85%',
            toggleActions: 'play none none none',
            onEnter: () => {
              const obj = { val: 0 };
              gsap.to(obj, {
                val: numeric,
                duration: 1.6,
                ease: 'power2.out',
                onUpdate: () => {
                  span.textContent = Math.floor(obj.val) + suffix;
                }
              });
            }
          }
        }
      );
    });
  }

  private initWhyCards(): void {
    gsap.utils.toArray<HTMLElement>('.why-card').forEach((card, i) => {
      this.revealOnScroll(
        card,
        { opacity: 0, y: 70, rotateX: 14, transformPerspective: 800 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.85, ease: 'power3.out', delay: i * 0.08 },
        'top 88%'
      );
    });
  }

  private initServiceRows(): void {
    gsap.utils.toArray<HTMLElement>('.service-row').forEach((row) => {
      this.revealOnScroll(row, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 'top 92%');
    });
  }

  private revealOnScroll(
    element: Element,
    from: gsap.TweenVars,
    to: gsap.TweenVars,
    start: string,
    onEnter?: () => void
  ): void {
    gsap.fromTo(element, from, {
      ...to,
      scrollTrigger: { trigger: element, start, toggleActions: 'play none none none', onEnter }
    });
  }

  refresh(): void {
    ScrollTrigger.refresh();
  }

  ngOnDestroy(): void {
    this.hoverCleanup.forEach((fn) => fn());
    this.revealObserver?.disconnect();
    ScrollTrigger.getAll().forEach((t) => t.kill());
  }
}
