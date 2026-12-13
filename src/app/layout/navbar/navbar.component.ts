import { Component, OnDestroy, signal } from '@angular/core';
import { ThemeService } from '../../core/services/theme.service';
import { I18nService } from '../../core/services/i18n.service';
import { LogoComponent } from '../../shared/logo/logo.component';
import { NAV_LINKS } from '../../data/links.data';
import { lockScroll } from '../../core/utils/dom';
import { Lang } from '../../shared/models/portfolio.models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [LogoComponent],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements OnDestroy {
  readonly links = NAV_LINKS;
  menuOpen = false;
  readonly spinning = signal(false);
  private spinTimer?: ReturnType<typeof setTimeout>;

  constructor(
    public theme: ThemeService,
    public i18n: I18nService
  ) {}

  toggleMenu(): void {
    this.setMenu(!this.menuOpen);
  }

  closeMenu(): void {
    this.setMenu(false);
  }

  toggleTheme(): void {
    this.theme.toggle();
    this.spinLogo();
  }

  setLang(lang: Lang): void {
    if (this.i18n.lang() === lang) return;
    this.i18n.set(lang);
    this.spinLogo();
  }

  private spinLogo(): void {
    clearTimeout(this.spinTimer);
    this.spinning.set(false);
    requestAnimationFrame(() => this.spinning.set(true));
    this.spinTimer = setTimeout(() => this.spinning.set(false), 950);
  }

  ngOnDestroy(): void {
    lockScroll(false);
    clearTimeout(this.spinTimer);
  }

  private setMenu(open: boolean): void {
    this.menuOpen = open;
    lockScroll(open);
  }
}
