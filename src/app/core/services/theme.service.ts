import { Injectable, signal } from '@angular/core';
import { readPreference, savePreference } from '../utils/storage';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>(readPreference<Theme>(STORAGE_KEY, ['light', 'dark'], 'dark'));

  constructor() {
    this.apply(this.theme());
  }

  isDark(): boolean {
    return this.theme() === 'dark';
  }

  toggle(): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    root.classList.add('theme-anim');
    this.theme.set(next);
    this.apply(next);
    savePreference(STORAGE_KEY, next);
    window.setTimeout(() => root.classList.remove('theme-anim'), 550);
  }

  private apply(theme: Theme): void {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
  }
}
