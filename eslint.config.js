/* Lint rules: the recommended sets for JavaScript, TypeScript and React hooks. */
import js from '@eslint/js';
import hooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const globals = Object.fromEntries(['process', 'console', 'URL', 'document', 'window', 'navigator', 'dispatchEvent', 'Event', 'location', 'getComputedStyle', 'innerWidth', 'scrollTo', 'fetch', 'performance', 'PerformanceObserver', 'Buffer'].map((name) => [name, 'readonly']));

export default tseslint.config(
  js.configs.recommended,
  tseslint.configs.recommended,
  { files: ['src/**/*.{ts,tsx}'], ...hooks.configs.flat.recommended },
  { files: ['scripts/**/*.mjs'], languageOptions: { globals } },
  { rules: { '@typescript-eslint/no-unused-expressions': ['error', { allowTernary: true, allowShortCircuit: true }] } },
);
