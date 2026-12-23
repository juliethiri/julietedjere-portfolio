import { expect, test } from '@playwright/test';

const slug =
  'designing-a-legal-request-hub-from-fragmented-intake-to-structured-legal-operations';
const canonical = `https://julietedjere.com/blog/${slug}/`;
const noteCount = 181;
const newNotes = [
  ['how-to-audit-unused-software-licences', '2026-12-06'],
  ['why-expensive-software-goes-unused', '2026-12-03'],
  ['how-to-evaluate-legal-ai', '2026-11-30'],
  ['how-to-compare-ai-contract-review-pricing', '2026-11-26'],
  ['buying-contract-tools-in-a-consolidating-market', '2026-11-24'],
] as const;

test('the field notes index lists the whole archive', async ({ page }) => {
  const response = await page.goto('/blog/');
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle('Field notes · Juliet Edjere A.');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Field notes' }),
  ).toBeVisible();
  await expect(page.locator('.page-head > h1:first-child')).toBeVisible();
  await expect(page.getByText('Systems thinking for the AI era', { exact: true })).toBeVisible();
  await expect(page.locator('.page-head')).toContainText('real workflows, technical tutorials');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content', /how AI, low-code tools and better-designed systems change the way we work/,
  );
  await expect(page.locator('.post-row')).toHaveCount(noteCount);
  await expect(page.locator('.post-row h2').first()).toContainText(
    'How to audit unused software licences before renewal',
  );
  await expect(page.locator('.search-form')).toBeVisible();
  await expect(page.locator('.search-status')).toHaveText(`${noteCount} notes`);
});

test('the five recent notes show in date order with their published dates', async ({ page }) => {
  await page.goto('/blog/');
  const paths = newNotes.map(([note]) => `/blog/${note}/`);
  const firstLinks = await page.locator('.post-row').evaluateAll(
    (rows, count) => rows.slice(0, count).map((row) => row.getAttribute('href')), paths.length,
  );
  expect(firstLinks).toEqual(paths);
  for (const [note, date] of newNotes) {
    const response = await page.goto(`/blog/${note}/`);
    expect(response?.status()).toBe(200);
    await expect(page.locator('.post-meta > time')).toHaveAttribute('datetime', `${date}T00:00:00.000Z`);
    await expect(page.locator('.post-body')).not.toContainText('Alpodo');
  }
});

test('a field note carries its date, tags, images and canonical', async ({ page }) => {
  await page.goto(`/blog/${slug}/`);
  await expect(page.locator('.post-head > h1:first-child')).toBeVisible();
  await expect(page.locator('h1')).toHaveText(
    'Design a Legal Request Hub: Intake to Structured Legal Operations',
  );
  await expect(page.locator('.post-meta > time')).toHaveAttribute(
    'datetime',
    '2026-11-15T00:00:00.000Z',
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    canonical,
  );
  await expect(page.locator('.post-tags .post-tag')).toHaveCount(4);
  await expect(page.getByRole('link', { name: 'Juliet Edjere A.', exact: true }).and(
    page.locator('[rel="author"]'),
  )).toHaveAttribute('href', '/about/');
  await expect(page.locator('.post-author')).toHaveText(
    'Non-practising lawyer working in operations, data and legal technology.',
  );
  await expect(page.locator('.post-cover img')).toHaveAttribute('loading', 'eager');
  await expect(page.locator('.post-cover img')).toHaveAttribute('alt', '');
  for (const meta of ['meta[property="og:image:alt"]', 'meta[name="twitter:image:alt"]']) {
    await expect(page.locator(meta)).toHaveAttribute(
      'content',
      'Design a Legal Request Hub: Intake to Structured Legal Operations',
    );
  }
  await expect(page.locator('.post-body img').first()).toHaveAttribute(
    'src',
    /^\/images\/blog\//,
  );
  await expect(page.locator('.post-body img').first()).toHaveAttribute('loading', 'lazy');
  await expect(page.locator('.post-body img').first()).toHaveAttribute('width', /^[1-9]\d*$/);
  await expect(page.locator('.post-body img').first()).toHaveAttribute('height', /^[1-9]\d*$/);
  await expect(page.locator('.post-body img').first()).toHaveAttribute(
    'alt',
    /Microsoft Forms sends requests to Power Automate/,
  );

  const images = await page
    .locator('.post-body img')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('src') ?? ''));
  expect(images.length).toBeGreaterThan(0);
  expect(images.every((src) => src.startsWith('/images/blog/'))).toBe(true);
});

test('a field note publishes BlogPosting data', async ({ page }) => {
  await page.goto(`/blog/${slug}/`);
  const raw = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(raw).toBeTruthy();
  const data = JSON.parse(raw ?? '{}');
  const article = data['@graph'].find(
    (node: { '@type': string }) => node['@type'] === 'BlogPosting',
  );
  expect(article).toBeTruthy();
  expect(article.headline).toBe(
    'Design a Legal Request Hub: Intake to Structured Legal Operations',
  );
  expect(article.mainEntityOfPage).toBe(canonical);
  expect(article.datePublished).toBe('2026-11-15T00:00:00.000Z');
});

test('a revised note shows its updated date and dateModified', async ({ page }) => {
  await page.goto('/blog/the-role-of-legal-operations-in-modern-law-firms/');
  await expect(page.locator('.post-updated')).toHaveText('Updated 22 December 2026');
  await expect(page.locator('.post-updated time')).toHaveAttribute(
    'datetime',
    '2026-12-22T00:00:00.000Z',
  );
  const raw = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(raw ?? '{}');
  const article = data['@graph'].find(
    (node: { '@type': string }) => node['@type'] === 'BlogPosting',
  );
  expect(article.datePublished).toBe('2023-03-31T00:00:00.000Z');
  expect(article.dateModified).toBe('2026-12-22T00:00:00.000Z');
});

test('an externally published note keeps its original canonical', async ({ page }) => {
  await page.goto('/blog/thank-new-followers-with-a-customised-image-card/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://www.bannerbear.com/blog/thank-new-twitter-followers-with-a-customised-image-card/',
  );
});

test('tag pages list their posts', async ({ page }) => {
  const response = await page.goto('/blog/tag/legal-operations/');
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('Legal operations');
  await expect(page.locator('.page-head > h1:first-child')).toBeVisible();
  await expect(page.locator('.post-row')).toHaveCount(25);
});

test('the field notes search filters the archive by text and tag', async ({ page }) => {
  const response = await page.goto('/blog/');
  expect(response?.status()).toBe(200);
  await expect(page.locator('.post-row')).toHaveCount(noteCount);
  await expect(page.locator('.search-status')).toHaveText(`${noteCount} notes`);
  const filter = page.locator('.topic-filter');
  const summary = filter.locator('summary');
  const automation = filter.getByRole('button', { name: /^Automation/i });
  await expect(filter).toHaveJSProperty('open', false);
  await expect(automation).toBeHidden();

  await page.locator('#q').fill('Bubble');
  await expect(page.locator('.search-status')).toHaveText('17 notes');
  await expect(page.locator('.post-row:visible').first()).toContainText(/bubble/i);
  await expect(page).toHaveURL(/q=Bubble/);

  await page.locator('#q').fill('');
  await page.keyboard.press('Tab');
  await expect(summary).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.post-row').first()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(summary).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(filter).toHaveJSProperty('open', true);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(automation).toBeFocused();
  await page.keyboard.press('Space');
  await expect(automation).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/tag=automation/);
  await expect(page.locator('.search-status')).toHaveText('108 notes');
  await summary.press('Enter');
  await expect(filter).toHaveJSProperty('open', false);
  await expect(summary).toContainText('1 selected');
  await page.reload();
  await expect(summary).toContainText('1 selected');
  await expect(page.locator('.search-status')).toHaveText('108 notes');

  await page.locator('.search-reset').click();
  await expect(page.locator('.search-status')).toHaveText(`${noteCount} notes`);
  await expect(summary).toHaveText('Filter by topic');
  await expect(page).toHaveURL('/blog/');
});

test('a retired topic is ignored when opening a shared Field notes link', async ({ page }) => {
  await page.goto('/blog/?tag=retired-topic');
  await expect(page.locator('.topic-filter summary')).toHaveText('Filter by topic');
  await expect(page.locator('.search-status')).toHaveText(`${noteCount} notes`);
  await expect(page).toHaveURL('/blog/');

  await page.goto('/blog/?tag=automation,retired-topic');
  await expect(page.locator('.topic-filter summary')).toContainText('1 selected');
  await expect(page.locator('.search-status')).toHaveText('108 notes');
  await expect(page).toHaveURL('/blog/?tag=automation');
});

test('Field notes search sits in the corner on desktop and below the intro on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto('/blog/');
  const intro = page.locator('.page-head');
  const form = page.getByRole('search');
  const [desktopIntro, desktopForm] = await Promise.all([intro.boundingBox(), form.boundingBox()]);
  expect(desktopIntro && desktopForm).not.toBeNull();
  expect(desktopForm!.x).toBeGreaterThanOrEqual(desktopIntro!.x + desktopIntro!.width);
  expect(desktopForm!.y).toBe(desktopIntro!.y);
  expect(desktopForm!.width).toBeLessThan(desktopIntro!.width);

  await page.setViewportSize({ width: 390, height: 844 });
  const [mobileIntro, mobileForm] = await Promise.all([intro.boundingBox(), form.boundingBox()]);
  expect(mobileIntro && mobileForm).not.toBeNull();
  expect(mobileForm!.y).toBeGreaterThanOrEqual(mobileIntro!.y + mobileIntro!.height);
  expect(mobileForm!.x).toBe(mobileIntro!.x);
});

test('the sitemap lists the full field notes archive', async ({ request }) => {
  const indexResponse = await request.get('/sitemap-index.xml');
  const sitemapPath = (await indexResponse.text()).match(
    /<loc>[^<]*?(\/sitemap-\d+\.xml)<\/loc>/,
  )?.[1];
  const sitemap = await request.get(sitemapPath ?? '');
  const paths = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]).pathname,
  );
  const posts = paths.filter(
    (path) =>
      path.startsWith('/blog/') &&
      path !== '/blog/' &&
      !path.startsWith('/blog/tag/') &&
      !path.startsWith('/blog/page/'),
  );
  expect(posts).toHaveLength(noteCount);
  expect(posts).toEqual(expect.arrayContaining(newNotes.map(([note]) => `/blog/${note}/`)));
});

test('the field notes feed is served', async ({ request }) => {
  const response = await request.get('/blog/rss.xml');
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain('<title>Field notes · Juliet Edjere A.</title>');
  expect(body).toContain('Design a Legal Request Hub');
  expect(body).toContain(`https://julietedjere.com/blog/${slug}/`);
  for (const [note] of newNotes) {
    expect(body).toContain(`https://julietedjere.com/blog/${note}/`);
  }
});

test('the production build does not expose the CMS admin', async ({ request }) => {
  const response = await request.get('/keystatic/');
  expect(response.status()).toBe(404);
});
