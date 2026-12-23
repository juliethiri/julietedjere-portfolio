import { expect, test } from '@playwright/test';

test('available resource pages are indexable and the held report is not', async ({ page, request }) => {
  await page.goto('/resources/');
  const links = await page.locator('main a[href^="/resources/"]').evaluateAll(
    (anchors) => anchors.map((anchor) => anchor.getAttribute('href') ?? ''),
  );
  expect(links).toHaveLength(15);
  expect(new Set(links).size).toBe(15);
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  const heldPath = '/resources/roi-of-legal-tech-investments-2026/';

  for (const path of links) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    const siteUrl = `https://julietedjere.com${path}`;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', siteUrl);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const form = page.locator('form[method="post"]');
    if (path === heldPath) {
      expect(sitemap).not.toContain(`<loc>${siteUrl}</loc>`);
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
      await expect(page.locator('.resource-kind')).not.toContainText('PDF');
      await expect(form).toHaveCount(0);
      await expect(page.getByRole('heading', { name: /unavailable for download/i })).toBeVisible();
    } else {
      expect(sitemap).toContain(`<loc>${siteUrl}</loc>`);
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
      await expect(page.locator('.resource-kind')).toHaveText(
        /^(Framework|Worksheet|Blueprint|Playbook|Checklist|Audit|Assessment|Protocol|Matrix|Guide|Report) · PDF$/,
      );
      for (const heading of ['What it covers', 'Who it is for', 'How to use it', 'Related resources']) {
        await expect(page.getByRole('heading', { level: 2, name: heading, exact: true })).toBeVisible();
      }
      expect(await page.locator('.resource-list li').count()).toBeGreaterThanOrEqual(3);
      const related = page.locator('.resource-related a');
      expect(await related.count()).toBe(2);
      for (const href of await related.evaluateAll((links) => links.map((link) => link.getAttribute('href')))) {
        expect(href).toMatch(/^\/resources\/[a-z0-9-]+\/$/);
        expect(href).not.toBe(path);
        expect(href).not.toBe(heldPath);
      }
      const words = (await page.locator('main').innerText()).split(/\s+/).filter(Boolean).length;
      expect(words).toBeGreaterThanOrEqual(140);
      await expect(form).toHaveAttribute('action', '/api/resource-download/');
      const email = form.getByRole('textbox', { name: 'Email address' });
      await expect(email).toBeVisible();
      await expect(email).toHaveAttribute('type', 'email');
      await expect(email).toHaveAttribute('aria-describedby', 'download-privacy');
      await expect(page.getByRole('link', { name: 'Privacy', exact: true })).toHaveAttribute('href', '/privacy/');
      const optIn = form.getByRole('checkbox', { name: 'Email me new Field notes and resources' });
      await expect(optIn).not.toBeChecked();
      await expect(optIn).not.toHaveAttribute('required');
      await expect(form.getByRole('textbox')).toHaveCount(1);
      await expect(form.getByRole('button', { name: 'Download PDF' })).toBeVisible();
    }
    titles.add(await page.title());
    descriptions.add(await page.locator('meta[name="description"]').getAttribute('content') ?? '');
    expect((await request.get(`/private${path.slice(0, -1)}.pdf`)).status()).toBe(404);
  }

  expect(titles.size).toBe(15);
  expect(descriptions.size).toBe(15);
});

test('readers can opt in by keyboard and find the privacy details separately', async ({ page }) => {
  await page.goto('/resources/the-silent-realization-gap/');
  const email = page.getByRole('textbox', { name: 'Email address' });
  const optIn = page.getByRole('checkbox', { name: 'Email me new Field notes and resources' });
  await email.focus();
  await page.keyboard.press('Tab');
  await expect(optIn).toBeFocused();
  await page.keyboard.press('Space');
  await expect(optIn).toBeChecked();
  await page.keyboard.press('Space');
  await expect(optIn).not.toBeChecked();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Download PDF' })).toBeFocused();

  await page.getByRole('link', { name: 'Privacy', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Privacy', level: 1 })).toBeVisible();
  await expect(page.getByText(/no set deletion date/)).toBeVisible();
  await expect(page.getByText(/withdraw your opt-in/)).toBeVisible();
});
