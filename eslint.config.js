import js from '@eslint/js';
import hooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

// Layers only import downwards: features -> ui / store -> domain.
const forbid = (files, patterns, message) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns: [{ group: patterns, message }] }] },
});

export default tseslint.config(
  { ignores: ['dist', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  hooks.configs.flat.recommended,
  forbid(
    ['src/domain/**'],
    ['react', 'react-dom', 'zustand', 'zustand/*', '**/store/*', '**/ui/*', '**/features/*'],
    'The domain is plain TypeScript. It knows nothing about React, storage or the screen.',
  ),
  forbid(['src/store/**'], ['react', '**/ui/*', '**/features/*'], 'The store may only use the domain.'),
  forbid(
    ['src/ui/**'],
    ['**/store/*', '**/features/*', '**/domain/*'],
    'UI components get everything through props, so they can be reused and tested alone.',
  ),
);
