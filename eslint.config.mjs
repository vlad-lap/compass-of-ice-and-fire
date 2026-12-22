import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import tseslint from 'typescript-eslint';

export default defineConfig([
    ...nextVitals,
    ...nextTs,
    globalIgnores([
        '.next/**',
        '.angular/**',
        'dist/**',
        'next-env.d.ts',
        'public/**',
        'scripts/**',
        'qgis/**',
        'geodata/**',
        'data/**',
        'languages/**',
        'src/main.ts',
        'src/app/app.ts',
        'src/app/app.config.ts',
        'src/app/app.routes.ts',
        'src/app/components/**',
        'src/app/pipes/**',
        'src/app/resolvers/**',
        'src/app/services/**',
        'src/app/store/**',
    ]),
    {
        files: ['**/*.ts', '**/*.tsx'],
        extends: [tseslint.configs.stylistic],
        rules: {
            '@typescript-eslint/consistent-type-definitions': 'error',
            '@typescript-eslint/no-misused-new': 'error',
            '@typescript-eslint/no-shadow': 'error',
            '@typescript-eslint/member-ordering': [
                'error',
                {
                    default: [
                        'public-static-field',
                        'public-instance-field',
                        'protected-static-field',
                        'protected-instance-field',
                        'private-static-field',
                        'private-instance-field',
                        'public-constructor',
                        'private-constructor',
                        'public-instance-method',
                        'protected-instance-method',
                        'private-instance-method',
                    ],
                },
            ],
            '@typescript-eslint/ban-ts-comment': [
                'error',
                {
                    'ts-expect-error': 'allow-with-description',
                    'ts-ignore': 'allow-with-description',
                    'ts-nocheck': 'allow-with-description',
                    'ts-check': 'allow-with-description',
                },
            ],
            '@typescript-eslint/no-explicit-any': [
                'error',
                {
                    ignoreRestArgs: true,
                },
            ],
            '@typescript-eslint/no-unused-vars': [
                'error',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    caughtErrorsIgnorePattern: '^_',
                },
            ],
            '@typescript-eslint/no-unused-expressions': [
                'error',
                {
                    allowTernary: true,
                    allowShortCircuit: true,
                },
            ],
            curly: 'error',
            'guard-for-in': 'error',
            'max-len': [
                'error',
                {
                    code: 140,
                },
            ],
            'no-caller': 'error',
            'no-bitwise': 'error',
            'no-console': [
                'error',
                {
                    allow: ['warn', 'error', 'assert'],
                },
            ],
            'no-debugger': 'error',
            'no-shadow': 'off',
            'no-throw-literal': 'off',
            'no-fallthrough': 'error',
            'no-trailing-spaces': 'error',
            'no-var': 'error',
            'prefer-const': 'error',
            quotes: [
                'error',
                'single',
                {
                    avoidEscape: true,
                },
            ],
            eqeqeq: [
                'error',
                'always',
                {
                    null: 'ignore',
                },
            ],
            'no-duplicate-imports': 'error',
        },
    },
]);
