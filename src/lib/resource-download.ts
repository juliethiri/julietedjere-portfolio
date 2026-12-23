import { isResourceSlug, portfolioUpdatesConsent, type ResourceSlug } from './resources.ts';

type DownloadRequest = {
  email: string;
  resource: ResourceSlug;
  requestedAt: string;
  portfolioUpdatesOptIn?: typeof portfolioUpdatesConsent.version;
};
type DownloadDependencies = {
  load: (resource: ResourceSlug) => Promise<Uint8Array<ArrayBuffer>>;
  record: (request: DownloadRequest) => Promise<void>;
};

const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex',
  'X-Content-Type-Options': 'nosniff',
};

function errorResponse(status: number, message: string, resource?: ResourceSlug) {
  const back = resource ? `/resources/${resource}/` : '/resources/';
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>PDF download</title><main><h1>${message}</h1><p><a href="${back}">Go back and try again</a></p></main></html>`,
    { status, headers: { ...privateHeaders, 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

async function readForm(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return;

  const limit = 2048;
  const decoder = new TextDecoder();
  let length = 0;
  let data = '';
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) return new URLSearchParams(data + decoder.decode());
      length += chunk.value.byteLength;
      if (length > limit) {
        await reader.cancel();
        return;
      }
      data += decoder.decode(chunk.value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function downloadResource(request: Request, dependencies: DownloadDependencies) {
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { ...privateHeaders, Allow: 'POST' } });
  }
  if (request.headers.get('Origin') !== new URL(request.url).origin) {
    return errorResponse(403, 'Open the resource page to start your download.');
  }
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/x-www-form-urlencoded') {
    return errorResponse(415, 'Open the resource page to start your download.');
  }

  const form = await readForm(request).catch(() => undefined);
  if (!form) return errorResponse(400, 'The download request could not be read.');

  const resource = form.get('resource') ?? '';
  const email = form.get('email')?.trim() ?? '';
  if (!isResourceSlug(resource)) return errorResponse(404, 'That resource could not be found.');
  if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u.test(email) ||
    form.getAll('email').length !== 1 || form.getAll('resource').length !== 1) {
    return errorResponse(400, 'Enter a valid email address to download the PDF.', resource);
  }

  const optInValues = form.getAll(portfolioUpdatesConsent.field);
  const optIn = optInValues[0] === portfolioUpdatesConsent.version;
  if (optInValues.length > 1 || (optInValues.length === 1 && !optIn)) {
    return errorResponse(400, 'Open the resource page and try again.', resource);
  }

  try {
    const pdf = await dependencies.load(resource);
    await dependencies.record({
      email,
      resource,
      requestedAt: new Date().toISOString(),
      ...(optIn ? { portfolioUpdatesOptIn: portfolioUpdatesConsent.version } : {}),
    });
    return new Response(pdf, {
      headers: {
        ...privateHeaders,
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${resource}.pdf"`,
      },
    });
  } catch {
    return errorResponse(503, 'Your download is temporarily unavailable.', resource);
  }
}
