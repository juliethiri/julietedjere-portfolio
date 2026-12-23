import { expect, test } from '@playwright/test';

test('every sitemap page avoids inline scripts, styles and event handlers', async ({
  page,
  request,
}) => {
  const indexResponse = await request.get('/sitemap-index.xml');
  expect(indexResponse.ok()).toBe(true);
  const sitemapPath = (await indexResponse.text()).match(
    /<loc>[^<]*?(\/sitemap-\d+\.xml)<\/loc>/,
  )?.[1];
  expect(sitemapPath, 'the sitemap index names a child sitemap').toBeTruthy();

  const sitemapResponse = await request.get(sitemapPath ?? '');
  expect(sitemapResponse.ok()).toBe(true);
  const paths = [...(await sitemapResponse.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]).pathname,
  );
  expect(paths.length).toBeGreaterThan(0);

  for (const path of paths) {
    await page.goto(path);
    const violations = await page.evaluate(() => {
      const inlineScripts = [...document.querySelectorAll('script')]
        .filter((script) => !script.getAttribute('src'))
        // JSON-LD is an inert data block. The CSP applies to executable script.
        .filter(
          (script) => script.getAttribute('type')?.toLowerCase() !== 'application/ld+json',
        )
        .map((script) => script.outerHTML.slice(0, 80));
      const inlineStyles = [...document.querySelectorAll('style, [style]')].map(
        (element) => element.tagName.toLowerCase(),
      );
      const handlers = [...document.querySelectorAll('*')].flatMap((element) =>
        [...element.attributes]
          .filter((attribute) => /^on/i.test(attribute.name))
          .map((attribute) => `${element.tagName.toLowerCase()}[${attribute.name}]`),
      );
      return { inlineScripts, inlineStyles, handlers };
    });
    expect(violations.inlineScripts, `${path} has an inline script`).toEqual([]);
    expect(violations.inlineStyles, `${path} has an inline style`).toEqual([]);
    expect(violations.handlers, `${path} has an inline event handler`).toEqual([]);
  }
});
