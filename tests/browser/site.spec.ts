import { expect, test } from '@playwright/test';

test('says who, what and how to get in touch, and only that', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Maxime Boucher');
    await expect(page.locator('footer a')).toHaveText([
        'mxboucher@gmail.com',
        'GitHub',
        'LinkedIn',
    ]);
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('.projects li')).toHaveCount(3);
});

test('every project links to its repository, and to its website if it has one', async ({
    page,
}) => {
    await page.goto('/');
    const links = page.locator('.projects li');
    for (const [index, labels] of [
        ['Website', 'GitHub'],
        ['Website', 'GitHub'],
        ['GitHub'],
    ].entries()) {
        await expect(links.nth(index).getByRole('link')).toHaveText(labels);
        await expect(links.nth(index).getByRole('link').last()).toHaveAttribute(
            'href',
            /^https:\/\/github\.com\//,
        );
    }
});

test('shows the picture of the project that is pointed at or focused', async ({ page }) => {
    await page.goto('/');
    const pictures = page.locator('.projects figure');
    await expect(pictures.nth(0)).toBeVisible();
    await expect(pictures.nth(1)).toBeHidden();
    await page.getByRole('heading', { name: 'codec-bench' }).hover();
    await expect(pictures.nth(1)).toBeVisible();
    await expect(pictures.nth(0)).toBeHidden();
    await page.mouse.move(5, 5);
    await page.getByRole('link', { name: 'GitHub repository of twoptimizer' }).focus();
    await expect(pictures.nth(2)).toBeVisible();
    await expect(pictures.nth(0)).toBeHidden();
});

test('follows the system theme until the visitor chooses, then remembers', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const dark = await background();
    await page.getByRole('button', { name: 'Light / dark' }).click();
    const light = await background();
    expect(light).not.toBe(dark);
    await page.reload();
    expect(await background()).toBe(light);
});

test('fits on one computer screen without scrolling', async ({ page }) => {
    const sizes = [
        [1920, 1080],
        [1440, 900],
        [1280, 680],
        [1024, 700],
    ] as const;
    for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.goto('/');
        const extra = await page.evaluate(
            () => document.documentElement.scrollHeight - innerHeight,
        );
        expect(extra, `${width} by ${height}`).toBeLessThanOrEqual(0);
    }
});

test('works without scripts', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    const pictures = [
        ['/', '.crops'],
        ['/lab/precision/adaptive-grid/', '.adaptive-grid-still'],
    ] as const;
    for (const [path, picture] of pictures) {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page.locator(picture)).toBeVisible();
    }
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
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});

test('sends a strict security policy', async ({ request }) => {
    const policy = (await request.get('/')).headers()['content-security-policy'];
    expect(policy).toContain("default-src 'none'");
    expect(policy).not.toContain('unsafe');
});
