import { expect, test, type APIRequestContext } from '@playwright/test';

async function sitemapPaths(request: APIRequestContext) {
  const indexResponse = await request.get('/sitemap-index.xml');
  expect(indexResponse.ok()).toBe(true);
  const sitemapPath = (await indexResponse.text()).match(
    /<loc>[^<]*?(\/sitemap-\d+\.xml)<\/loc>/,
  )?.[1];
  expect(sitemapPath, 'the sitemap index names a child sitemap').toBeTruthy();
  const sitemapResponse = await request.get(sitemapPath ?? '');
  expect(sitemapResponse.ok()).toBe(true);
  return [...(await sitemapResponse.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]).pathname,
  );
}

test('every indexable page describes the person and the company', async ({ page, request }) => {
  const paths = await sitemapPaths(request);
  expect(paths.length).toBeGreaterThan(0);

  for (const path of paths) {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks, `${path} has one JSON-LD block`).toHaveLength(1);

    const graph = JSON.parse(blocks[0])['@graph'] as Array<Record<string, unknown>>;
    const types = graph.map((node) => node['@type']);
    const coreTypes = types.filter((type) => type !== 'BlogPosting').sort();
    expect(coreTypes, `${path} declares the core entities`).toEqual([
      'Organization',
      'Person',
      'WebSite',
    ]);

    const person = graph.find((node) => node['@type'] === 'Person') as {
      name: string;
      description: string;
      sameAs: string[];
      knowsAbout: string[];
    };
    expect(person.name).toBe('Juliet Edjere A.');
    expect(person.description).toContain('She implements the systems teams rely on');
    expect(person.sameAs).toContain('https://www.linkedin.com/in/juliet-edjere/');
    expect(person.sameAs).toContain('https://julietedjere.com/blog/');
    expect(person.knowsAbout.length).toBeGreaterThan(0);

    const organisation = graph.find((node) => node['@type'] === 'Organization') as {
      name: string;
      identifier: { value: string };
      address: { addressLocality: string };
      sameAs: string[];
    };
    expect(organisation.name).toBe('JEA Operations Ltd');
    expect(organisation.identifier.value).toBe('16869900');
    expect(organisation.address.addressLocality).toBe('Mildenhall');
    expect(organisation.sameAs).toContain(
      'https://find-and-update.company-information.service.gov.uk/company/16869900',
    );

    if (
      path.startsWith('/blog/') &&
      path !== '/blog/' &&
      !path.startsWith('/blog/tag/')
    ) {
      const article = graph.find((node) => node['@type'] === 'BlogPosting') as {
        headline?: string;
      };
      expect(article?.headline, `${path} declares a BlogPosting`).toBeTruthy();
    }
  }
});

test('the 404 page keeps no structured data', async ({ page }) => {
  await page.goto('/does-not-exist/');
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test('case pages are articles and the work links name each client', async ({ page }) => {
  await page.goto('/case-baserow/');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  await page.goto('/');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');

  await page.goto('/work/');
  const links = await page.locator('a[href^="/case-"]').evaluateAll((items) =>
    items.map((item) => ({
      href: item.getAttribute('href') ?? '',
      text: (item.textContent ?? '').replace(/\s+/g, ' ').trim(),
    })),
  );
  expect(links.length).toBe(8);
  const clients: Record<string, string> = {
    '/case-helplines/': 'Helplines Partnership',
    '/case-alpodo/': 'Alpodo',
    '/case-baserow/': 'Baserow',
    '/case-nine/': 'Nine',
    '/case-trymaze/': 'TryMaze',
    '/case-waveclerk/': 'Waveclerk',
    '/case-bannerbear/': 'Bannerbear',
    '/case-scrapingbee/': 'ScrapingBee',
  };
  for (const link of links) {
    expect(clients[link.href], `${link.href} is a known case`).toBeTruthy();
    expect(link.text, `${link.href} names the client`).toContain(clients[link.href]);
  }
  expect(new Set(links.map((link) => link.text)).size, 'every case link reads differently').toBe(
    links.length,
  );

  await expect(page.locator('footer')).toContainText('JEA Operations Ltd');
  await expect(page.locator('footer')).toContainText('16869900');
});
