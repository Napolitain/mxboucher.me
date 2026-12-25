import { expect, test } from '@playwright/test';

test('says who, what and how to get in touch, and only that', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'Maxime Boucher makes software fast.',
    );
    await expect(page.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', /^mailto:/);
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(page.getByRole('contentinfo').getByRole('link')).toHaveCount(3);
    await expect(page.locator('.project')).toHaveCount(3);
});

test('works without scripts', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.adaptive-grid-still')).toBeVisible();
    await context.close();
});

for (const width of [320, 390, 768, 1440])
    test(`never scrolls sideways at ${width} pixels`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        for (const path of [
            '/',
            '/lab/',
            '/lab/precision/live-race/',
            '/lab/cinematic/live-race/',
        ]) {
            await page.goto(path);
            const extra = await page.evaluate(
                () => document.documentElement.scrollWidth - innerWidth,
            );
            expect(extra, path).toBeLessThanOrEqual(0);
        }
    });

test('keeps the lab out of search engines, and unknown pages get a 404', async ({
    page,
    request,
}) => {
    const lab = await request.get('/lab/');
    expect(lab.headers()['x-robots-tag']).toBe('noindex');
    expect(await (await request.get('/sitemap-0.xml')).text()).not.toContain('/lab');
    const missing = await page.goto('/nothing/');
    expect(missing?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('There is nothing here');
});

test('sends a strict security policy', async ({ request }) => {
    const policy = (await request.get('/')).headers()['content-security-policy'];
    expect(policy).toContain("default-src 'none'");
    expect(policy).not.toContain('unsafe');
});
