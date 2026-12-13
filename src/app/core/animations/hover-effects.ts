import { gsap } from 'gsap';

/** Pointer interactions. Each function returns its own cleanup. */
function listen(el: HTMLElement, onMove: (e: MouseEvent) => void, onLeave: () => void): () => void {
  el.addEventListener('mousemove', onMove);
  el.addEventListener('mouseleave', onLeave);
  return () => {
    el.removeEventListener('mousemove', onMove);
    el.removeEventListener('mouseleave', onLeave);
  };
}

export function makeMagnetic(el: HTMLElement): () => void {
  el.classList.add('magnetic');
  return listen(
    el,
    (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.35;
      const y = (e.clientY - r.top - r.height / 2) * 0.5;
      gsap.to(el, { x, y, duration: 0.5, ease: 'power3.out' });
    },
    () => gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,.4)' })
  );
}

export function makeFloatingTilt(card: HTMLElement): () => void {
  const amplitude = parseFloat(card.dataset['float'] || '5');
  gsap.to(card, {
    y: `+=${amplitude}`,
    duration: 2.4 + Math.random() * 1.4,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
    delay: Math.random()
  });
  return listen(
    card,
    (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(card, { rotateY: px * 10, rotateX: -py * 10, duration: 0.4, ease: 'power2.out' });
    },
    () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'power3.out' })
  );
}
