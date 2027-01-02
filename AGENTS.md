# AGENTS.md

Instructions for AI coding agents working on this repo. Humans: see [README.md](README.md).

## What this is

Nam Le's game development portfolio, live at [nam-le.dev](https://nam-le.dev). A static [Astro](https://astro.build) 7 site styled with [Tailwind CSS](https://tailwindcss.com) 4 and the CSS half of [materia-ui](https://github.com/bruceblay/materia-ui) (`@bruceblay/materia-ui-css`, FF7-style menu windows), deployed to GitHub Pages.

The audience is **game studio recruiters and design leads** hiring **technical, systems and level designers**. Nam has moved away from programming roles: frame the coding background as the technical side of design (scripting, tooling, debugging, testing), never as a bid for programmer jobs. Projects lead with design thinking (goals, iteration, playtesting, docs) over code. Projects aren't split by role: most are solo, so each one shows every kind of design Nam did on it, and the Projects screen lists them all together. Write every word for them.

## Layout

| Path | What it holds |
| --- | --- |
| `src/content/projects/*.md` | One Markdown file per project (front matter + write-up) |
| `src/content.config.js` | The project schema |
| `src/data/site.js` | All other page text: contact links, the three target `roles`, stats, about, skills, experience, education, showreel |
| `src/pages/` | One page per menu screen: `index.astro` (main menu, from `components/MainMenu.astro`), `[role].astro` (the role-specific main menus `/technical-design/`, `/systems-design/`, `/level-design/`, one per entry in `roles`), `projects/index.astro` (list + preview), `projects/[id].astro` (a project's breakdown), `about.astro`, `experience.astro`, `contact.astro` |
| `src/layouts/Screen.astro` | The screen shell: command menu on the right, tabs (`role="tablist"`), arrow-key lists, Escape to go back, footer credits |
| `src/components/` | `Header.astro` (the command menu), `Section.astro` (a screen's title, help and Back windows), `Icon.astro` |
| `src/layouts/Base.astro` | `<head>`, fonts and the Content-Security-Policy |
| `src/styles/global.css` | Imports materia-ui into the `components` layer; colours, fonts and shared classes (`.win`, `.btn`, `.label`, `.menu-text`, `.specs`) |
| `public/` | Copied as-is: CV PDF, project images, favicons (`favicon.svg` is the source; `favicon.ico` and `apple-touch-icon.png` are renders of it), `CNAME`, `boot.js` |
| `tests/site.spec.js` | Playwright tests |

## Commands

```sh
npm install
npm run dev       # http://localhost:4321, reloads on save
npm run build     # static site into dist/
npm run preview   # serve dist/
npm run check     # build + html-validate + Playwright, the same as CI
```

Playwright needs Chromium (`npx playwright install chromium`; in cloud sandboxes set `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` instead). Run `npm run check` before every push.

## Common tasks

- **Add or remove a project:** add or delete a file in `src/content/projects/`. Only `title` and `summary` are required; the full field list is in the README and `src/content.config.js`. See `.claude/skills/add-project/SKILL.md`.
- **Change page text** (about, skills, experience, stats, contact links, showreel, status): edit `src/data/site.js`, not the pages.
- **Add an embed or form host:** add its domain to the CSP in `src/layouts/Base.astro`, or it will be blocked.

## Rules

- **Never commit secrets or personal info** beyond the intended public contact details (email, GitHub, LinkedIn). No phone numbers, home address, API keys or tokens. CI runs a gitleaks scan. Nam's original CV contains a phone number and must never be committed.
- **Keep experience wording honest.** Nam's background is writing code in test automation and CI/CD (Software Developer in Test). Never describe it as general "software engineering", and never invent engines, skills or projects Nam hasn't stated.
- **Design: FF7-style menus, still easy to scan.** Each menu item is its own screen (page) of materia-ui windows (`mako-window`), the menu is a command list with the hand cursor, the Colour option picks the window colour, and the CRT option (off by default) lays scanlines over the page. On wide screens every screen fits the window without page scrolling (tested at 1280x720); a window with more to read scrolls inside itself. Menu labels, titles and short labels use the Reactor7 menu font; paragraphs stay in Inter so recruiters can read them. Keep plain screen names (Projects, About, Experience, Contact), a Back button on every screen, and don't add sounds or effects that get in the way. The footer credits materia-ui and the Reactor7 font (CC BY-NC-SA 3.0): keep the credit.
- **Keep code compact.** Small diffs, no new dependencies or abstractions unless needed.
- **Keep paths relative to the site root** (`/images/...`) and make sure the layout works from 320px wide.
- **Placeholders are expected.** Projects, the CV PDF and the form endpoint are placeholders Nam will fill in; don't flag them.

## Git and pull requests

- Work on a `claude/*` branch and push it. `.github/workflows/auto-pr.yml` opens the PR from the last commit message, so write the subject as the PR title and the body as **Before:** / **After:** / **How:** paragraphs.
- **No Claude session or chat links** (`claude.ai/code/...`) in commit messages or PR descriptions. A `Co-Authored-By` trailer is fine.
- CI (`.github/workflows/ci.yml`, check name `check`) must pass. PRs squash-merge automatically once `check` is green; there is no manual review step. Merging to `main` deploys via `.github/workflows/deploy.yml`.
