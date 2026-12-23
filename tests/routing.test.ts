import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { getTransformedRoutes, type Route } from '@vercel/routing-utils';

const config = JSON.parse(
  await readFile(new URL('../vercel.json', import.meta.url), 'utf8'),
) as { redirects: { source: string; destination: string }[] };

function location(route: Route) {
  return 'headers' in route ? route.headers?.Location : undefined;
}

const { routes, error } = getTransformedRoutes({ redirects: config.redirects });
assert.equal(error, null);
assert.ok(routes);
const compiledRoutes = routes;

test('public paths without a slash redirect to their slash canonical', () => {
  const index = compiledRoutes.findIndex((route) => location(route) === '/$1/');
  assert.notEqual(index, -1);
  const route = compiledRoutes[index];
  assert.ok(route && 'src' in route && route.src);
  const pattern = new RegExp(route.src);

  for (const path of [
    '/about',
    '/blog/a-field-note',
    '/resources/roi-of-legal-tech-investments-2026',
    '/no-such-page',
  ]) {
    const match = pattern.exec(path);
    assert.ok(match, `${path} should redirect`);
    assert.equal(match[1], path.slice(1));
  }

  for (const path of [
    '/',
    '/about/',
    '/keystatic',
    '/keystatic/collection/blog/item/demo',
    '/api/resource-download',
    '/api/keystatic/tree',
    '/favicon.svg',
  ]) {
    assert.equal(pattern.test(path), false, `${path} should not redirect`);
  }
});

test('merged and retired field notes redirect to their replacement', () => {
  const redirects: [string, string][] = [
    ['how-to-send-data-from-javascript-to-bubble-using-the-toolbox-plugin', '/blog/how-to-send-data-from-javascript-to-bubble/'],
    ['send-data-and-trigger-workflows-from-javascript-into-bubble', '/blog/how-to-send-data-from-javascript-to-bubble/'],
    ['how-to-show-a-mobile-menu-icon-on-small-screens-in-bubble-responsive-design', '/blog/how-to-build-a-mobile-menu-in-bubble/'],
    ['show-hide-mobile-menu-in-bubble-with-visiblity-and-custom-states', '/blog/how-to-build-a-mobile-menu-in-bubble/'],
    ['how-to-implement-a-dynamic-search-function-in-your-bubble-app', '/blog/how-to-search-and-filter-in-bubble-io-without-complex-plugins/'],
    ['how-to-control-group-visibility-based-on-loading-states-in-bubble', '/blog/how-to-create-dynamic-loading-texts-in-bubble-no-spinner/'],
    ['understanding-line-items-with-formatter-by-zapier', '/blog/formatter-by-zapier-line-items-and-split-text/'],
    ['understanding-split-text-with-formatter-by-zapier', '/blog/formatter-by-zapier-line-items-and-split-text/'],
    ['how-to-create-a-business-model-canvas-on-notion', '/blog/notion-templates-for-planning-and-research/'],
    ['how-to-coordinate-your-team-with-okrs-free-notion-template', '/blog/notion-templates-for-planning-and-research/'],
    ['how-to-conduct-effective-user-research-free-notion-template', '/blog/notion-templates-for-planning-and-research/'],
    ['turn-anything-into-an-nft-with-nftport-and-opensea', '/blog/'],
  ];

  for (const [slug, destination] of redirects) {
    for (const path of [`/blog/${slug}`, `/blog/${slug}/`]) {
      const route = compiledRoutes.find(
        (entry) =>
          'src' in entry &&
          entry.src &&
          new RegExp(entry.src).test(path) &&
          location(entry) === destination,
      );
      assert.ok(route, `${path} should redirect to ${destination}`);
    }
  }
});

test('the slash redirect runs after the specific redirects', () => {
  const catchAll = compiledRoutes.findIndex((route) => location(route) === '/$1/');
  const tag = compiledRoutes.findIndex((route) =>
    location(route)?.startsWith('/blog/tag/'),
  );
  const post = compiledRoutes.findIndex((route) => location(route) === '/blog/$1/');
  assert.ok(tag >= 0 && tag < catchAll, 'tag redirects run first');
  assert.ok(post >= 0 && post < catchAll, 'post redirects run first');
  assert.equal(catchAll, compiledRoutes.length - 1, 'the catch-all is last');
});
