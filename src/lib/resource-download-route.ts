import process from 'node:process';
import type { APIRoute } from 'astro';
import { readPortfolioPdf } from './resource-baserow.ts';
import { downloadResource } from './resource-download.ts';

export const prerender = false;

export const ALL: APIRoute = ({ request }) => downloadResource(request, {
  load: readPortfolioPdf,
  record: async ({ email, resource, requestedAt, portfolioUpdatesOptIn }) => {
    const table = process.env.RESOURCE_BASEROW_TABLE_ID;
    const token = process.env.RESOURCE_BASEROW_TOKEN;
    const environment = process.env.VERCEL_ENV;
    const validTable = environment === 'production' ? table === '299' : table === '301';
    if (!validTable || !token) {
      throw new Error('Resource request storage is unavailable.');
    }

    const response = await fetch(`https://api.data.alpodo.com/api/database/rows/table/${table}/?user_field_names=true`, {
      method: 'POST',
      headers: { Authorization: `Token ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        Email: email,
        Resource: resource,
        'Requested at': requestedAt,
        ...(portfolioUpdatesOptIn ? { 'Portfolio updates opt-in': portfolioUpdatesOptIn } : {}),
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    await response.body?.cancel();
    if (!response.ok) throw new Error('Resource request could not be recorded.');
  },
});
