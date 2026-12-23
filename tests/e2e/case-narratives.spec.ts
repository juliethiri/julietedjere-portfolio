import { expect, test } from '@playwright/test';

import { pages } from './page-inventory';

const cases = pages.filter(({ path }) => path.startsWith('/case-'));

for (const casePage of cases) {
  test(`${casePage.heading} keeps its evidence and avoids formulaic closing lessons`, async ({ page }) => {
    await page.goto(casePage.path);
    const main = page.getByRole('main');
    await expect(main).not.toContainText('The method travels');
    await expect(main).not.toContainText('The lesson for legal operations');
    await expect(main).not.toContainText('Legal technology has the same shape');
    await expect(main).not.toContainText('and I would not try');
    await expect(main).not.toContainText('That is the honest result');
    await expect(main).not.toContainText('not to pretend');
    await expect(main).not.toContainText('—');

    const figures = main.locator('figure');
    expect(await figures.count()).toBeGreaterThan(0);
    for (const figure of await figures.all()) {
      await expect(figure.locator('figcaption')).not.toBeEmpty();
    }
    await expect(main.locator('.facts dt').filter({ hasText: /^(Role|Official title)$/ }))
      .toHaveCount(1);
    await expect(main.getByRole('link', { name: 'Back to work', exact: false }))
      .toHaveAttribute('href', '/work/');
  });
}

test('case narratives preserve the archived publication evidence', async ({ page }) => {
  for (const [path, minimumArchives] of [
    ['/case-baserow/', 6],
    ['/case-bannerbear/', 6],
    ['/case-scrapingbee/', 4],
    ['/case-nine/', 1],
    ['/case-trymaze/', 1],
    ['/case-waveclerk/', 1],
  ] as const) {
    await page.goto(path);
    expect(await page.locator('main a[href^="https://web.archive.org/"]').count())
      .toBeGreaterThanOrEqual(minimumArchives);
  }
});

test('the Baserow case does not infer sales or support outcomes from the build', async ({ page }) => {
  await page.goto('/case-baserow/');
  const main = page.getByRole('main');
  await expect(main).not.toContainText('It closed the deal');
  await expect(main).not.toContainText('Most companies split it across');
  await expect(main).not.toContainText('the first place people looked');
  await expect(main).not.toContainText('Setup questions gave way to edge cases');
});

test('the historic tutorial cases do not present longevity as conversion evidence', async ({ page }) => {
  for (const path of ['/case-bannerbear/', '/case-scrapingbee/']) {
    await page.goto(path);
    const main = page.getByRole('main');
    await expect(main).not.toContainText('15%');
    await expect(main).not.toContainText('conversion increased');
  }
});

test('the HLP narrative explains shared records, permissions and a planned migration', async ({ page }) => {
  await page.goto('/case-helplines/');
  const main = page.getByRole('main');
  await expect(main).toContainText('Each organisation had a shared record');
  await expect(main).toContainText('could not edit synced fields');
  await expect(main).toContainText('membership end date');
  await expect(main).toContainText('I planned a phased migration');
  await expect(main).not.toContainText('completed the migration');
});

test('the founder cases keep delivery credits and product stage clear', async ({ page }) => {
  await page.goto('/case-trymaze/');
  const main = page.getByRole('main');
  await expect(main).toContainText('Sarah led operations');
  await expect(main).toContainText('Winner led growth and marketing');
  await expect(main).toContainText('MVP development support');
  await expect(main).toContainText('not current immigration guidance');
  await expect(main).toContainText('RICE scoring');

  await page.goto('/case-waveclerk/');
  await expect(main).toContainText('named project manager');
  await expect(main).toContainText('not a public launch');
  await expect(main).toContainText('my co-founders');
  await expect(main).toContainText('remained beyond the proof of concept');
});

test('Alpodo separates a confirmed attribution from an economic claim', async ({ page }) => {
  await page.goto('/case-alpodo/');
  const main = page.getByRole('main');
  await expect(main).toContainText('attribution confirmation a separate action');
  await expect(main).toContainText('does not turn an inferred time-saving estimate into a fact');
  await expect(main).toContainText('Live customer validation');
  await expect(main).toContainText('illustrative data, not a client result');
  await expect(main).not.toContainText('2 deployment modes: hosted or in-tenant');
});

test('the tutorial cases show implementation choices rather than only destinations', async ({ page }) => {
  await page.goto('/case-bannerbear/');
  const main = page.getByRole('main');
  await expect(main).toContainText('synchronous endpoint');
  await expect(main).toContainText('attachment field on the same record');
  await expect(main).toContainText('Maintaining the published guides');

  await page.goto('/case-scrapingbee/');
  await expect(main).toContainText('Make Iterator');
  await expect(main).toContainText('converted the price text to a number');
  await expect(main).toContainText('created new records on each run');
});

test('long case sections remain readable with normal and reduced motion', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      await page.emulateMedia({ reducedMotion });
      for (const { path } of cases) {
        await page.goto(path);
        for (const section of await page.locator('main .chapter').all()) {
          const heading = section.getByRole('heading', { level: 2 });
          await heading.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
          await expect(heading).toBeVisible();
          await expect.poll(async () => section.evaluate(
            (element) => Number(getComputedStyle(element).opacity),
          )).toBeGreaterThan(0.95);
          const lastParagraph = section.locator('p').last();
          if (await lastParagraph.count()) {
            await lastParagraph.scrollIntoViewIfNeeded();
            await expect(lastParagraph).toBeVisible();
          }
        }
        await page.getByRole('link', { name: 'Back to work', exact: false }).click();
        await expect(page).toHaveURL('/work/');
        await expect(page.getByRole('heading', { level: 1, name: 'Work', exact: true }))
          .toBeVisible();
      }
    }
  }
  expect(errors).toEqual([]);
});

test('portfolio header and internal case-footer links reach their destinations', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const { path } of pages) {
      await page.goto(path);
      const selector = '.site-head a, .case-foot a[href^="/"]';
      const destinations = await page.locator(selector).evaluateAll(
        (links) => links.map((link) => link.getAttribute('href') ?? ''),
      );
      for (let index = 0; index < destinations.length; index += 1) {
        await page.goto(path);
        await page.locator(selector).nth(index).click();
        const expected = new URL(destinations[index], 'http://127.0.0.1');
        await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).hash)
          .toBe(expected.pathname + expected.hash);
        await expect(page.locator('main h1')).toBeVisible();
        if (expected.hash) {
          await expect(page.locator(expected.hash)).toBeInViewport();
        }
      }
    }
  }
  expect(errors).toEqual([]);
});

test('portfolio metadata is present in initial HTML as well as the rendered page', async ({ page, request }) => {
  const selectors = [
    'title',
    'meta[name="description"]',
    'link[rel="canonical"]',
    'meta[property="og:title"]',
    'meta[property="og:description"]',
    'meta[property="og:url"]',
    'meta[property="og:type"]',
    'meta[property="og:image"]',
    'meta[property="og:image:alt"]',
  ];
  for (const { path } of pages) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    await page.goto(path);
    const metadata = await page.evaluate(({ html, selectors }) => {
      const initial = new DOMParser().parseFromString(html, 'text/html');
      const read = (root: Document, selector: string) => {
        const element = root.querySelector(selector);
        return element?.getAttribute('content') ?? element?.getAttribute('href')
          ?? element?.textContent?.trim() ?? '';
      };
      return selectors.map((selector) => ({
        selector,
        initial: read(initial, selector),
        rendered: read(document, selector),
      }));
    }, { html, selectors });
    for (const value of metadata) {
      expect(value.initial, `${path} ${value.selector}`).not.toBe('');
      expect(value.initial).toBe(value.rendered);
    }
    const image = metadata.find(({ selector }) => selector === 'meta[property="og:image"]');
    expect(image).toBeDefined();
    const localImage = new URL(image!.initial).pathname;
    const imageResponse = await request.get(localImage);
    expect(imageResponse.ok()).toBe(true);
    expect(imageResponse.headers()['content-type']).toContain('image/');
  }
});
