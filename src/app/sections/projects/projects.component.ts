import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  QueryList,
  ViewChildren,
  inject,
  signal,
} from '@angular/core';
import { DialogFocusDirective } from '../../shared/a11y/dialog-focus.directive';
import { lockScroll } from '../../core/utils/dom';
import { PROJECTS } from '../../data/projects.data';
import { ProjectItem } from '../../shared/models/portfolio.models';
import { I18nService } from '../../core/services/i18n.service';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [DialogFocusDirective],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent implements AfterViewInit, OnDestroy {
  items: ProjectItem[] = PROJECTS;

  /** i18n : exposé au template pour t() / pick() */
  public readonly i18n = inject(I18nService);

  @ViewChildren('stickyWrap') stickyRefs!: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('card') cardRefs!: QueryList<ElementRef<HTMLElement>>;

  private readonly mm = gsap.matchMedia();

  /** Galerie d'images (modale) */
  protected readonly selectedProject = signal<ProjectItem | null>(null);
  protected readonly activeImageIndex = signal(0);

  /** Panneau "See more details" (Impact → Objective → Features → Role) */
  protected readonly selectedDetailsProject = signal<ProjectItem | null>(null);

  private touchStartX = 0;
  private touchDeltaX = 0;

  /**
   * True si le lien vers le case study est réellement exploitable
   * (non vide, non `#`, non undefined). Sinon le projet est considéré
   * comme privé : on affiche un cadenas au lieu d'un lien cliquable.
   */
  protected hasValidLink(p: ProjectItem): boolean {
    const link = p.link?.trim();
    return !!link && link !== '#';
  }

  /**
   * Each card's sticky wrapper rests a bit lower than the one before it,
   * so as they stack you can still see a strip of every earlier card
   * peeking out above the active one.
   */
  stickyTop(i: number): string {
    return `min(calc(5.5rem + ${i * 26}px), 22vh)`;
  }

  /** Ouvre la galerie d'images du projet (première image = index 0) */
  protected openGallery(project: ProjectItem, event?: Event): void {
    event?.stopPropagation();
    if (!project.images.length) return;
    this.selectedProject.set(project);
    this.activeImageIndex.set(0);
    lockScroll(true);
  }

  protected closeGallery(): void {
    this.selectedProject.set(null);
    this.activeImageIndex.set(0);
    lockScroll(false);
  }

  protected nextImage(): void {
    this.stepImage(1);
  }

  protected prevImage(): void {
    this.stepImage(-1);
  }

  protected goToImage(index: number): void {
    this.activeImageIndex.set(index);
  }

  private stepImage(step: 1 | -1): void {
    const total = this.selectedProject()?.images.length;
    if (!total) return;
    this.activeImageIndex.update((i) => (i + step + total) % total);
  }

  /** Ouvre le panneau de détails (Impact → Objective → Features → Role). */
  protected openDetails(project: ProjectItem, event?: Event): void {
    event?.stopPropagation();
    this.selectedDetailsProject.set(project);
    lockScroll(true);
  }

  protected closeDetails(): void {
    this.selectedDetailsProject.set(null);
    lockScroll(false);
  }

  @HostListener('document:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (this.selectedDetailsProject()) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.closeDetails();
      }
      return;
    }

    if (!this.selectedProject()) return;

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        this.closeGallery();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        this.prevImage();
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.nextImage();
        break;
    }
  }

  protected onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.touches[0].clientX;
    this.touchDeltaX = 0;
  }

  protected onTouchMove(event: TouchEvent): void {
    this.touchDeltaX = event.touches[0].clientX - this.touchStartX;
  }

  protected onTouchEnd(): void {
    const swipeThreshold = 40;
    if (this.touchDeltaX > swipeThreshold) {
      this.prevImage();
    } else if (this.touchDeltaX < -swipeThreshold) {
      this.nextImage();
    }
    this.touchDeltaX = 0;
  }

  ngAfterViewInit(): void {
    const wraps = this.stickyRefs.toArray().map(r => r.nativeElement);
    const cards = this.cardRefs.toArray().map(r => r.nativeElement);
    if (!cards.length) return;

    const total = cards.length;

    this.mm.add('(prefers-reduced-motion: no-preference)', () => {
      cards.forEach((card, i) => {
        const targetScale = 1 - (total - 1 - i) * 0.03;

        gsap.fromTo(
          card,
          { scale: 1 },
          {
            scale: targetScale,
            ease: 'none',
            scrollTrigger: {
              trigger: wraps[i] ?? card,
              start: 'top bottom',
              end: 'top top',
              scrub: true
            }
          }
        );
      });
    });
  }

  ngOnDestroy(): void {
    this.mm.revert();
    lockScroll(false);
  }
}
