describe('Tools: siteUrl', () => {
    afterEach(() => vi.unstubAllEnvs())

    it.each([
        ['https://site.com/', 'https://site.com'],
        ['https://site.com', 'https://site.com'],
        ['', 'http://localhost:3000'],
    ])('should turn "%s" into "%s"', async (value, expected) => {
        vi.stubEnv('NEXT_PUBLIC_SITE_URL', value)
        vi.resetModules()
        expect((await import('./siteUrl')).siteUrl).toBe(expected)
    })
})
