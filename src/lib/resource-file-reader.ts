const maxPdfBytes = 4 * 1024 * 1024;

export function isPdfObjectName(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9]+_[a-f0-9]{64}\.pdf$/.test(value);
}

export { maxPdfBytes };

type ReaderEnvironment = {
  PORTFOLIO_PDF_KEYS: string;
  PORTFOLIO_PDF_READER_TOKEN: string;
  BASEROW_FILES: {
    get(key: string): Promise<{ body: ReadableStream<Uint8Array>; size: number } | null>;
  };
};

async function authorised(header: string | null, token: string) {
  if (!header || !token || token.length < 32) return false;
  // Compare fixed-length digests so the comparison does not reveal a matching prefix.
  const encoder = new TextEncoder();
  const [provided, expected] = await Promise.all([header, `Bearer ${token}`].map(
    (value) => crypto.subtle.digest('SHA-256', encoder.encode(value)),
  ));
  const expectedBytes = new Uint8Array(expected);
  let difference = 0;
  new Uint8Array(provided).forEach((byte, index) => { difference |= byte ^ expectedBytes[index]; });
  return difference === 0;
}

export default {
  async fetch(request: Request, env: ReaderEnvironment) {
    const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.pathname !== '/pdf' ||
        !await authorised(request.headers.get('Authorization'), env.PORTFOLIO_PDF_READER_TOKEN)) {
      return new Response(null, { status: 404, headers });
    }
    const name = url.searchParams.get('file');
    if (!isPdfObjectName(name) || !env.PORTFOLIO_PDF_KEYS.split(/\s+/).includes(name)) {
      return new Response(null, { status: 404, headers });
    }
    const object = await env.BASEROW_FILES.get(`user_files/${name}`);
    if (!object) return new Response(null, { status: 404, headers });
    if (object.size > maxPdfBytes) {
      await object.body.cancel();
      return new Response(null, { status: 413, headers });
    }
    return new Response(object.body, {
      headers: { ...headers, 'Content-Type': 'application/pdf', 'Content-Length': String(object.size) },
    });
  },
};
