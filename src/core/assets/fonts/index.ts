import localFont from 'next/font/local'

const poppins = localFont({
    src: [
        { path: './poppins-400.woff2', weight: '400' },
        { path: './poppins-500.woff2', weight: '500' },
        { path: './poppins-600.woff2', weight: '600' },
        { path: './poppins-700.woff2', weight: '700' },
    ],
    variable: '--font-poppins',
    display: 'swap',
})

const rubik = localFont({
    src: './rubik.woff2',
    weight: '400 700',
    variable: '--font-rubik',
    display: 'swap',
})

const lexendExa = localFont({
    src: './lexend-exa.woff2',
    weight: '300 700',
    variable: '--font-lexend',
    display: 'swap',
    // Só rótulos pequenos usam esta fonte: ela não disputa banda com o título.
    preload: false,
})

export const fontVariables = [poppins, rubik, lexendExa]
    .map(font => font.variable)
    .join(' ')
