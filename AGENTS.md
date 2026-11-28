# AGENTS.md

Everything an agent needs before changing this site. Read it first, and update it when the facts or the structure change.

## What this is

A single-page personal portfolio for **Misfar Siddeek**. Visitors are recruiters and possible clients; the goal is that they get in touch.

## Owner's rules

- Plain HTML5, Tailwind CSS, vanilla JavaScript (ES6+) and PHP. **No Node, React, Next.js or framework project in this folder.**
- Tailwind utilities first. Use `assets/css/styles.css` only for what utilities cannot do.
- The header stays in normal document flow: **not sticky, not floating**, and no floating buttons.
- Native smooth scrolling (`scroll-behavior: smooth` and `window.scrollTo`).
- **Do not run `git commit` or `git push`.**
- Lightweight, responsive, accessible. Content must be readable with JavaScript off, and motion must respect `prefers-reduced-motion`.
- Look: vintage. Show the owner's image half length as a **hand-drawn pencil sketch**, with no frame, shape or stars around it. The face must stay clear and **the image must never be stretched** (keep `width: auto; height: auto` with max limits). The owner has rejected: a scribbly cross-hatched drawing, a too-dark banner, a maroon banner, a navy banner, a pale duck-egg banner, a framed arch portrait and a coloured cartoon-style portrait.
- The name is set in cursive (logo, banner, closing signature). The banner name writes itself on load; the big angled signature in the footer writes itself when scrolled to.
- Content structure follows the style of vjranga.com (structure only, never its text).

## Files

| Path | Role |
| --- | --- |
| `index.html` | The whole page |
| `send-email.php` | Contact form endpoint (stays at the root) |
| `assets/css/styles.css` | Colour and font tokens, vintage details, animation |
| `assets/css/tailwind.input.css` | Tailwind source |
| `assets/css/tailwind.css` | **Generated. Never edit by hand.** |
| `assets/js/script.js` | Project filters, card, timeline and star animation, count-up figures (`.stat`, whole number plus optional suffix), menu, scrolling, form |
| `assets/img/misfar-siddeek-pencil.webp` | Portrait on the page (860 × 1273, transparent): drawn stroke by stroke from the photo, locally |
| `assets/img/favicon.svg` | Favicon: a `</>` code mark. `favicon-32.png` and `apple-touch-icon.png` are rendered from it; redo them if it changes |
| `assets/img/misfar-siddeek-ink.webp` | Earlier ink-and-wash version (unused, rejected) |
| `assets/img/misfar-siddeek-sketch.jpg` | Earlier pencil sketch (unused) |
| `assets/img/misfar-siddeek.jpg` | Same half-length crop as a photo (unused) |
| `assets/img/misfar-siddeek-original.jpeg` | Full photo (unused; has a Gemini watermark in one corner) |
| `.hallmark/` | Design log and screenshots. Do not deploy. |

## Run, build, check

```sh
php -S localhost:8000
```

After adding any Tailwind class that is not already used, rebuild with the standalone Tailwind CLI v4 (binary from the tailwindcss GitHub releases):

```sh
./tailwindcss -i assets/css/tailwind.input.css -o assets/css/tailwind.css --minify
```

Test the form without sending mail:

```sh
php -d sendmail_path="tee /tmp/portfolio-mail.eml >/dev/null" -S localhost:8000
```

Before calling a change done, check widths 320, 375, 408, 768, 1000 and 1440 px: no sideways scroll, "Send a message" visible on the first screen on phones, no console errors.

## Page order and anchors

`#top` header, banner, `#about`, `#services`, `#experience` (contains `#education`), `#projects`, `#results`, `#skills`, `#contact`, footer. Rows in `#results` link to `#third-space` and `#omobio`. Menu order matches page order.

## Design system

- Based on Hallmark's "Vellum" theme: parchment page, umber ink, burnt-sienna accent (links, hover, focus, dates and category labels; **no blue anywhere**, the owner rejected it; **primary buttons are ink**, as is the pressed filter tab). The banner is **light toned kraft paper** (`--color-banner*`) with dark ink text, ink buttons and an ink focus ring. The footer is deep walnut (`--color-field`) with gilt.
- Script font: Pinyon Script (`--font-script`), for the owner's name only.
- Fonts: Grenze Gotisch (`h1`, `h2`, figures; never below 30px, and do not start a heading with a capital I), Hanken Grotesk (everything else).
- All colours are tokens in `:root` in `styles.css`. Do not put literal colours in markup or rules. The footer colour is `--color-field` plus `--color-line-field`.
- Corners 2px, printer's double rules, no drop shadows.
- Experience and education share the `.trail` timeline (one rail, a diamond per entry, entries rise in one by one). Below 64rem the rail is left of the whole entry; above it, it sits between the company and role columns.
- Neighbouring sections on the same plain background (services and experience, results and skills) halve their facing padding so the gap equals one section space.
- No all-capitals labels, no eyebrow labels above headings, no emoji icons.
- Phones and tablets (below 64rem): banner is one centred column, portrait first, menu behind a button. Keep "Send a message" visible on the first screen, and the logo and Menu button on one line at 320px.

## Accessibility (required: WCAG 2.2 AA)

The owner requires it. Keep: skip link, landmarks, one `h1` and ordered headings, a visible focus ring on every control, labelled form fields with text errors and a live status, "(opens in a new tab)" hidden text on `target="_blank"` links, 44px controls, reflow at 320px, text-spacing tolerance, reduced-motion support, meaningful `alt`. Check contrast for any new colour pair (4.5:1 text, 3:1 large text and control edges). Run axe-core after changes. An axe pass is not full conformance: screen-reader testing has not been done.

## Adding a project

Copy one `<li class="project">` block inside `#project-list` in `index.html` and edit it:

```html
<li class="project" data-category="personal">
  <h3 class="text-xl">Project name</h3>
  <p class="mt-1 text-sm text-muted">Stack, client or type</p>
  <p class="mt-3 text-ink-2">One or two sentences on what it does.</p>
  <p class="mt-auto pt-4 text-sm text-accent">Personal works</p>
</li>
```

**Each project has exactly one category**, so no card repeats across tabs. Merge near-identical work into one card instead of adding another. The last line of the card shows the category name:

| Key | Name shown |
| --- | --- |
| `personal` | Personal works |
| `client` | Client work |
| `company` | Company systems |
| `ai` | AI and tooling |

Filter counts and the "Projects and systems" figure update from the cards. Also update the static numbers in the HTML so they are right without JavaScript. The unfiltered view shows the first 9 cards (`FIRST_VIEW` in `script.js`) behind a "Show all" button. A new category needs a filter button in `index.html` as well.

## Content rules

- **Never invent** metrics, clients, testimonials, features, links or dates. If a fact is missing, ask the owner.
- Do not name the client or internal project name behind the CMS or ChequeHive.
- Client work (Sitback and others) is listed by name; confirm with the owner before adding more client detail.

## Profile

- Misfar Siddeek, Senior Software Engineer and full-stack developer: React.js, TypeScript, JavaScript, Node.js, PHP, RESTful web API design (the banner lists all of these). "7+ years" is the owner's wording (earliest role starts March 2017).
- Minuwangoda, Sri Lanka
- Phone +94 76 185 0206, WhatsApp https://wa.me/94761850206
- Email asmmisfar@gmail.com
- LinkedIn https://www.linkedin.com/in/mohamed-misfar/

Summary: experienced in architecting scalable enterprise applications and responsive frontends; RESTful API design, state management, WCAG accessibility, multimodal conversational AI and real-time systems; agentic coding workflows (Claude Code, Cursor, Codex, OpenCode, Gemini), custom agents and prompt engineering; database performance; Agile, Scrum and Waterfall.

## Skills

- Languages: TypeScript, JavaScript, PHP, Python, HTML, CSS
- Frontend and UI: React.js, Next.js, Tailwind CSS, Material-UI, Bootstrap, Twig, jQuery, WCAG compliance
- Backend and APIs: Node.js, NestJS, FastAPI, Laravel, CodeIgniter, Drupal, RESTful web APIs, MVC
- Databases and ORM: PostgreSQL, MySQL, MongoDB, Prisma
- State: Redux, Zustand
- Cloud, DevOps, tools: AWS, Docker, Git, GitLab, Bitbucket, Postman, Nx, Turbo
- AI: Claude Code, Codex, OpenCode, Cursor, Gemini, prompt engineering, custom agents, task delegation, RAG vector workflows, MCP, Pipecat
- Methods: Agile, Scrum, Waterfall
- Spoken: English (fluent), Tamil (native), Sinhala (fluent)

## Experience

1. **Dijital Team**, Senior Software Engineer, Colombo, Jan 2026 to present. Client: Sitback Solutions (Sydney), Senior Frontend Engineer, Jan 2026 to Oct 2026:
   - Captain Starlight (Starlight Children's Foundation): WCAG-compliant Next.js and Tailwind frontend; real-time chat, live shows, games, Sanity CMS.
   - Western Sydney International Airport: React.js and Tailwind frontend; MappedIn, Car Rentals and Flight Status APIs; Drupal backend contributions.
   - Umbraco Accelerator (.NET/Umbraco) components; frontend work for Dynamoney (SME finance) and National Disability Services.
   - AI Research Paper POC: React/TypeScript with Claude Code agents, Semantic Scholar graphs and citations, RAG chat.
   - DataLayer Inspector: Next.js, Prisma, PostgreSQL; Excel reports; Confluence docs through an AI agent.
   - WCAG Analyzer MCP: research and planning only.
2. **CDAZZDEV**, Senior Full-Stack Software Engineer, Mathugama, Apr 2025 to Jul 2025. Physician AI: Next.js, FastAPI, Pipecat, speech-to-text and text-to-speech, custom RTVC client.
3. **Third Space Global (Pvt) Ltd**, Software Engineer (2022 to 2024), Senior (2024 to 2025), Colombo, Aug 2022 to Mar 2025. Session Issue Management System (NestJS, React; 80% better issue resolution); HRIS recruitment and invoicing (40% faster manual processing); Academic QA tracking (98% monitoring accuracy); Capacity Management (50% fewer scheduling conflicts).
4. **Omobio (Pvt) Ltd**, Associate Software Engineer, Colombo, Aug 2021 to Aug 2022. Dialog.lk (Dialog Axiata): e-commerce features (20% conversion lift), Twig and GA360 tracking (50% better marketing insights).
5. **TeqGeeks (Pvt) Ltd**, Software Developer, Thihariya, Nov 2019 to Aug 2021. Maldives travel and tourism systems, e-commerce and portfolio sites, backend APIs (50% faster queries).
6. **Aayus Solutions (Pvt) Ltd**, Web Developer, Thihariya, Mar 2017 to Nov 2019. Maldives travel booking, e-commerce (40% sales increase), SEO portfolio sites (60% traffic and visibility).

## Education

- University of Colombo: Masters in Computer Science (reading), 2025 to 2028
- University of Colombo: Bachelor of Information Technology, 2017 to 2022
- OpenArc Campus: Diploma in Industrial Software Development, 2016 to 2017

## Personal works

The owner described these. Where only a name was given, keep the text general until they supply details.

- **Clinic booking system** (website and admin panel): patients book a chosen doctor in a chosen time slot online; clinical institutions manage branches, reservations and internal operations. Stack not given.
- **Doctor booking website and app**: the same kind of functions for an individual doctor's own practice. Stack not given.
- **Customizable headless CMS** (known from its code, idea only): Laravel API, Next.js admin and frontends, PostgreSQL; visual page builder with nested blocks, form builder with submissions manager, role-based permissions with per-module switches.
- **ChequeHive** (known from its code): Laravel, Blade, Alpine.js, MySQL; incoming and outgoing post-dated cheques, pending / deposited / cleared / bounced, weekly dashboard, reports, endorsements, banks, cheque printing.
- **Internal office ERP** (web app): projects, payments for internal work, payments to employees. Stack not given.
- **Hotel and restaurant management systems** (one card), **point of sale systems**: names only.
- **E-commerce**: websites, admin panels, custom builds.
- **Portfolio websites**: several.
- **Travel**: much of the past work follows travel business models (see TeqGeeks and Aayus).

The owner no longer has the code for most of these on their laptop, and plans to add more projects later.

## Still missing (ask, do not invent)

Live project links, screenshots, GitHub profile, testimonials, blog posts, availability status, features and stacks for the name-only personal works, and what was built for Dynamoney and NDS.

## Contact form

`script.js` posts to `send-email.php`, which returns `{success, message, errors?}`. Limits: name 2 to 100, email up to 254, subject 3 to 150, message 10 to 5000. Honeypot field `hp_check`. Keep client and server limits in step. Header injection protection and plain-text mail must stay.

Before going live: set `MAIL_FROM` to a mailbox on the real domain, check SPF and DKIM, send a real test. There is no rate limit yet. Deploy `index.html`, `send-email.php` and `assets/` (the original photo and Tailwind source can be left out).
