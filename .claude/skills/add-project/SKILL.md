---
name: add-project
description: Add, edit or remove a project on the portfolio's Projects section (a Markdown file in src/content/projects/).
---

# Add a project

1. Ask Nam for anything you don't know. Never invent details: missing facts stay as clearly marked `'Placeholder: ...'` text.
2. Create `src/content/projects/<slug>.md`. The slug becomes the link (`/projects/<slug>/`), so use short kebab-case.
3. Fill in the front matter. Required: `title`, `summary` (under ~100 characters: it's the help text on the breakdown screen, which shows two lines). Projects aren't split by role (technical, systems, level): a solo project shows every kind of design Nam did on it, so cover each in `highlights` and `tags`. Useful for design recruiters: `role`, `team`, `engine`, `platform`, `duration`, `goals` (design goals), `highlights` (what Nam personally designed), `challenge` (`problem` + `solution`), `process` (iterations and playtest findings), `docs` (`{ label, url }` links to design docs or spreadsheets), `code` (a short script excerpt, for technical design). Each fills a tab on the breakdown screen. Media: `cover`, `images` (`{ src, alt }`; the alt is also the caption, so say what it shows: map, greybox, beat chart), `video` (YouTube, Vimeo or a file in `public/`), `clip` (short muted loop), `github`, `links` (`{ label, url }`). The README has a full example.
4. Set `order` (lower comes first). Only one project should have `featured: true`.
5. Put images in `public/images/projects/` and videos in `public/videos/`, referenced as `/images/projects/<file>`.
6. Write the overview under the front matter: what the game is, the player experience Nam designed for, Nam's part in it, and the result. Plain, specific, written for recruiters hiring technical, systems and level designers.
7. Run `npm run check`. Schema errors show up in the build step.

To remove a project, delete its file and any images only it used. If it was `featured`, mark another one.
