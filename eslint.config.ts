import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import pluginVue from 'eslint-plugin-vue';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: [
      '**/dist/**',
      '**/public/**',
      '**/node_modules/**',
      '**/.astro/**',
      '**/*.config.js',
      '**/*.config.ts',
      'coverage/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['*.vue', '**/*.vue'],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
        sourceType: 'module',
      },
    },
  },
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.vue'],
      },
    },
    rules: {
      'no-undef': 'off',
      complexity: ['error', 10],
      'max-depth': ['error', 3],
      'max-lines-per-function': [
        'error',
        { max: 60, skipBlankLines: true, skipComments: true },
      ],
      'max-params': 'off',
      'no-restricted-syntax': [
        'error',
        {
          selector:
            ":function[params.length>4]:not(MethodDefinition[kind='constructor'] > FunctionExpression)",
          message:
            'Functions take at most 4 parameters; class constructors are exempt.',
        },
      ],
      'max-nested-callbacks': ['error', 3],
      'max-statements': ['error', 15],
    },
  },
  prettier,
  {
    rules: {
      'object-curly-spacing': ['error', 'always'],
    },
  },
  {
    files: ['*.vue', '**/*.vue'],
    rules: {
      'vue/object-curly-spacing': ['error', 'always'],
      'vue/mustache-interpolation-spacing': ['error', 'always'],
    },
  },
);
