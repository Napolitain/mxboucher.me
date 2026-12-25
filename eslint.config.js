import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import astro from 'eslint-plugin-astro';
import sonarjs from 'eslint-plugin-sonarjs';
import globals from 'globals';
import ts from 'typescript-eslint';

export default defineConfig(
    globalIgnores([
        'dist/',
        'coverage/',
        'playwright-report/',
        'test-results/',
        '.cache/',
        '.astro/',
        '.wrangler/',
        'docs/',
    ]),
    js.configs.recommended,
    {
        files: ['**/*.{ts,js}'],
        extends: [ts.configs.strictTypeChecked, ts.configs.stylisticTypeChecked],
        languageOptions: {
            parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
        },
        rules: {
            '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
        },
    },
    astro.configs['flat/recommended'],
    astro.configs['flat/jsx-a11y-strict'],
    {
        plugins: { sonarjs },
        rules: {
            complexity: ['error', 10],
            'sonarjs/cognitive-complexity': ['error', 15],
        },
    },
    {
        files: ['src/**', 'public/**', 'redirect/**'],
        languageOptions: { globals: globals.browser },
    },
    {
        files: ['*.config.{ts,js}', 'tests/**', 'tools/**'],
        languageOptions: { globals: globals.node },
    },
    prettier,
);
