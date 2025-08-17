import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { globalIgnores } from 'eslint/config'
import unicorn from 'eslint-plugin-unicorn'
import jest from 'eslint-plugin-jest'
import onlyWarn from 'eslint-plugin-only-warn'
import importPlugin from 'eslint-plugin-import'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
      'plugin:prettier/recommended',
      'plugin:@typescript-eslint/recommended-type-checked',
      'plugin:import/recommended',
      'plugin:unicorn/recommended',
      'plugin:import/typescript',
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      prettier: require('eslint-plugin-prettier'),
      '@typescript-eslint': require('@typescript-eslint/eslint-plugin'),
      jest: require('eslint-plugin-jest'),
      'only-warn': require('eslint-plugin-only-warn'),
      import: require('eslint-plugin-import'),
      unicorn: require('eslint-plugin-unicorn'),
    },
    rules: {
      'prettier/prettier': 'error',
      'prettier/prettier': ['error', { endOfLine: 'auto' }],
      'unicorn/no-array-callback-reference': 'off',
      'unicorn/no-array-method-this-argument': 'off',
      'unicorn/no-array-reduce': 'off',
      'unicorn/no-null': 'off',
      'unicorn/prefer-module': 'off',
      'unicorn/prevent-abbreviations': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
        },
      ],
      'import/no-cycle': 'error',
      'import/order': [
        'error',
        {
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling'],
        },
      ],
    },
    settings: {
      'import/resolver': {
        typescript: {},
      },
    },
    env: {
      node: true,
    },
    root: true,
    overrides: [
      {
        files: ['migrations/*.ts'],
        rules: {
          'unicorn/filename-case': 'off',
        },
      },
      {
        files: ['**/*.integration-test.ts', '**/*.test.ts'],
        rules: {
          '@typescript-eslint/unbound-method': 'off',
        },
      },
    ],
  },
])
