import { dirname, resolve, sep } from 'node:path';
import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import ts from 'typescript-eslint';

function importsOnly(allows, message) {
  return {
    meta: { schema: [] },
    create(context) {
      function check(node) {
        if (node.source && !allows(node.source.value, context.filename)) {
          context.report({ node, message });
        }
      }
      return { ImportDeclaration: check, ExportNamedDeclaration: check, ExportAllDeclaration: check };
    },
  };
}

function localPath(source, filename) {
  if (!/^\.\.?\//.test(source)) return '';
  return resolve(dirname(filename), source);
}

const layouts = `${resolve('src/layouts')}${sep}`;
const components = `${resolve('src/components')}${sep}`;
const lib = `${resolve('src/lib')}${sep}`;
const globalStyles = resolve('src/styles/global.css');
const boundaries = {
  rules: {
    'page-imports': importsOnly((source, filename) => {
      const path = localPath(source, filename);
      if (!path) return true;
      if (path.startsWith(layouts) && path.endsWith('.astro')) return true;
      // Blog routes are thin, but they compose feature components and helpers.
      const inDir = (dir) => path === dir.slice(0, -1) || path.startsWith(dir);
      if (filename.includes('/src/pages/resources/') || filename.endsWith('/src/pages/resources.astro')) {
        return path === resolve(lib, 'resources') || path === resolve(lib, 'resource-baserow');
      }
      return filename.includes('/src/pages/blog/') &&
        (inDir(components) || inDir(lib));
    }, 'Pages may import layouts and the helpers for their feature.'),
    'layout-imports': importsOnly((source, filename) =>
      localPath(source, filename) === globalStyles,
    'Layouts may import the global stylesheet only.'),
  },
};

export default [
  { ignores: ['.astro/', '.vercel/', 'dist/', 'playwright-report/', 'test-results/'] },
  {
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: 'error',
      reportUnusedInlineConfigs: 'error',
    },
  },
  { ...js.configs.recommended, files: ['**/*.mjs'] },
  ...ts.configs.recommended.map((config) => ({ ...config, files: ['**/*.ts'] })),
  ...astro.configs.recommended,
  {
    files: ['src/pages/**/*.astro', 'src/layouts/**/*.astro', 'tests/e2e/**/*.ts'],
    plugins: { boundaries },
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: 'ImportExpression', message: 'Use static imports at this boundary.' },
        { selector: 'CallExpression[callee.name="require"]', message: 'Use static imports at this boundary.' },
        { selector: 'CallExpression[callee.object.type="MetaProperty"]', message: 'Use static imports at this boundary.' },
      ],
    },
  },
  {
    files: ['src/pages/**/*.astro'],
    rules: { 'boundaries/page-imports': 'error' },
  },
  {
    files: ['src/layouts/**/*.astro'],
    rules: { 'boundaries/layout-imports': 'error' },
  },
  {
    files: ['tests/e2e/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ regex: '^(?!@playwright/test$|\\./[^./][^/]*$)', message: 'Browser tests use Playwright and HTTP, plus single-file fixtures in the same folder.' }],
      }],
    },
  },
];
