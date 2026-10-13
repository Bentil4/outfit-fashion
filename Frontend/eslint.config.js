// @ts-check
const eslint = require('@eslint/js');
const { defineConfig, globalIgnores } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

const cleanCodeLimits = {
  'max-depth': ['error', 2],
  'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
  'max-params': ['error', 3],
  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/no-unused-vars': 'error',
};

const boundaryMessage = 'storefront/ and admin/ must never import each other (AD-15).';

const boundaryRule = (forbiddenGroup) => ({
  'no-restricted-imports': [
    'error',
    { patterns: [{ group: [forbiddenGroup], message: boundaryMessage }] },
  ],
});

module.exports = defineConfig([
  globalIgnores([
    'dist/**',
    '.angular/**',
    'node_modules/**',
    'src/app/api-client/**',
    'src/app/shared/ui/**',
  ]),
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      ...cleanCodeLimits,
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      '@angular-eslint/prefer-standalone': 'error',
      '@angular-eslint/no-host-metadata-property': 'off',
      '@angular-eslint/no-input-rename': 'error',
      '@angular-eslint/prefer-inject': 'error',
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/component-class-suffix': 'off',
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: ['app', 'hlm'], style: 'kebab-case' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Property[key.name="standalone"][value.value=true]',
          message: 'standalone is the default in Angular 22: never set standalone: true.',
        },
        {
          selector: 'Decorator[expression.callee.name=/^(HostBinding|HostListener)$/]',
          message: 'Use the host object of @Component/@Directive.',
        },
      ],
    },
  },
  {
    files: ['src/app/storefront/**/*.ts'],
    rules: boundaryRule('**/admin/**'),
  },
  {
    files: ['src/app/admin/**/*.ts'],
    rules: boundaryRule('**/storefront/**'),
  },
  {
    files: ['**/*.spec.ts', 'e2e/**/*.ts'],
    rules: { 'max-lines-per-function': 'off' },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/prefer-ngsrc': 'error',
      '@angular-eslint/template/no-inline-styles': 'error',
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-class-binding': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
    },
  },
]);
