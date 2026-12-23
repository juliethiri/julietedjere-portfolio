import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { getTransformedRoutes } from '@vercel/routing-utils';
import { readBuildResources } from '../src/lib/resource-baserow.ts';
import { downloadResource } from '../src/lib/resource-download.ts';
import { ALL } from '../src/lib/resource-download-route.ts';
import reader from '../src/lib/resource-file-reader.ts';

const origin = 'https://julietedjere.com';
const url = `${origin}/api/resource-download/`;
const resource = 'generative-ai-due-diligence-framework';
const email = 'reader@example.test';

function samplePdf(label: string) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] >>',
  ];
  let content = `%PDF-1.4\n% ${label}\n`;
  const entries = objects.map((object, index) => {
    const offset = String(content.length).padStart(10, '0');
    content += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return `${offset} 00000 n \n`;
  });
  const xref = content.length;
  content += `xref\n0 4\n0000000000 65535 f \n${entries.join('')}`;
  content += `trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(content);
}

const pdf = samplePdf('Vendor assessment');

function downloadRequest(body = new URLSearchParams({ email, resource }), requestOrigin = origin) {
  return new Request(url, { method: 'POST', headers: { Origin: requestOrigin }, body });
}

test('Vercel allows form submission on both resource detail URLs only', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const { routes, error } = getTransformedRoutes({ headers: config.headers });
  assert.equal(error, null);
  assert.ok(routes);
  const cspFor = (path: string) => routes.flatMap((route) => {
    if (!('src' in route) || typeof route.src !== 'string' || !('headers' in route) ||
      !new RegExp(route.src).test(path)) return [];
    const csp = Object.entries(route.headers ?? {}).find(([key]) => key.toLowerCase() === 'content-security-policy');
    return typeof csp?.[1] === 'string' ? [csp[1]] : [];
  });
  for (const path of [`/resources/${resource}`, `/resources/${resource}/`]) {
    assert.equal(cspFor(path).length, 1);
    assert.match(cspFor(path)[0], /form-action 'self'/);
  }
  assert.match(cspFor('/resources/')[0], /form-action 'none'/);
});

test('a valid request loads the selected PDF, records the request and returns an attachment', async () => {
  const events: string[] = [];
  const response = await downloadResource(downloadRequest(), {
    load: async (slug) => {
      events.push('load');
      assert.equal(slug, resource);
      return pdf;
    },
    record: async (request) => {
      events.push('record');
      assert.deepEqual(Object.keys(request), ['email', 'resource', 'requestedAt']);
      assert.equal(request.email, email);
      assert.equal(request.resource, resource);
      assert.ok(Number.isFinite(Date.parse(request.requestedAt)));
    },
  });

  assert.deepEqual(events, ['load', 'record']);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Content-Type'), 'application/pdf');
  assert.equal(response.headers.get('Content-Disposition'), `attachment; filename="${resource}.pdf"`);
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.deepEqual(await response.bytes(), pdf);
});

test('invalid, cross-origin and oversized requests cannot read a file or write a record', async () => {
  const requests = [
    [new Request(url), 405],
    [downloadRequest(undefined, 'https://example.test'), 403],
    [downloadRequest(new URLSearchParams({ email, resource: '../resources' })), 404],
    [downloadRequest(new URLSearchParams({ email: 'reader', resource })), 400],
    [downloadRequest(new URLSearchParams([['email', email], ['resource', resource], ['email', email]])), 400],
    [downloadRequest(new URLSearchParams({ email, resource, 'portfolio-updates': 'true' })), 400],
    [downloadRequest(new URLSearchParams([
      ['email', email], ['resource', resource], ['portfolio-updates', 'v1'], ['portfolio-updates', 'v1'],
    ])), 400],
    [downloadRequest(new URLSearchParams({ email: 'a'.repeat(3000), resource })), 400],
  ] as const;

  for (const [request, status] of requests) {
    const response = await downloadResource(request, {
      load: async () => assert.fail('PDF should not be read'),
      record: async () => assert.fail('Request should not be stored'),
    });
    assert.equal(response.status, status);
    assert.equal(response.headers.has('Content-Disposition'), false);
    assert.equal(response.headers.get('X-Robots-Tag'), 'noindex');
  }
});

test('a storage failure does not give access or reflect the email', async () => {
  const response = await downloadResource(downloadRequest(), {
    load: async () => pdf,
    record: async () => { throw new Error('storage unavailable'); },
  });
  assert.equal(response.status, 503);
  assert.equal(response.headers.has('Content-Disposition'), false);
  assert.doesNotMatch(await response.text(), /reader@example\.test/);
});

test('portfolio preview looks up the current Baserow attachment without exposing its URL', async (t) => {
  const filename = `file_${'1'.repeat(64)}.pdf`;
  const secondFilename = `file_${'2'.repeat(64)}.pdf`;
  const heldFilename = `file_${'3'.repeat(64)}.pdf`;
  const secondPdf = samplePdf('Contract intake');
  const readerToken = 'preview-secret-for-the-file-reader';
  const api = 'https://api.data.alpodo.com/api/database/rows/table';
  const readerUrl = 'https://reader.example.test/pdf';
  const sourceSlugs = [
    'the-silent-realization-gap', 'gen-ai-due-diligence-framework', 'contract-ai-implementation-kit',
    'questions-ai-vendor', 'ai-agent-readiness-audit', 'tech-stack-audit-checklist',
    'legal-automation-maturity-audit', 'legal-tech-due-diligence', 'clm-tier-fit-assessment',
    'migrate-clio-30-days', 'agentic-ediscovery-matrix', 'document-automation-protocol',
    'state-of-legal-tech-2025', 'roi-legal-tech-investments-2025',
  ];
  const fields = sourceSlugs.map((slug) => ({
    Slug: slug,
    Title: `Baserow title: ${slug}`,
    Description: `Baserow description: ${slug}`,
    'Release hold': false,
    PDF: [{ name: filename, url: 'https://public.example.test/do-not-use.pdf' }],
  }));
  fields.push({
    Slug: 'contract-intake-metadata-pipeline',
    Title: 'Contract Intake & Metadata Pipeline',
    Description: 'Contract intake description',
    'Release hold': false,
    PDF: [{ name: secondFilename, url: 'https://public.example.test/contract-intake.pdf' }],
  });
  const env = {
    RESOURCE_CATALOGUE_TOKEN: 'test-catalogue',
    RESOURCE_PDF_READER_URL: readerUrl,
    RESOURCE_PDF_READER_TOKEN: readerToken,
    RESOURCE_BASEROW_TABLE_ID: '301',
    RESOURCE_BASEROW_TOKEN: 'test-requests',
    VERCEL_ENV: 'preview',
  };
  const previous = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]));
  Object.assign(process.env, env);
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  const requests: string[] = [];
  const records: Array<Record<string, unknown>> = [];
  let held = false;
  let attachmentMissing = false;
  let wrongAttachment = false;
  let damaged = false;
  let writeFails = false;
  const store = {
    PORTFOLIO_PDF_KEYS: `${filename} ${secondFilename}`,
    PORTFOLIO_PDF_READER_TOKEN: readerToken,
    BASEROW_FILES: {
      async get(key: string) {
        assert.ok([`user_files/${filename}`, `user_files/${secondFilename}`].includes(key));
        const file = key === `user_files/${filename}` ? pdf : secondPdf;
        const bytes = damaged ? file.subarray(0, file.length - 8) : file;
        return { body: new Blob([bytes]).stream(), size: bytes.length };
      },
    },
  };
  t.mock.method(globalThis, 'fetch', async (input: URL | string, options?: RequestInit) => {
    const target = new URL(input);
    const path = `${target.origin}${target.pathname}`;
    requests.push(path);
    if (path === `${api}/304/`) {
      assert.equal(new Headers(options?.headers).get('Authorization'), 'Token test-catalogue');
      const slug = target.searchParams.get('filter__field_2812__equal');
      const rows = slug ? fields.filter((row) => row.Slug === slug) : fields;
      return Response.json({ next: null, results: rows.map((row) => ({
        ...row,
        'Release hold': held,
        PDF: attachmentMissing ? [] : wrongAttachment ? [{ name: heldFilename }] : row.PDF,
      })) });
    }
    if (path === readerUrl) {
      assert.doesNotMatch(target.href, /reader%40example\.test/);
      return reader.fetch(new Request(target, options), store);
    }
    assert.equal(path, `${api}/301/`);
    assert.equal(new Headers(options?.headers).get('Authorization'), 'Token test-requests');
    assert.equal(options?.method, 'POST');
    records.push(JSON.parse(String(options?.body)));
    return Response.json({}, { status: writeFails ? 503 : 201 });
  });

  const catalogue = await readBuildResources();
  assert.equal(catalogue[resource].title, 'Baserow title: gen-ai-due-diligence-framework');
  assert.equal(Object.keys(catalogue).length, 15);
  assert.doesNotMatch(JSON.stringify(catalogue), /public\.example|\.pdf/);

  const optInForm = new URLSearchParams({ email, resource, 'portfolio-updates': 'v1' });
  const submit = (form?: URLSearchParams) => ALL({ request: downloadRequest(form) } as Parameters<typeof ALL>[0]);
  const response = await submit();
  assert.deepEqual(await response.bytes(), pdf);
  assert.deepEqual(requests.splice(0), [`${api}/304/`, `${api}/304/`, readerUrl, `${api}/301/`]);
  const downloadRecord = records.shift();
  assert.deepEqual(downloadRecord, {
    Email: email, Resource: resource, 'Requested at': downloadRecord?.['Requested at'],
  });
  const optedIn = await submit(optInForm);
  assert.equal(optedIn.status, 200);
  assert.deepEqual(await optedIn.bytes(), pdf);
  assert.deepEqual(requests.splice(0), [`${api}/304/`, readerUrl, `${api}/301/`]);
  const optInRecord = records.shift();
  assert.deepEqual(optInRecord, {
    Email: email, Resource: resource, 'Requested at': optInRecord?.['Requested at'],
    'Portfolio updates opt-in': 'v1',
  });
  const second = await ALL({
    request: downloadRequest(new URLSearchParams({ email, resource: 'contract-intake-and-metadata-pipeline' })),
  } as Parameters<typeof ALL>[0]);
  assert.deepEqual(await second.bytes(), secondPdf);
  assert.deepEqual(requests.splice(0), [`${api}/304/`, readerUrl, `${api}/301/`]);

  held = true;
  assert.equal((await submit()).status, 503);
  assert.deepEqual(requests.splice(0), [`${api}/304/`]);
  held = false;
  attachmentMissing = true;
  assert.equal((await submit()).status, 503);
  assert.deepEqual(requests.splice(0), [`${api}/304/`]);
  attachmentMissing = false;
  wrongAttachment = true;
  assert.equal((await submit()).status, 503);
  assert.deepEqual(requests.splice(0), [`${api}/304/`, readerUrl]);
  wrongAttachment = false;
  damaged = true;
  assert.equal((await submit()).status, 503);
  assert.deepEqual(requests.splice(0), [`${api}/304/`, readerUrl]);
  damaged = false;
  writeFails = true;
  const failed = await submit(optInForm);
  assert.equal(failed.status, 503);
  assert.equal(failed.headers.has('Content-Disposition'), false);
  assert.equal(records.at(-1)?.['Portfolio updates opt-in'], 'v1');
  requests.splice(0);

  process.env.RESOURCE_BASEROW_TABLE_ID = '299';
  assert.equal((await submit()).status, 503);
  assert.deepEqual(requests, [`${api}/304/`, readerUrl]);

  const anonymous = await reader.fetch(new Request(`${readerUrl}?file=${filename}`), store);
  assert.equal(anonymous.status, 404);
  const unlisted = await reader.fetch(new Request(`${readerUrl}?file=other_${'2'.repeat(64)}.pdf`, {
    headers: { Authorization: `Bearer ${readerToken}` },
  }), store);
  assert.equal(unlisted.status, 404);
});
