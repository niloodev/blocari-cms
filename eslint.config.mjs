import { FlatCompat } from '@eslint/eslintrc'
import eslintConfigPrettier from 'eslint-config-prettier'

const compat = new FlatCompat({
    baseDirectory: import.meta.dirname,
})

/** Camadas de docs/ARCH.md: uma pasta não importa as que estão acima dela. */
const layer = (files, forbidden, message) => ({
    files,
    rules: {
        'no-restricted-imports': [
            'error',
            { patterns: [{ group: forbidden, message }] },
        ],
    },
})

const eslintConfig = [
    {
        ignores: [
            '**/*.test.*',
            '**/*.spec.*',
            '**/__tests__/**',
            '**/__mocks__/**',
        ],
    },
    ...compat.config({
        extends: ['next/core-web-vitals', 'next/typescript', 'prettier'],
    }),
    eslintConfigPrettier,
    {
        rules: {
            'react/display-name': 'off',
            '@typescript-eslint/no-require-imports': 'off',
            '@typescript-eslint/ban-ts-comment': 'off',
            '@typescript-eslint/naming-convention': [
                'error',
                // { selector: 'variable', format: ['camelCase'] },
                { selector: 'typeLike', format: ['PascalCase'] },
                {
                    selector: 'typeParameter',
                    format: ['PascalCase'],
                    prefix: ['T'],
                },

                {
                    selector: 'interface',
                    format: ['PascalCase'],
                },
            ],
        },
    },
    layer(
        ['src/shared/**', 'src/adapters/**'],
        ['@/app/*', '@/modules/*', '@/sets', '@/sets/*', '@/core/*'],
        'shared e adapters não dependem do resto do projeto.',
    ),
    layer(
        ['src/core/models/**', 'src/core/services/**', 'src/core/tools/**'],
        ['@/app/*', '@/modules/*', '@/sets', '@/sets/*', '@/core/controllers/*'],
        'models, services e tools não conhecem controllers nem a interface.',
    ),
    layer(
        ['src/core/controllers/**'],
        ['@/app/*', '@/modules/*', '@/sets', '@/sets/*'],
        'controllers não conhecem a interface.',
    ),
    layer(
        ['src/sets/**', 'src/modules/site/**'],
        [
            '@/app/*',
            '@/modules/editor',
            '@/modules/editor/*',
            '@/core/*',
            '@/shared/libs/heroui',
            '@dnd-kit/*',
            'zod',
        ],
        'Este código vai para todo visitante: nada do editor entra aqui.',
    ),
    layer(
        ['src/modules/editor/**', 'src/modules/auth/**'],
        ['@/app/*', '@/modules/site', '@/modules/site/*', '@/core/services/*'],
        'A interface chega aos dados pelos controllers.',
    ),
    layer(
        ['src/app/**'],
        ['@/core/services/mongodb', 'mongoose', '@/core/models/*/standalone'],
        'As rotas leem pelos models.',
    ),
]

export default eslintConfig
