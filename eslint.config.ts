import { createRequire } from 'node:module'

import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import type { Linter } from 'eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const require = createRequire(import.meta.url)
const indentEmptyLinesPlugin = require('eslint-plugin-indent-empty-lines')

const basePlugins = {
    'indent-empty-lines': indentEmptyLinesPlugin,
    'simple-import-sort': simpleImportSort,
}

const stylisticRules: Linter.RulesRecord = {
    '@stylistic/indent': ['error', 4, { SwitchCase: 1 }],
    '@stylistic/linebreak-style': ['error', 'unix'],
    '@stylistic/quotes': ['error', 'single'],
    '@stylistic/semi': ['error', 'never'],
    '@stylistic/arrow-parens': ['error', 'as-needed'],
    '@stylistic/comma-dangle': ['error', 'always-multiline'],
    '@stylistic/max-len': ['error', { code: 180 }],
    '@stylistic/block-spacing': ['error', 'always'],
    '@stylistic/space-before-blocks': ['error', 'always'],
    '@stylistic/keyword-spacing': ['error', { before: true, after: true }],
    '@stylistic/object-curly-spacing': 'off',
    '@stylistic/list-style': ['error', {
        overrides: {
            '{}': { singleLine: { spacing: 'always' } },
            '[]': 'off',
            '()': 'off',
            '<>': 'off',
        },
    }],
}

export default tseslint.config(
    {
        ignores: [
            '.next',
            'dist',
            '**/node_modules/**',
            'out/**',
            'coverage',
            '.claude/**',
        ],
    },
    {
        extends: [js.configs.recommended, ...tseslint.configs.recommended],
        files: ['**/*.{ts,tsx}'],
        languageOptions: {
            ecmaVersion: 2020,
            globals: globals.browser,
        },
        plugins: {
            'react-hooks': reactHooks,
            'react-refresh': reactRefresh,
            '@stylistic': stylistic,
            ...basePlugins,
        },
        rules: {
            ...reactHooks.configs.recommended.rules,
            'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
            'linebreak-style': ['error', 'unix'],
            'lines-between-class-members': ['error', 'always', { exceptAfterSingleLine: true }],
            'no-eq-null': 'error',
            radix: ['error', 'always'],
            'simple-import-sort/imports': 'error',
            'simple-import-sort/exports': 'error',
            'indent-empty-lines/indent-empty-lines': ['error', 4],
            'preserve-caught-error': 'off',
            'no-unused-vars': 'off',
            'no-console': 'error',
            '@typescript-eslint/no-explicit-any': 'error',
            ...stylisticRules,
        },
    },
    {
        files: ['api/**/*.ts', 'lib/**/*.ts', 'bin/**/*.ts'],
        rules: {
            'no-console': 'off',
        },
    },
    {
        files: ['app/**/*.tsx'],
        rules: {
            'react-refresh/only-export-components': 'off',
        },
    },
)
