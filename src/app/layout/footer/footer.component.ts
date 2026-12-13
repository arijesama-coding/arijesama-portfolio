import { Component } from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';
import { LogoComponent } from '../../shared/logo/logo.component';
import { NAV_LINKS, SOCIAL_LINKS } from '../../data/links.data';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [LogoComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
  readonly navLinks = NAV_LINKS.filter((link) => !['#hero', '#stack'].includes(link.href));
  readonly socials = SOCIAL_LINKS;

  constructor(public i18n: I18nService) {}
}
