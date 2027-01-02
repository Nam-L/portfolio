// @ts-check
import { test, expect } from '@playwright/test';
import { embedUrl } from '../src/lib/video.js';

const screens = ['./', './level-design/', './projects/', './about/', './experience/', './contact/'];

// Fail on any script error or any broken same-origin request (missing image, CSS, PDF...).
test.beforeEach(async ({ page }) => {
  const problems = [];
  page.on('pageerror', e => problems.push(`page error: ${e.message}`));
  page.on('console', m => {
    if (m.text().includes('Content Security Policy')) problems.push(`CSP: ${m.text()}`);
  });
  page.on('response', r => {
    if (r.url().startsWith('http://localhost') && r.status() >= 400) problems.push(`${r.status()} ${r.url()}`);
  });
  // Keep tests offline and deterministic: block third-party requests (fonts, video embeds).
  await page.route(url => !url.href.startsWith('http://localhost'), route => route.abort());
  page.problems = problems;
});

test.afterEach(async ({ page }) => {
  expect(page.problems, 'no script errors or broken local files').toEqual([]);
});

const projectIds = page => page.locator('.project-item').evaluateAll(as => as.map(a => a.dataset.id));

test('every screen loads with its title and the menu', async ({ page }) => {
  for (const url of screens) {
    await page.goto(url);
    await expect(page.locator('h1'), url).toHaveCount(1);
    await expect(page.locator('#site-nav a[href="/projects/"]'), url).toBeAttached();
  }
  await page.goto('./about/');
  await expect(page.locator('#roles')).toBeVisible();
  await page.getByRole('tab', { name: 'Skills' }).click();
  await expect(page.locator('#skills')).toBeVisible();
  await expect(page.locator('#roles')).toBeHidden();
});

test('the main menu leads with the design roles, each linking to its projects', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('main')).toContainText('Technical, Systems & Level Designer');
  for (const role of ['Technical design', 'Systems design', 'Level design']) {
    await expect(page.locator(`main a[href="/projects/#${role.toLowerCase().replace(' ', '-')}"]`)).toContainText(role);
  }
});

test('role-specific main menus lead with that role and link to its projects', async ({ page }) => {
  for (const [path, title] of [['level-design', 'Level Designer'], ['systems-design', 'Systems Designer'], ['technical-design', 'Technical Designer']]) {
    await page.goto(`./${path}/`);
    await expect(page.locator('main p').first()).toHaveText(title);
    await expect(page).toHaveTitle(`Nam Le — ${title}`);
    await expect(page.getByRole('link', { name: 'View my work' })).toHaveAttribute('href', `/projects/#${path}`);
    await expect(page.locator('main a.group').first()).toHaveAttribute('href', `/projects/#${path}`);
  }
});

test('discipline filters narrow the project list, and can be linked to', async ({ page }) => {
  await page.goto('./projects/#level-design');
  await page.evaluate(() => document.fonts.ready);
  const visible = page.locator('#project-list li:not([hidden])');
  await expect(page.locator('.filter-chip[aria-pressed="true"]')).toHaveAttribute('data-filter', 'level-design');
  const count = await visible.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) await expect(visible.nth(i)).toHaveAttribute('data-discipline', 'level-design');
  await page.locator('.filter-chip[data-filter=""]').click();
  await expect(visible).toHaveCount(await page.locator('#project-list li').count());
  await expect(page).toHaveURL(/\/projects\/$/);
});

test('a project breakdown splits into tabs that switch with clicks and arrow keys', async ({ page }) => {
  await page.goto('./projects/vr-game/');
  const tabs = page.locator('[role="tablist"] [role="tab"]');
  expect(await tabs.count()).toBeGreaterThan(1);
  await expect(page.locator('#panel-overview')).toBeVisible();
  await page.getByRole('tab', { name: 'Design' }).click();
  await expect(page.locator('#panel-design')).toBeVisible();
  await expect(page.locator('#panel-design')).toContainText('Design goals');
  await expect(page.locator('#panel-overview')).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Iteration' })).toBeFocused();
  await expect(page.locator('#panel-process')).toBeVisible();
});

test('the menu links every screen and marks the current one', async ({ page }) => {
  await page.goto('./');
  const hrefs = await page.locator('#site-nav a[href^="/"]:not([download])').evaluateAll(as => as.map(a => a.getAttribute('href')));
  expect(hrefs).toEqual(['/projects/', '/about/', '/experience/', '/contact/']);
  for (const href of hrefs) {
    await page.goto(`.${href}`);
    await expect(page.locator(`#site-nav a[href="${href}"]`)).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#site-nav [aria-current]')).toHaveCount(1);
  }
});

test('the site has a favicon, and every icon it links exists', async ({ page, request }) => {
  await page.goto('./');
  const hrefs = await page.locator('link[rel~="icon"], link[rel="apple-touch-icon"]').evaluateAll(ls => ls.map(l => l.getAttribute('href')));
  expect(hrefs).toContain('/favicon.ico');
  for (const href of hrefs) expect((await request.get(`.${href}`)).ok(), href).toBe(true);
});

test('CV download link resolves to a PDF', async ({ page, request }) => {
  await page.goto('./');
  const href = await page.locator('a[download]').first().getAttribute('href');
  const res = await request.get(href);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
});

test('every project has a breakdown screen and all its images exist', async ({ page, request }) => {
  await page.goto('./projects/');
  const ids = await projectIds(page);
  expect(ids.length).toBeGreaterThan(0);
  expect(new Set(ids).size, 'project ids are unique').toBe(ids.length);
  for (const id of ids) {
    const title = (await page.locator(`.project-item[data-id="${id}"] .menu-text`).textContent())?.trim();
    await page.locator(`.project-item[data-id="${id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/projects/${id}/$`));
    await expect(page.locator('h1')).toHaveText(title);
    const srcs = await page.locator('img[src], video[src]').evaluateAll(els => els.map(el => el.getAttribute('src')));
    for (const src of new Set(srcs)) expect((await request.get(src)).status(), src).toBe(200);
    await page.getByRole('link', { name: 'Back' }).click();
    await expect(page).toHaveURL(/\/projects\/$/);
  }
});

test('the project preview follows the cursor', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the preview window is a wide-screen feature');
  await page.goto('./projects/');
  const [, second] = await projectIds(page);
  await page.locator('.project-item').first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator(`.project-item[data-id="${second}"]`)).toBeFocused();
  await expect(page.locator(`.project-preview[data-preview="${second}"]`)).toBeVisible();
  await expect(page.locator('.project-preview:visible')).toHaveCount(1);
});

test('links to the old single-page site land on the right screen', async ({ page }) => {
  await page.goto('./projects/');
  const [first] = await projectIds(page);
  await page.goto(`./#project/${first}`);
  await expect(page).toHaveURL(new RegExp(`/projects/${first}/$`));
  await page.goto('./#experience');
  await expect(page).toHaveURL(/\/experience\/$/);
});

test('experience entries switch with clicks and arrow keys', async ({ page }) => {
  await page.goto('./experience/');
  const tabs = page.getByRole('tab');
  const count = await tabs.count();
  await expect(page.getByRole('tabpanel')).toHaveCount(1);
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'tab-1');
  await page.keyboard.press('End');
  await expect(tabs.nth(count - 1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('Modules');
});

test('Escape backs out of a screen', async ({ page }) => {
  await page.goto('./projects/');
  const [first] = await projectIds(page);
  await page.goto(`./projects/${first}/`);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/projects\/$/);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/$/);
});

test('video URLs become privacy-friendly embeds', () => {
  expect(embedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0');
  expect(embedUrl('https://youtu.be/dQw4w9WgXcQ')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0');
  expect(embedUrl('https://vimeo.com/76979871')).toBe('https://player.vimeo.com/video/76979871');
  expect(embedUrl('/videos/clip.mp4')).toBeNull();
});

test('contact form validates before sending', async ({ page }) => {
  await page.goto('./contact/');
  await page.locator('#contact-form button[type="submit"]').click();
  await expect(page.locator('#form-status')).toHaveAttribute('data-kind', 'error');
  await expect(page.locator('#cf-name')).toBeFocused();
  await page.keyboard.press('Escape'); // typing in the form: Escape must not leave the screen
  await expect(page).toHaveURL(/\/contact\/$/);
});

test('window colour cycles through the presets and is remembered across screens', async ({ page }) => {
  await page.goto('./');
  const html = page.locator('html');
  await expect(html).not.toHaveAttribute('data-mako-theme', /./);
  await page.locator('#colour-btn').click();
  await expect(html).toHaveAttribute('data-mako-theme', 'crimson');
  await expect(page.locator('#colour-name')).toHaveText('Crimson');
  await page.goto('./about/');
  await expect(html).toHaveAttribute('data-mako-theme', 'crimson');
});

test('arrow keys move through the menu', async ({ page }) => {
  await page.goto('./');
  const items = page.locator('#site-nav .mako-list-item');
  await items.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(items.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(items.last()).toBeFocused();
});

test('every screen fits a laptop window without page scrolling', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones scroll');
  for (const size of [{ width: 1366, height: 768 }, { width: 1280, height: 720 }]) {
    await page.setViewportSize(size);
    for (const url of screens) {
      await page.goto(url);
      const extra = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      expect(extra, `${url} at ${size.width}x${size.height}`).toBeLessThanOrEqual(0);
    }
  }
});

test('no horizontal overflow on common phone widths', async ({ page }) => {
  for (const width of [320, 360, 390, 768]) {
    await page.setViewportSize({ width, height: 800 });
    for (const url of screens) {
      await page.goto(url);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${url} overflows at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('narrow windows scale the 320px layout down instead of squashing or scrolling', async ({ page }) => {
  for (const width of [200, 260, 300]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('./projects/');
    const r = await page.evaluate(() => ({
      layout: document.body.offsetWidth,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      toggleRight: document.getElementById('nav-toggle').getBoundingClientRect().right,
      zoom: Number(document.documentElement.style.zoom)
    }));
    expect(r.layout, `layout width at ${width}px`).toBe(320);
    expect(r.zoom, `zoom at ${width}px`).toBeCloseTo(width / 320, 2);
    expect(r.overflow, `sideways scroll at ${width}px`).toBeLessThanOrEqual(0);
    expect(r.toggleRight * r.zoom, `menu button on screen at ${width}px`).toBeLessThanOrEqual(width);
    await page.locator('#nav-toggle').click();
    await expect(page.locator('#site-nav a[href="/contact/"]')).toBeInViewport();
  }
});

test('menu never overlaps the page at any width', async ({ page }) => {
  await page.goto('./projects/');
  for (let width = 320; width <= 1400; width += 10) {
    await page.setViewportSize({ width, height: 700 });
    const r = await page.evaluate(() => {
      const box = s => document.querySelector(s).getBoundingClientRect();
      const toggle = box('#nav-toggle');
      return {
        vw: document.documentElement.clientWidth, sidebar: toggle.width === 0,
        brandR: box('#nav-bar a[href="/"]').right, toggleL: toggle.left, toggleR: toggle.right,
        bar: box('#nav-bar > div').height, nav: box('#site-nav'), main: box('#main')
      };
    });
    const at = `at ${width}px`;
    if (r.sidebar) {
      // Wide screens: the command window sits beside the screen, fully visible
      expect(r.nav.left, `menu clear of content ${at}`).toBeGreaterThanOrEqual(r.main.right);
      expect(r.nav.right, `menu on screen ${at}`).toBeLessThanOrEqual(r.vw);
    } else {
      expect(r.toggleR, `menu button on screen ${at}`).toBeLessThanOrEqual(r.vw);
      expect(r.brandR, `brand clear of menu button ${at}`).toBeLessThanOrEqual(r.toggleL);
      expect(r.bar, `top bar on one line ${at}`).toBeLessThan(64);
    }
  }
});

test('phone menu: a Menu button on every screen, open to start with on the main menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('./');
  const nav = page.locator('#site-nav');
  const toggle = page.locator('#nav-toggle');
  await expect(nav).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.click();
  await expect(nav).toBeHidden();
  await page.goto('./about/');
  await expect(nav).toBeHidden();
  await toggle.click();
  await expect(nav).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape'); // closes the menu, stays on the screen
  await expect(nav).toBeHidden();
  await expect(page).toHaveURL(/\/about\/$/);
  await toggle.click();
  await nav.locator('a[href="/contact/"]').click();
  await expect(page).toHaveURL(/\/contact\/$/);
});

test('CRT filter toggles and is remembered across screens', async ({ page }) => {
  await page.goto('./');
  const html = page.locator('html');
  await expect(html).not.toHaveAttribute('data-crt');
  await page.locator('#crt-btn').click();
  await expect(html).toHaveAttribute('data-crt', '');
  await expect(page.locator('#crt-btn')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('./projects/');
  await expect(html).toHaveAttribute('data-crt', '');
  await expect(page.locator('#crt-state')).toHaveText('On');
  // The menu font swapping in moves the list, so let it load before aiming the click
  await page.evaluate(() => document.fonts.ready);
  // The overlay must not swallow clicks
  await page.locator('.project-item').first().click();
  await expect(page).toHaveURL(/\/projects\/.+\/$/);
});
