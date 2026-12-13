import { Component } from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';
import { LogoComponent } from '../../shared/logo/logo.component';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [LogoComponent],
  templateUrl: './loader.component.html',
  styleUrl: './loader.component.scss'
})
export class LoaderComponent {
  constructor(public i18n: I18nService) {}
}
