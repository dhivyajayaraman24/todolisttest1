import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

const reportedJsxComponentNames = [
  'TaskForm',
  'TaskList',
  'ChecklistMark',
  'ThemeIcon',
  'PlusIcon',
  'AlertIcon',
  'ChecklistIcon',
  'LockIcon',
  'StatusPill',
  'EmptyState',
  'LoadError',
  'LoadingState',
  'TaskPageHarness',
].join('|');

export default [
  {
    ignores: ['dist/**', 'node_modules/**'],
  },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
        sourceType: 'module',
      },
    },
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      'no-unused-vars': ['error', {
        varsIgnorePattern: `^(${reportedJsxComponentNames})$`,
      }],
      ...reactHooks.configs.recommended.rules,
    },
  },
  {
    files: ['src/main.jsx'],
    rules: {
      'no-unused-vars': 'off',
    },
  },
  {
    files: ['**/*.test.{cjs,js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest,
      },
    },
  },
  {
    files: ['**/*.test.cjs'],
    languageOptions: {
      sourceType: 'commonjs',
    },
  },
];
