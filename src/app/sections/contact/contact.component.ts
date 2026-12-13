import { Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import emailjs from '@emailjs/browser';

import { I18nService } from '../../core/services/i18n.service';
import { environments } from '../../../environments/environment';
import { SOCIAL_LINKS } from '../../data/links.data';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_NAME_LENGTH = 2;
const MIN_MESSAGE_LENGTH = 20;
const NOTIFICATION_MS = 5000;

type NotificationType = 'success' | 'error';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss'
})
export class ContactComponent implements OnDestroy {
  readonly socials = SOCIAL_LINKS;

  name = '';
  email = '';
  project = '';
  message = '';

  isLoading = false;
  hasError = false;
  /** Translation keys, so that messages follow the active language. */
  statusKey = '';
  notification: { type: NotificationType; key: string } | null = null;
  private notificationTimeout?: ReturnType<typeof setTimeout>;

  constructor(public i18n: I18nService) {}

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.isLoading) return;

    const name = this.name.trim();
    const email = this.email.trim();
    const project = this.project.trim();
    const message = this.message.trim();

    if (name.length < MIN_NAME_LENGTH || !EMAIL_REGEX.test(email) || message.length < MIN_MESSAGE_LENGTH) {
      this.report('error', 'contact.statusEmpty');
      return;
    }

    this.isLoading = true;
    this.hasError = false;
    this.statusKey = 'contact.statusOpening';

    try {
      await emailjs.send(
        environments.EMAILJS_SERVICE_ID,
        environments.EMAILJS_TEMPLATE_ID,
        {
          name: project ? `${name} (${project})` : name,
          email,
          contact: '—',
          subject: project || this.i18n.t('contact.subjectPrefix') + name,
          message
        },
        environments.EMAILJS_PUBLIC_KEY
      );
      this.report('success', 'contact.statusSent');
      this.resetForm();
    } catch (error) {
      console.error('EmailJS error:', error);
      this.report('error', 'contact.error');
    } finally {
      this.isLoading = false;
    }
  }

  dismissNotification(): void {
    clearTimeout(this.notificationTimeout);
    this.notification = null;
  }

  ngOnDestroy(): void {
    clearTimeout(this.notificationTimeout);
  }

  private report(type: NotificationType, key: string): void {
    this.hasError = type === 'error';
    this.statusKey = key;
    this.dismissNotification();
    this.notification = { type, key };
    this.notificationTimeout = setTimeout(() => (this.notification = null), NOTIFICATION_MS);
  }

  private resetForm(): void {
    this.name = '';
    this.email = '';
    this.project = '';
    this.message = '';
  }
}
