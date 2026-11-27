import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node }
    },
    rules: {
      ...js.configs.recommended.rules,
      'prefer-const': 'error',
      'quotes': ['error', 'single', { avoidEscape: true, allowTemplateLiterals: true }],
      'semi': ['error', 'always'],
      'comma-dangle': ['error', 'never'],
      'object-curly-spacing': ['error', 'always'],
      'array-bracket-spacing': ['error', 'never'],
      'space-before-function-paren': ['error', 'never'],
      'keyword-spacing': 'error',
      'space-infix-ops': 'error',
      'eol-last': 'error',
      'no-trailing-spaces': 'error',
      'no-multiple-empty-lines': ['error', { max: 2, maxEOF: 1 }],
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-console': 'off',
      'no-debugger': 'warn',
      'no-alert': 'warn',
      'no-var': 'error',
      'eqeqeq': ['error', 'always'],
      'curly': ['error', 'all'],
      'indent': ['error', 2, { SwitchCase: 1 }],
      'no-implicit-globals': 'error',
      'no-return-assign': 'error',
      'prefer-template': 'error',
      'prefer-arrow-callback': 'error',
      'require-await': 'warn',
      'no-async-promise-executor': 'error',
      'no-throw-literal': 'error',
      'prefer-promise-reject-errors': 'error'
    }
  },
  {
    // tests/ stays as upstream wrote it, so it can be synced from framework-benchmarks
    ignores: ['node_modules/', 'dist/', 'public/', 'tests/', 'test-results/', 'playwright-report/']
  }
];
