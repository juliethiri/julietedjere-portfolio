import process from 'node:process';
import { URL } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import markdoc from '@astrojs/markdoc';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';
import { readBuildResources } from './src/lib/resource-baserow.ts';
import { isRoiReportReleased, unavailableResourcePaths } from './src/lib/resources.ts';

// Keystatic mounts its admin routes in development. The static build skips the
// admin and the adapter; the admin build adds both for Vercel.
const skipKeystatic = process.env.SKIP_KEYSTATIC === 'true';
const roiReportReleased = isRoiReportReleased(process.env.RESOURCE_ROI_RELEASE_APPROVED);
let unavailablePaths;

function getUnavailablePaths() {
  unavailablePaths ??= readBuildResources().then((catalogue) =>
    unavailableResourcePaths(catalogue, roiReportReleased),
  );
  return unavailablePaths;
}
const resourceDownloads = {
  name: 'portfolio-resource-downloads',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      injectRoute({
        pattern: '/api/resource-download',
        entrypoint: './src/lib/resource-download-route.ts',
        prerender: false,
      });
    },
  },
};

export default defineConfig({
  site: 'https://julietedjere.com',
  output: 'static',
  adapter: skipKeystatic ? undefined : vercel(),
  build: { inlineStylesheets: 'never' },
  trailingSlash: skipKeystatic ? 'always' : 'ignore',
  integrations: [
    markdoc(),
    react(),
    ...(skipKeystatic ? [] : [keystatic(), resourceDownloads]),
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        return path !== '/404/' && path !== '/404';
      },
      serialize: async (item) => {
        const paths = await getUnavailablePaths();
        return paths.has(new URL(item.url).pathname) ? undefined : item;
      },
    }),
  ],
  devToolbar: { enabled: false },
});
