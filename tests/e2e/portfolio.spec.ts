import { expect, test } from '@playwright/test';

import { pages, routes } from './page-inventory';


for (const pageCase of pages) {
  test(`${pageCase.path} renders as a complete page`, async ({ page }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    const foreignRequests: string[] = [];
    const siteOrigin = new URL(
      test.info().project.use.baseURL ?? 'http://127.0.0.1',
    ).origin;

    page.on('pageerror', (error) => pageErrors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('request', (request) => {
      if (new URL(request.url()).origin !== siteOrigin) foreignRequests.push(request.url());
    });

    const response = await page.goto(pageCase.path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(pageCase.title);
    await expect(
      page.getByRole('heading', { level: 1, name: pageCase.heading, exact: true }),
    ).toBeVisible();
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Juliet Edjere A.', exact: true })).toHaveAttribute('href', '/');
    await expect(page.locator('main :is(.chapter-no, .kicker)')).toHaveCount(0);
    await expect(page.locator('.chapter-head:not(:has(> h2:first-child))')).toHaveCount(0);
    if (pageCase.path !== '/') {
      await expect(page.locator('.page-head > h1:first-child')).toBeVisible();
    }
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBe(`https://julietedjere.com${pageCase.path}`);

    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      pageCase.description,
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      pageCase.title,
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      pageCase.description,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      'content',
      `https://julietedjere.com${pageCase.path}`,
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );

    const nav = page.getByRole('navigation', { name: 'Main' });
    const labels = { work: 'Work', about: 'About', resources: 'Resources' } as const;
    const expectedCurrent =
      pageCase.current === 'work' && pageCase.path.startsWith('/case-') ? 'true' : 'page';
    for (const key of ['work', 'about', 'resources'] as const) {
      const link = nav.getByRole('link', { name: labels[key], exact: true });
      if (pageCase.current === key) {
        await expect(link).toHaveAttribute('aria-current', expectedCurrent);
      } else {
        await expect(link).not.toHaveAttribute('aria-current');
      }
    }

    await expect(page.locator('form')).toHaveCount(0);
    await expect(page.locator('img')).toHaveCount(pageCase.images);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
    // Only same-origin assets load. External links are navigations, not requests.
    expect(foreignRequests).toEqual([]);
  });
}

test('titles and descriptions are unique', async ({ page }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const pageCase of pages) {
    await page.goto(pageCase.path);
    const title = await page.title();
    const description = await page
      .locator('meta[name="description"]')
      .getAttribute('content');

    expect(title).toBe(pageCase.title);
    expect(description?.trim().length ?? 0).toBeGreaterThan(20);
    titles.add(title);
    descriptions.add(description ?? '');
  }

  expect(titles.size).toBe(pages.length);
  expect(descriptions.size).toBe(pages.length);
});

test('the social card is declared and served', async ({ page, request }) => {
  await page.goto('/');
  const imageUrl = 'https://julietedjere.com/images/og-card.jpg';
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', imageUrl);
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
    'content',
    '1200',
  );
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute(
    'content',
    '630',
  );
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    'content',
    'Juliet Edjere A., operations, data and legal technology',
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', imageUrl);
  await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute(
    'content',
    'Juliet Edjere A., operations, data and legal technology',
  );

  const dimensions = await page.evaluate(async () => {
    const image = new Image();
    image.src = '/images/og-card.jpg';
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  });
  expect(dimensions).toEqual({ width: 1200, height: 630 });

  const response = await request.get('/images/og-card.jpg');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/');
});

test('publication files are served and every route is in the sitemap', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  expect(robotsText).toContain('Allow: /');
  expect(robotsText).toContain('Sitemap: https://julietedjere.com/sitemap-index.xml');

  const index = await request.get('/sitemap-index.xml');
  expect(index.status()).toBe(200);
  expect(await index.text()).toContain('https://julietedjere.com/sitemap-0.xml');

  const sitemap = await request.get('/sitemap-0.xml');
  expect(sitemap.status()).toBe(200);
  const sitemapText = await sitemap.text();
  for (const pageCase of pages) {
    expect(sitemapText).toContain(`https://julietedjere.com${pageCase.path}`);
  }
  expect(sitemapText).not.toContain('/404');
});

test('unknown routes serve the branded 404 without indexing', async ({ page }) => {
  const response = await page.goto('/does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Page not found.', exact: true }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('.page-head > h1:first-child')).toBeVisible();
});

test('the home work preview follows focus and hover', async ({ page }) => {
  await page.goto('/');
  const preview = page.locator('.work-preview');
  await expect(preview).toHaveAttribute('data-label', /Alpodo/);

  await page.locator('.work-row', { hasText: 'Helplines Partnership' }).focus();
  await expect(preview).toHaveAttribute('data-label', /Helplines Partnership/);
  await expect(preview).toHaveClass(/is-word/);

  await page.locator('.work-row', { hasText: 'Baserow' }).hover();
  await expect(preview).toHaveAttribute('data-label', /Baserow/);
  await expect(preview).not.toHaveClass(/is-word/);
  await expect(preview.locator('img')).toHaveAttribute(
    'src',
    '/images/baserow-connector-crop.webp',
  );
});

test('the skip link moves focus to the main landmark', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('the navigation reaches every top-level page and contact', async ({ page }) => {
  await page.goto('/case-baserow/');
  const nav = page.getByRole('navigation', { name: 'Main' });

  await expect(nav.getByRole('link')).toHaveCount(5);

  await nav.getByRole('link', { name: 'Work' }).click();
  await expect(page).toHaveURL(/\/work\/$/);

  await nav.getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about\/$/);

  await nav.getByRole('link', { name: 'Resources' }).click();
  await expect(page).toHaveURL(/\/resources\/$/);

  await nav.getByRole('link', { name: 'Field notes' }).click();
  await expect(page).toHaveURL(/\/blog\/$/);

  await nav.getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(
    page.getByRole('heading', { name: 'Tell me where the work gets stuck.' }),
  ).toBeVisible();
});

test('the contact route is email first and has no form', async ({ page }) => {
  await page.goto('/');
  const email = page.getByRole('link', { name: 'Email Juliet' });
  await expect(email).toHaveAttribute('href', 'mailto:juliet@julietedjere.com');
  await expect(page.locator('form')).toHaveCount(0);
});

test('every image and preview path is local, described and loads', async ({
  page,
  request,
}) => {
  const failures: string[] = [];
  let checkedImages = 0;
  const siteOrigin = new URL(
    test.info().project.use.baseURL ?? 'http://127.0.0.1',
  ).origin;
  page.on('requestfailed', (incoming) => {
    if (new URL(incoming.url()).origin === siteOrigin) {
      failures.push(incoming.url());
    }
  });

  for (const pageCase of pages) {
    await page.goto(pageCase.path);
    const images = await page.locator('img').evaluateAll(async (nodes) => {
      await Promise.all(
        nodes.map(async (node) => {
          const image = node as HTMLImageElement;
          image.loading = 'eager';
          try {
            await image.decode();
          } catch {
            // The assertion below reports the failed image.
          }
        }),
      );
      return nodes.map((node) => {
        const image = node as HTMLImageElement;
        return {
          src: image.getAttribute('src') ?? '',
          hasAlt: image.hasAttribute('alt'),
          width: Number(image.getAttribute('width') ?? 0),
          height: Number(image.getAttribute('height') ?? 0),
          naturalWidth: image.naturalWidth,
          naturalHeight: image.naturalHeight,
          loaded: image.complete && image.naturalWidth > 0,
        };
      });
    });

    checkedImages += images.length;
    for (const image of images) {
      expect(image.src.startsWith('/images/'), `${pageCase.path} image ${image.src}`).toBe(
        true,
      );
      expect(image.hasAlt, `${pageCase.path} image ${image.src} needs an alt attribute`).toBe(
        true,
      );
      expect(image.width, `${pageCase.path} image ${image.src} needs a width`).toBeGreaterThan(0);
      expect(image.height, `${pageCase.path} image ${image.src} needs a height`).toBeGreaterThan(
        0,
      );
      expect(image.width, `${pageCase.path} image ${image.src} width must match the file`).toBe(
        image.naturalWidth,
      );
      expect(image.height, `${pageCase.path} image ${image.src} height must match the file`).toBe(
        image.naturalHeight,
      );
      expect(image.loaded, `${pageCase.path} image ${image.src} did not load`).toBe(true);
    }

    const previews = await page
      .locator('[data-src]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-src') ?? ''));
    for (const preview of previews) {
      expect(preview.startsWith('/images/'), `${pageCase.path} preview ${preview}`).toBe(
        true,
      );
      const response = await request.get(preview);
      expect(response.status(), `${pageCase.path} preview ${preview}`).toBe(200);
      expect(response.headers()['content-type']).toContain('image/');
    }
  }

  expect(failures).toEqual([]);
  expect(checkedImages).toBe(22);
});

test('the case next links form one complete chain', async ({ page }) => {
  const order = [
    '/case-helplines/',
    '/case-alpodo/',
    '/case-baserow/',
    '/case-nine/',
    '/case-trymaze/',
    '/case-waveclerk/',
    '/case-bannerbear/',
    '/case-scrapingbee/',
  ];

  for (let index = 0; index < order.length; index += 1) {
    await page.goto(order[index]);
    const next = page.locator('.case-foot a', { hasText: 'Next:' });
    await expect(next).toHaveCount(1);
    const href = await next.getAttribute('href');
    expect(href).toBe(order[(index + 1) % order.length]);
  }
});

test('archived links have distinct accessible names', async ({ page }) => {
  for (const path of ['/case-baserow/', '/case-bannerbear/', '/case-scrapingbee/']) {
    await page.goto(path);
    const archived = page.locator('a[href*="web.archive.org"]');
    const labelled = page.locator('a[href*="web.archive.org"][aria-label^="Archived:"]');
    await expect(archived.first()).toBeVisible();
    await expect(labelled).toHaveCount(await archived.count());
  }
});

test('internal links and in-page anchors resolve', async ({ page }) => {
  for (const pageCase of pages) {
    await page.goto(pageCase.path);
    const links = await page
      .locator('a[href]')
      .evaluateAll((nodes) => nodes.map((node) => ({
        href: node.getAttribute('href') ?? '', download: node.hasAttribute('download'),
      })));

    for (const { href, download } of links) {
      if (href.startsWith('#')) {
        const id = href.slice(1);
        await expect(page.locator(`#${id}`), `${pageCase.path} anchor ${href}`).toHaveCount(1);
      } else if (href.startsWith('/')) {
        const [path, hash] = href.split('#');
        const target = path || '/';
        const resourceDetail = target.startsWith('/resources/') && target !== '/resources/';
        const reachable = download || resourceDetail
          ? (await page.request.get(target)).ok()
          : routes.has(target);
        expect(reachable, `${pageCase.path} link ${href}`).toBe(true);
        if (hash) {
          await page.goto(target);
          await expect(
            page.locator(`#${hash}`),
            `${pageCase.path} link ${href}`,
          ).toHaveCount(1);
          await page.goto(pageCase.path);
        }
      } else {
        expect(
          href.startsWith('https://') || href.startsWith('http://') || href.startsWith('mailto:'),
          `${pageCase.path} uses a relative or unsupported link ${href}`,
        ).toBe(true);
      }
    }
  }
});

test('no page scrolls sideways at narrow and wide widths', async ({ page }) => {
  const paths = [
    ...pages.map((pageCase) => pageCase.path),
    '/resources/the-silent-realization-gap/',
    '/resources/e-discovery-vendor-evaluation-matrix/',
    '/resources/roi-of-legal-tech-investments-2026/',
  ];
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(path, { waitUntil: 'load' });
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      const sizes = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        sizes.scrollWidth,
        `${path} overflows at ${width}px: ${sizes.scrollWidth} > ${sizes.innerWidth}`,
      ).toBeLessThanOrEqual(sizes.innerWidth + 1);
    }
  }
});

test('scrolling content stays readable and reduced motion shows it at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const id of ['#consulting', '#work', '#resources', '#about', '#contact']) {
    await expect(page.locator(id)).toHaveCSS('opacity', '1');
  }

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const work = page.locator('#work');
  await work.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await expect.poll(async () => Number(
    await work.evaluate((element) => getComputedStyle(element).opacity),
  )).toBeGreaterThan(0.95);
});

test('the hero grid is decorative and hidden on phones', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const grid = page.locator('.hero-grid');
  await expect(grid).toHaveAttribute('aria-hidden', 'true');
  await expect(grid).toHaveCSS('pointer-events', 'none');
  await expect(grid).toHaveCSS('display', 'block');
  expect(await grid.evaluate((element) => getComputedStyle(element).backgroundImage))
    .toContain('repeating-linear-gradient');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(grid).toBeHidden();
});

test('the contact link reads as a filled control', async ({ page }) => {
  await page.goto('/');
  const contact = page.getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Contact' });
  await expect(contact).toHaveAttribute('href', '/#contact');
  await expect(contact).toHaveCSS('background-color', 'rgb(20, 17, 15)');
  await expect(contact).toHaveCSS('color', 'rgb(243, 239, 230)');
});

test('the homepage stages its load without hiding content', async ({ page }) => {
  await page.goto('/');
  for (const selector of ['.hero-name-wrap', '.hero-ghost', '.hero-body', '.hero-foot']) {
    const element = page.locator(selector);
    await expect(element).toHaveCSS('opacity', '1');
    expect(await element.evaluate((node) => getComputedStyle(node).animationName))
      .not.toBe('none');
  }

  await expect(page.locator('.hero-media img')).toHaveCSS('animation-name', 'none');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  for (const selector of ['.hero-name-wrap', '.hero-ghost', '.hero-body', '.hero-foot']) {
    await expect(page.locator(selector)).toHaveCSS('animation-name', 'none');
  }
});
