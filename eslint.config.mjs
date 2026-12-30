import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import tseslint from 'typescript-eslint';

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

export default defineConfig([
  globalIgnores([
    '**/node_modules/**',
    '.next/**',
    'next-env.d.ts',
    'playwright-report/**',
    'src/app/(payload)/admin/importMap.js',
    'src/payload-types.ts',
    'test-results/**',
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  jsxA11y.flatConfigs.recommended,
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
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': 'off',
      'react-hooks/exhaustive-deps': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'simple-import-sort/exports': 'error',
      'simple-import-sort/imports': 'error',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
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
