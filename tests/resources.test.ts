import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  canDownloadResource,
  isRoiReportReleased,
  resources,
  roiReportPath,
  unavailableResourcePaths,
  type ResourceSlug,
} from '../src/lib/resources.ts';

const allAvailable = Object.fromEntries(
  Object.keys(resources).map((slug) => [slug, { held: false }]),
) as Record<ResourceSlug, { held: boolean }>;

test('the held ROI page is excluded until the release flag is set', () => {
  assert.deepEqual([...unavailableResourcePaths(allAvailable, false)], [roiReportPath]);
  assert.equal(unavailableResourcePaths(allAvailable, true).size, 0);
});

test('a Baserow hold excludes any resource page', () => {
  const held = { ...allAvailable, 'tech-stack-audit-checklist': { held: true } };
  assert.ok(
    unavailableResourcePaths(held, true).has('/resources/tech-stack-audit-checklist/'),
  );
});

test('only the exact true value releases the ROI report', () => {
  assert.equal(isRoiReportReleased('true'), true);
  assert.equal(isRoiReportReleased('TRUE'), false);
  assert.equal(isRoiReportReleased('false'), false);
  assert.equal(isRoiReportReleased(undefined), false);
});

test('the ROI download needs both the release flag and no hold', () => {
  assert.equal(canDownloadResource('roi-of-legal-tech-investments-2026', false, false), false);
  assert.equal(canDownloadResource('roi-of-legal-tech-investments-2026', true, false), true);
  assert.equal(canDownloadResource('roi-of-legal-tech-investments-2026', true, true), false);
});
