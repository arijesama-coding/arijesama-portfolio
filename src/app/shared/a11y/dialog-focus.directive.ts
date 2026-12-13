import { AfterViewInit, Directive, ElementRef, HostListener, OnDestroy, inject } from '@angular/core';

const FOCUSABLE = 'button, a[href], input, textarea, [tabindex]:not([tabindex="-1"])';

/** Moves focus into a dialog, keeps Tab inside it and restores focus on close. */
@Directive({ selector: '[appDialogFocus]', standalone: true })
export class DialogFocusDirective implements AfterViewInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly previous = document.activeElement as HTMLElement | null;

  ngAfterViewInit(): void {
    this.focusable()[0]?.focus({ preventScroll: true });
  }

  ngOnDestroy(): void {
    this.previous?.focus({ preventScroll: true });
  }

  @HostListener('keydown.tab', ['$event'])
  @HostListener('keydown.shift.tab', ['$event'])
  trapTab(event: Event): void {
    const items = this.focusable();
    if (!items.length) return;
    const backwards = (event as KeyboardEvent).shiftKey;
    const edge = backwards ? items[0] : items[items.length - 1];
    if (document.activeElement !== edge) return;
    event.preventDefault();
    items[backwards ? items.length - 1 : 0].focus();
  }

  private focusable(): HTMLElement[] {
    return Array.from(this.host.querySelectorAll<HTMLElement>(FOCUSABLE));
  }
}
