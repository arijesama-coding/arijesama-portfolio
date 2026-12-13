# arijesama.dev — Angular Portfolio

Single-page portfolio built with **Angular 19 (standalone components)**, FR/EN, light and dark themes.

## Technologies

- Three.js r128 (hero scene), GSAP + ScrollTrigger (animations)
- Lucide icons (bundled), Font Awesome, Devicon 2.17.0 (CDN)
- EmailJS for the contact form (no backend)

## Architecture

```
src/app/
├── core/        services, three (scene objects), animations, i18n, utils
├── layout/      Loader, Navbar, Footer
├── sections/    one folder per page section
├── shared/      models, logo, dialog focus directive
└── data/        typed content (projects, stack, links…)
```

`featured-project`, `services` and `cta` are kept but not displayed. To enable one,
import it in `app.component.ts` and add its tag in `app.component.html`.

## Run and build

```bash
npm ci
npm start        # http://localhost:4200
npm run build    # needs internet access (Google Fonts are inlined)
```

No automated tests are set up yet.

## EmailJS

The IDs in `src/environments/environment.ts` are public by design. Restrict the allowed
domains in the EmailJS dashboard to limit abuse.
