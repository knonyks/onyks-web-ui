// @ts-check
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import stylistic from '@stylistic/eslint-plugin';
import { configs as litConfigs } from 'eslint-plugin-lit';
import globals from 'globals';

export default tseslint.config(
    {
        ignores: ['dist/**', 'storybook-static/**', 'node_modules/**', 'coverage/**']
    },

    js.configs.recommended,
    ...tseslint.configs.recommended,
    litConfigs['flat/recommended'],

    {
        files: ['**/*.{ts,js,mjs}'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: { ...globals.browser }
        },
        plugins: {
            '@stylistic': stylistic
        },
        rules: {
            // Code quality
            '@typescript-eslint/no-explicit-any': 'warn',
            '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
            '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'separate-type-imports' }],
            'no-console': ['warn', { allow: ['warn', 'error'] }],
            'prefer-const': 'error',
            'eqeqeq': ['warn', 'smart'],

            // Lit
            'lit/no-legacy-template-syntax': 'error',
            'lit/no-useless-template-literals': 'warn',
            'lit/attribute-value-entities': 'error',
            'lit/no-invalid-escape-sequences': 'error',

            // Formatting (project style: Allman braces, 4 spaces, single quotes, semicolons)
            '@stylistic/brace-style': ['error', 'allman', { allowSingleLine: true }],
            '@stylistic/indent': ['error', 4, { SwitchCase: 1 }],
            '@stylistic/quotes': ['error', 'single', { avoidEscape: true, allowTemplateLiterals: 'always' }],
            '@stylistic/semi': ['error', 'always'],
            '@stylistic/comma-dangle': ['error', 'never'],
            '@stylistic/no-trailing-spaces': 'error',
            '@stylistic/eol-last': ['error', 'always'],
            '@stylistic/no-multiple-empty-lines': ['error', { max: 1, maxEOF: 0 }],
            '@stylistic/object-curly-spacing': ['error', 'always'],
            '@stylistic/space-before-blocks': 'error',
            '@stylistic/keyword-spacing': 'error',
            '@stylistic/space-infix-ops': 'error',
            '@stylistic/comma-spacing': 'error',
            '@stylistic/arrow-spacing': 'error'
        }
    },

    {
        // Config files run in Node
        files: ['*.config.{js,ts}', '.storybook/**/*.ts'],
        languageOptions: {
            globals: { ...globals.node }
        }
    }
);
