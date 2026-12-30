import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import tailwind from 'eslint-plugin-better-tailwindcss';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import playwright from 'eslint-plugin-playwright';
import reactHooks from 'eslint-plugin-react-hooks';
import regexp from 'eslint-plugin-regexp';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import sonarjs from 'eslint-plugin-sonarjs';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const TYPED = ['**/*.{ts,tsx}'];
const TESTS = ['**/*.test.{ts,mjs}', 'e2e/**'];

const restricted = (...names) => [
  'error',
  {
    paths: names.map(([name, message, importNames]) => ({
      importNames,
      message,
      name,
    })),
  },
];

/** docs/engineering/quality.md says why each plugin is here. */
export default defineConfig([
  globalIgnores([
    '**/node_modules/**',
    '.next/**',
    'coverage/**',
    'next-env.d.ts',
    'playwright-report/**',
    'src/app/(payload)/admin/importMap.js',
    'src/payload-types.ts',
    'test-results/**',
  ]),
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  js.configs.recommended,
  jsxA11y.flatConfigs.recommended,
  regexp.configs.recommended,
  sonarjs.configs.recommended,
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: {
      '@next/next': nextPlugin,
      'react-hooks': reactHooks,
      'simple-import-sort': simpleImportSort,
      'unused-imports': unusedImports,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      'no-unused-vars': 'off',
      'simple-import-sort/exports': 'error',
      'simple-import-sort/imports': 'error',
      // typescript-eslint has the same rule.
      'sonarjs/deprecation': 'off',
      // Payload's access functions answer a boolean or a query, by design.
      'sonarjs/function-return-type': 'off',
      // The tools run `git` and `pnpm` from the developer's own PATH.
      'sonarjs/no-os-command-from-path': 'off',
      // `unused-imports` reports these.
      'sonarjs/no-unused-vars': 'off',
      'sonarjs/unused-import': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    extends: [tseslint.configs.strictTypeChecked],
    files: TYPED,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'inline-type-imports' },
      ],
      // `useSubmit` handles its own failures, so onClick may return its promise.
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true },
      ],
    },
  },
  {
    extends: [reactHooks.configs.flat.recommended],
    files: ['src/**/*.{ts,tsx}'],
    rules: { 'react-hooks/exhaustive-deps': 'error' },
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['src/app/(payload)/**'],
    plugins: { 'better-tailwindcss': tailwind },
    rules: {
      'better-tailwindcss/enforce-canonical-classes': 'error',
      'better-tailwindcss/enforce-consistent-class-order': 'error',
      'better-tailwindcss/no-conflicting-classes': 'error',
      'better-tailwindcss/no-duplicate-classes': 'error',
      'better-tailwindcss/no-unknown-classes': 'error',
    },
    settings: {
      'better-tailwindcss': { entryPoint: 'src/app/[locale]/globals.css' },
    },
  },
  {
    // A test reads JSON and builds fakes: types there would prove nothing.
    files: TESTS,
    rules: {
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/require-await': 'off',
      // It does not see an assertion inside a helper.
      'sonarjs/assertions-in-tests': 'off',
      'sonarjs/no-clear-text-protocols': 'off',
      'sonarjs/no-hardcoded-ip': 'off',
      'sonarjs/no-hardcoded-passwords': 'off',
    },
  },
  {
    ...playwright.configs['flat/recommended'],
    files: ['e2e/**/*.e2e.ts'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/expect-expect': 'error',
      'playwright/no-skipped-test': 'error',
    },
  },
  {
    // One shell grammar in one place. Its tests are the hooks' tests.
    files: ['tools/harness/shell-words.mjs'],
    rules: {
      'sonarjs/cognitive-complexity': 'off',
      'sonarjs/no-nested-conditional': 'off',
    },
  },
  {
    files: ['src/i18n/next-intl.d.ts'],
    rules: { '@typescript-eslint/consistent-type-definitions': 'off' },
  },
  {
    // One way in for each of these. The message says which.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/i18n/**', 'src/lib/ai/anthropic-provider.ts'],
    rules: {
      'no-restricted-imports': restricted(
        ['next/link', 'Use Link from @/i18n/navigation. It keeps the locale.'],
        [
          'next/navigation',
          'Use @/i18n/navigation. It keeps the locale.',
          ['useRouter', 'usePathname'],
        ],
        ['@anthropic-ai/sdk', 'Call generate() from @/lib/ai/generate.']
      ),
    },
  },
  prettier,
]);
