# Juliet Edjere portfolio

Source for [julietedjere.com](https://julietedjere.com), a personal portfolio
covering operations, data and legal technology. Built with Astro, React and
Markdoc, with optional Keystatic content editing.

## Local development

Use Node 24 as recorded in `.node-version` and npm from `.npmrc`.

```sh
npm ci
npm run dev
```

Useful checks:

```sh
npm run typecheck
npm run lint
npm run build
npm run preview
```

The static site build runs with `SKIP_KEYSTATIC=true` and needs no live
credentials. Optional environment names are documented in `.env.example`;
never commit real tokens or `.env.local`.

## Structure

- `src/pages/`: site pages and case studies
- `src/components/`, `src/layouts/`: presentation
- `src/content/blog/`: Markdoc articles
- `src/lib/`: resource catalogue and download helpers
- `public/`: static assets, fonts and downloadable resources
- `tests/e2e/`: Playwright browser coverage

Third-party fonts, icons and other files keep their own licence notices.
