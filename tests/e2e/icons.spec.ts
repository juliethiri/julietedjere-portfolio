import { expect, test } from '@playwright/test';

test('the icon set is declared and served', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute(
    'href',
    '/favicon.svg',
  );
  await expect(page.locator('link[rel="icon"][sizes="48x48"]')).toHaveAttribute(
    'href',
    '/icons/icon-48.png',
  );
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    'href',
    '/apple-touch-icon.png',
  );
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/site.webmanifest');

  const manifestResponse = await request.get('/site.webmanifest');
  expect(manifestResponse.status()).toBe(200);
  const manifest = await manifestResponse.json();
  expect(manifest.name).toBe('Juliet Edjere A.');
  expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
  expect(manifest.icons.some((icon: { purpose: string }) => icon.purpose === 'maskable')).toBe(
    true,
  );

  for (const icon of manifest.icons as { src: string; sizes: string }[]) {
    const response = await request.get(icon.src);
    expect(response.status(), `${icon.src} responds`).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
    const [width, height] = icon.sizes.split('x').map(Number);
    const matches = await page.evaluate(
      async ({ src, width, height }) => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return image.naturalWidth === width && image.naturalHeight === height;
      },
      { src: icon.src, width, height },
    );
    expect(matches, `${icon.src} is ${icon.sizes}`).toBe(true);
  }

  for (const path of ['/icons/icon-48.png', '/apple-touch-icon.png']) {
    const response = await request.get(path);
    expect(response.status(), `${path} responds`).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
  }
});
