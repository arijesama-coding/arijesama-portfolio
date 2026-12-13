import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { createIcons, ArrowDownRight, ArrowUpRight, CalendarCheck, CalendarPlus, Images, Mail, MapPin } from 'lucide';

import { LoaderComponent } from './layout/loader/loader.component';
import { NavbarComponent } from './layout/navbar/navbar.component';
import { FooterComponent } from './layout/footer/footer.component';
import { HeroComponent } from './sections/hero/hero.component';
import { AboutComponent } from './sections/about/about.component';
import { StackComponent } from './sections/stack/stack.component';
import { ProjectsComponent } from './sections/projects/projects.component';
import { ExperienceComponent } from './sections/experience/experience.component';
import { StatsComponent } from './sections/stats/stats.component';
import { ShowroomComponent } from './sections/showroom/showroom.component';
import { WhyUsComponent } from './sections/why-us/why-us.component';
import { TestimonialComponent } from './sections/testimonial/testimonial.component';
import { ContactComponent } from './sections/contact/contact.component';
import { LoaderService } from './core/services/loader.service';
import { CursorService } from './core/services/cursor.service';
import { ScrollAnimationsService } from './core/services/scroll-animations.service';

/** Only the icons used by the templates, so the bundle stays small. */
const ICONS = { ArrowDownRight, ArrowUpRight, CalendarCheck, CalendarPlus, Images, Mail, MapPin };

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    LoaderComponent,
    NavbarComponent,
    FooterComponent,
    HeroComponent,
    AboutComponent,
    StackComponent,
    ProjectsComponent,
    ExperienceComponent,
    StatsComponent,
    ShowroomComponent,
    WhyUsComponent,
    TestimonialComponent,
    ContactComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements AfterViewInit, OnDestroy {
  private sub?: Subscription;
  private readonly onResize = () => this.scrollAnim.refresh();

  constructor(
    private loader: LoaderService,
    private cursor: CursorService,
    private scrollAnim: ScrollAnimationsService
  ) {}

  ngAfterViewInit(): void {
    createIcons({ icons: ICONS });
    this.cursor.init();

    this.sub = this.loader.onComplete.subscribe(() => {
      this.scrollAnim.playHeroIntro();
      setTimeout(() => this.scrollAnim.init(), 50);
    });

    this.loader.start();
    window.addEventListener('resize', this.onResize);
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.onResize);
    this.sub?.unsubscribe();
  }
}
