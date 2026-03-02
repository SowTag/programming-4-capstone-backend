import * as prettierConfig from 'eslint-config-prettier/prettier';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import js from '@eslint/js';
import json from '@eslint/json';
import prettierPlugin from 'eslint-plugin-prettier';

const customRules = {
    camelcase: [
        'error',
        {
            allow: [
                'map_id',
                'map_data',
                'start_point',
                'destination_point',
                'optimal_path',
                'stopping_points',
                'optimized_path',
                'user_preferences',
            ],
        },
    ],
    'func-names': 'off',
    'func-style': 'off',
    'id-length': ['error', { exceptions: ['x', 'y', 'i', 'p', 'a', 'b', 'f'] }],
    'max-lines': 'off',
    'max-lines-per-function': 'off',
    'max-params': ['error', { max: 4 }],
    'max-statements': 'off',
    'new-cap': 'off',
    'no-bitwise': 'off',
    'no-console': 'off',
    'no-continue': 'off',
    'no-magic-numbers': 'off',
    'no-plusplus': 'off',
    'no-ternary': 'off',
    'no-unused-vars': [
        'error',
        {
            argsIgnorePattern: '^_',
            caughtErrorsIgnorePattern: '^_',
            varsIgnorePattern: '^_',
        },
    ],
    'no-use-before-define': 'off',
    'no-var': 'error',
    'no-warning-comments': 'off',
    'one-var': 'off',
    'prettier/prettier': 'error',
    'require-await': 'off',
    'sort-imports': ['error', { ignoreDeclarationSort: true }],
};

export default defineConfig([
    {
        files: ['**/*.{js,mjs,cjs}', 'bin/www'],
        languageOptions: { globals: globals.node },
        plugins: { js, prettier: prettierPlugin },
        rules: {
            ...js.configs.all.rules,
            ...prettierConfig.rules,
            ...prettierPlugin.configs.recommended.rules,
            ...customRules,
        },
    },
    {
        extends: ['json/recommended'],
        files: ['**/*.json'],
        language: 'json/json',
        plugins: { json },
    },
    {
        extends: ['json/recommended'],
        files: ['**/*.jsonc'],
        language: 'json/jsonc',
        plugins: { json },
    },
    {
        extends: ['json/recommended'],
        files: ['**/*.json5'],
        language: 'json/json5',
        plugins: { json },
    },
]);
