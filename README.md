# Portfolio

Nam Le's game development portfolio, live at [nam-le.dev](https://nam-le.dev). Built with [Astro](https://astro.build), [Tailwind CSS](https://tailwindcss.com) and [materia-ui](https://github.com/bruceblay/materia-ui)'s FF7-style menu CSS into a static site, deployed to GitHub Pages by `.github/workflows/deploy.yml`.

## Structure

```
├── src/
│   ├── content/projects/    # one Markdown file per project: edit these to change projects
│   ├── data/site.js         # contact links, about, skills, experience, education, showreel
│   ├── pages/               # one page per menu screen; projects/[id].astro is a project's breakdown
│   ├── layouts/Screen.astro # the screen shell: menu, keyboard controls, footer
│   ├── layouts/Base.astro   # <head>, fonts and Content-Security-Policy
│   ├── components/          # the command menu, screen titles, icons
│   ├── styles/global.css    # materia-ui import, colours, fonts, shared classes
│   └── content.config.js    # the fields a project can have
├── public/                  # copied as-is: CV PDF, project images, CNAME, boot.js
└── tests/site.spec.js       # Playwright tests
```

## Run locally

```sh
npm install
npm run dev      # http://localhost:4321, reloads on save
```

## Role links

The CV links the plain `nam-le.dev`, which pitches all three roles. For an application that asks for a portfolio link, use the one for that role: it's the same site with that role as the headline, its reasons first, and "View my work" opening the Projects screen on that discipline.

- `nam-le.dev/technical-design/`
- `nam-le.dev/systems-design/`
- `nam-le.dev/level-design/`

They're built from `roles` in `src/data/site.js`, so adding or renaming a role there changes them too.

## Projects

Each project is a Markdown file in `src/content/projects/`. Copy one to add a project and delete one to remove it. The file name is the project's link (`/projects/vr-game/`), `order` sets its place in the list, and the text under the front matter is the overview on its breakdown screen. `discipline` is one of Level design, Systems design, Technical design, Game jams (the list is in `src/content.config.js`); the Projects screen filters by it, and `/projects/#level-design` opens on one. Only `title`, `summary` and `discipline` are required. The breakdown screen splits into tabs (Overview, Design, Iteration, Docs); a tab only shows when its fields are filled in.

```md
---
title: My project
summary: Shown in the list and the preview.
order: 1
featured: true                 # the Projects screen opens with this one in the preview
discipline: Level design
status: Blockout               # badge in the list and preview: Blockout, Prototype, Jam build, Shipped...
year: '2025'
tags: [Unreal Engine, Level Design]
role: Level designer
team: Team of 4
engine: Unreal Engine 5
platform: PC
duration: 3 months
goals:                         # Design tab: what the player should feel or do
  - Teach the grapple before the first gap that needs it
highlights:                    # Overview tab, "My contribution": what you designed
  - Designed the layout and pacing of the second act
challenge:                     # Design tab: one design problem and how you solved it
  problem: Players missed the side path with the key.
  solution: Moved a light and a sightline onto it; every tester found it.
process:                       # Iteration tab: what playtesting showed and what changed
  - Paper map, then greybox
  - Playtest 1 - players got lost at the fork, so a landmark went in
docs:                          # Docs tab: design docs, balance spreadsheets, one-pagers
  - { label: Level one-pager, url: https://example.com/one-pager.pdf }
code:                          # Docs tab: a short script excerpt
  file: DoorTrigger.cs
  source: |
    void OnTriggerEnter(Collider other) { ... }
cover: /images/projects/my-project.jpg   # defaults to the first image
images:                        # alt is also the caption under each image
  - { src: /images/projects/my-project-2.jpg, alt: Greybox of the second act }
video: https://www.youtube.com/watch?v=VIDEO_ID   # YouTube, Vimeo or a file in public/
clip: /videos/my-project.mp4   # short muted loop that plays in the preview window
github: https://github.com/Nam-L/my-project
links:
  - { label: Play on itch.io, url: https://example.itch.io/my-project }
---

Write-up paragraphs go here.
```

Put images in `public/images/projects/`. Set `showreel` in `src/data/site.js` to a video link to show a showreel on the Projects screen.

## Contact form

Until `FORM_ENDPOINT` in `src/pages/contact.astro` is set (for example to a [Formspree](https://formspree.io) endpoint), sending opens the visitor's email app with the message filled in.

## Checks

`.github/workflows/ci.yml` runs on every push and pull request: a [gitleaks](https://github.com/gitleaks/gitleaks) secret scan, the build, HTML validation of every built page and the Playwright tests on desktop and mobile. The tests fail on any script error or missing file, and click through every screen, every project's breakdown, the experience list, the CV link and the contact form. They also check that each screen fits a 1280x720 window, nothing overflows on phones, the menu never overlaps the page from 320px to 1400px, arrow keys and Escape work, and narrower windows scale the page down.

```sh
npx playwright install chromium
npm run check
```

## Deploying

Merging to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes `dist/`. It needs **Settings → Pages → Source** set to **GitHub Actions**.

Pushing a `claude/*` branch runs `.github/workflows/auto-pr.yml`, which opens the pull request from the commit message so nothing else lands in its description. It needs **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests**.

If you add a video host or form service other than YouTube, Vimeo or Formspree, add its domain to the Content-Security-Policy in `src/layouts/Base.astro`.
