import { Injectable, signal } from '@angular/core';
import { Lang, LocalizedText } from '../../shared/models/portfolio.models';
import { TRANSLATIONS } from '../i18n/translations';
import { readPreference, savePreference } from '../utils/storage';

const STORAGE_KEY = 'lang';
const DEFAULT_LANG: Lang = 'fr';

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(readPreference<Lang>(STORAGE_KEY, ['fr', 'en'], DEFAULT_LANG));

  constructor() {
    document.documentElement.setAttribute('lang', this.lang());
  }

  set(lang: Lang): void {
    this.lang.set(lang);
    document.documentElement.setAttribute('lang', lang);
    savePreference(STORAGE_KEY, lang);
  }

  toggle(): void {
    this.set(this.lang() === 'fr' ? 'en' : 'fr');
  }

  /** Translate a dictionary key. Reactive: templates re-evaluate when lang() changes. */
  t(key: string): string {
    const dict = TRANSLATIONS[this.lang()];
    return dict[key] ?? TRANSLATIONS[DEFAULT_LANG][key] ?? key;
  }

  /** Pick the active language out of a localized data value. */
  pick(text: LocalizedText): string {
    return text[this.lang()];
  }
}
