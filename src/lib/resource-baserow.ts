import process from 'node:process';
import { isPdfObjectName, maxPdfBytes } from './resource-file-reader.ts';
import { canDownloadResource, isRoiReportReleased, resources, resourceSourceSlugs, type PublicResource, type ResourceSlug } from './resources.ts';

type Attachment = { name: string };
type PortfolioRow = PublicResource & { slug: string; attachment?: Attachment };
function parseRow(value: unknown): PortfolioRow {
  if (!value || typeof value !== 'object') throw new Error('Invalid portfolio row.');
  const row = value as Record<string, unknown>;
  if (typeof row.Title !== 'string' || !row.Title.trim() ||
      typeof row.Slug !== 'string' || !row.Slug ||
      (row.Description !== null && typeof row.Description !== 'string') ||
      typeof row['Release hold'] !== 'boolean' || !Array.isArray(row.PDF)) {
    throw new Error('Invalid portfolio resource fields.');
  }
  const pdf: unknown = row.PDF.length === 1 ? row.PDF[0] : undefined;
  const name = pdf && typeof pdf === 'object' && 'name' in pdf ? pdf.name : undefined;
  const attachment = isPdfObjectName(name) ? { name } : undefined;
  return {
    slug: row.Slug,
    title: row.Title.trim(),
    description: row.Description?.trim() || row.Title.trim(),
    held: row['Release hold'] || !attachment,
    attachment,
  };
}

async function readRows(filter?: string) {
  const token = process.env.RESOURCE_CATALOGUE_TOKEN;
  if (!token) throw new Error('Portfolio catalogue is unavailable.');
  const endpoint = process.env.RESOURCE_CATALOGUE_URL;
  if (!endpoint) throw new Error('Portfolio catalogue endpoint is unavailable.');
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('Invalid portfolio catalogue URL.');
  }
  url.searchParams.set('user_field_names', 'true');
  url.searchParams.set('size', '200');
  if (filter) url.searchParams.set('filter__field_2812__equal', filter);
  const response = await fetch(url, {
    headers: { Authorization: `Token ${token}` },
    redirect: 'error',
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error('Portfolio catalogue could not be read.');
  }
  const page: unknown = await response.json();
  if (!page || typeof page !== 'object' || !('results' in page) ||
      !Array.isArray(page.results) || !('next' in page) || page.next !== null) {
    throw new Error('Invalid portfolio catalogue response.');
  }
  return page.results.map(parseRow);
}

export async function readBuildResources(): Promise<Record<ResourceSlug, PublicResource>> {
  const slugs = Object.keys(resourceSourceSlugs) as ResourceSlug[];
  if (!process.env.RESOURCE_CATALOGUE_TOKEN && process.env.VERCEL !== '1') {
    // Local static browsing and tests need no live credentials.
    return Object.fromEntries(slugs.map((slug) => [slug, { ...resources[slug], held: false }])) as Record<ResourceSlug, PublicResource>;
  }
  const rows = await readRows();
  return Object.fromEntries(slugs.map((slug) => {
    const matches = rows.filter((row) => row.slug === resourceSourceSlugs[slug]);
    if (matches.length !== 1) throw new Error(`Expected one portfolio row for ${slug}.`);
    const { title, description, held } = matches[0];
    return [slug, { title, description, held }];
  })) as Record<ResourceSlug, PublicResource>;
}

export async function readPortfolioPdf(slug: ResourceSlug) {
  const sourceSlug = resourceSourceSlugs[slug];
  const rows = await readRows(sourceSlug);
  const row = rows.length === 1 && rows[0].slug === sourceSlug ? rows[0] : undefined;
  if (!row?.attachment || !canDownloadResource(slug, isRoiReportReleased(process.env.RESOURCE_ROI_RELEASE_APPROVED), row.held)) {
    throw new Error('Portfolio PDF is unavailable.');
  }
  const endpoint = process.env.RESOURCE_PDF_READER_URL;
  const token = process.env.RESOURCE_PDF_READER_TOKEN;
  if (!endpoint || !token) throw new Error('Private PDF reader is unavailable.');
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/pdf' ||
      url.search || url.hash) {
    throw new Error('Invalid private PDF reader URL.');
  }
  url.searchParams.set('file', row.attachment.name);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
  const size = Number(response.headers.get('Content-Length'));
  if (!response.ok || response.headers.get('Content-Type') !== 'application/pdf' ||
      !Number.isInteger(size) || size < 5 || size > maxPdfBytes) {
    await response.body?.cancel();
    throw new Error('Private PDF could not be read.');
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  const decoder = new TextDecoder();
  const trailer = /\bstartxref\s+(\d+)\s+%%EOF\s*$/.exec(decoder.decode(bytes.subarray(-256)));
  const offset = trailer ? Number(trailer[1]) : -1;
  const crossReference = decoder.decode(bytes.subarray(offset, offset + 48));
  if (bytes.length !== size || decoder.decode(bytes.subarray(0, 5)) !== '%PDF-' ||
      offset < 0 || offset >= bytes.length || !/^(?:xref\s|\d+\s+\d+\s+obj\b)/.test(crossReference)) {
    throw new Error('Invalid portfolio PDF.');
  }
  return bytes;
}
