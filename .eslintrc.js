/* eslint-disable @typescript-eslint/no-var-requires */
const { classNameRules, plgButtonRules, plgAllowedFiles } = require('./eslint/rules.js')

module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true
  },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaFeatures: {
      jsx: true
    },
    ecmaVersion: 'latest',
    sourceType: 'module'
  },
  extends: [
    'eslint:recommended',
    'plugin:import/recommended',
    'plugin:import/typescript',
    'plugin:@typescript-eslint/recommended',
    'plugin:i18next/recommended',

    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended',
    'plugin:tailwindcss/recommended',

    'prettier'
  ],
  plugins: ['@typescript-eslint', 'tailwindcss', 'react', 'react-hooks', 'import', 'prettier', 'i18next'],
  settings: {
    react: {
      version: 'detect'
    },
    'import/resolver': {
      typescript: true,
      node: true
    }
  },
  rules: {
    'tailwindcss/no-contradicting-classname': 'error',
    'import/no-unresolved': 'off',
    'react/prop-types': 'off',
    'react/react-in-jsx-scope': 'off',

    /**
     * Soon it will be converted to "error"
     * once all the old variants are removed
     */
    'no-restricted-syntax': ['error', ...classNameRules, ...plgButtonRules],

    'jsx-a11y/click-events-have-key-events': 'warn',
    'jsx-a11y/no-autofocus': 'off',
    'i18next/no-literal-string': [
      'warn',
      {
        mode: 'jsx-only',
        'jsx-attributes': {
          exclude: ['className', 'data-testid', 'id', 'type', 'size', 'name', 'variant', 'style', 'href', 'target']
        }
      }
    ],

    '@typescript-eslint/no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_'
      }
    ],

    '@typescript-eslint/no-explicit-any': 'warn',

    'tailwindcss/no-custom-classname': 'off'
  },
  ignorePatterns: ['**/dist/**'],
  overrides: [
    {
      // PLG / growth surfaces may use PLG Button variants. Re-declare the base rules (this replaces, not merges).
      files: plgAllowedFiles,
      rules: {
        'no-restricted-syntax': ['error', ...classNameRules]
      }
    },
    {
      files: [
        'packages/ui/**/*.{ts,tsx}',
        'packages/filters/**/*.{ts,tsx}',
        'packages/forms/**/*.{ts,tsx}',
        'packages/pipeline-graph/**/*.{ts,tsx}',
        'packages/core-design-system/**/*.{ts,tsx}',
        'packages/yaml-editor/**/*.{ts,tsx}'
      ],
      rules: {
        'no-restricted-imports': 'off',
        '@typescript-eslint/no-restricted-imports': [
          'error',
          {
            paths: [
              {
                name: 'react-router-dom',
                message: 'Please use only type imports from react-router-dom.',
                allowTypeImports: true
              }
            ]
          }
        ]
      }
    }
  ]
}
