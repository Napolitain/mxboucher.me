import { expect, test } from '@playwright/test';

const names = [
    'realdetail',
    'codec-bench',
    'twoptimizer',
    'NixOS hardening',
    'Liquipedia Calendar',
    'Virtual Piano',
];
const hidden = 'NixOS hardening';

test('says who, what and how to get in touch, and only that', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Maxime Boucher');
    await expect(page.locator('footer a')).toHaveText([
        'mxboucher@gmail.com',
        'GitHub',
        'LinkedIn',
    ]);
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('.projects strong')).toHaveText(names);
});

test('every project links to its repository or says that it is private, and to its website if any', async ({
    page,
}) => {
    await page.goto('/');
    for (const name of names.filter((name) => name !== hidden)) {
        const repository = page.getByRole('link', { name: `GitHub repository of ${name}` });
        await expect(repository).toBeVisible();
        await expect(repository).toHaveAttribute('href', /^https:\/\/github\.com\//);
    }
    const row = page.locator('.projects li').filter({ hasText: hidden });
    await expect(row.locator('.project-links')).toHaveText('Private');
    await expect(row.getByRole('link')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Website of' })).toHaveCount(2);
});

test('pointing at a project shows it, and leaving brings the experience back', async ({ page }) => {
    await page.goto('/');
    const about = page.locator('.about');
    const panels = page.locator('.panel');
    const before = await page.locator('.projects').boundingBox();
    await expect(about).toBeVisible();
    for (const index of names.keys()) {
        await page.locator('.projects summary').nth(index).hover();
        await expect(panels.nth(index)).toBeVisible();
        await expect(panels.filter({ visible: true })).toHaveCount(1);
        await expect(about).toBeHidden();
    }
    expect(await page.locator('.projects').boundingBox()).toEqual(before);
    await page.mouse.move(5, 5);
    await expect(about).toBeVisible();
    await expect(panels.filter({ visible: true })).toHaveCount(0);
});

test('a click or the Enter key keeps one project open', async ({ page }) => {
    await page.goto('/');
    const panels = page.locator('.panel');
    await page.locator('.projects summary').nth(1).click();
    await page.mouse.move(5, 5);
    await expect(panels.nth(1)).toBeVisible();
    await page.locator('.projects summary').nth(3).hover();
    await expect(panels.nth(3)).toBeVisible();
    await expect(panels.nth(1)).toBeHidden();
    await page.mouse.move(5, 5);
    await expect(panels.nth(1)).toBeVisible();
    await page.locator('.projects summary').nth(2).press('Enter');
    await expect(panels.nth(2)).toBeVisible();
    await expect(panels.nth(1)).toBeHidden();
    await page.locator('.projects summary').nth(2).press('Enter');
    await expect(page.locator('.about')).toBeVisible();
});

test('on a phone, a tap opens a project below its name', async ({ browser }) => {
    const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
    });
    const page = await context.newPage();
    await page.goto('/');
    await page.locator('.projects summary').nth(1).tap();
    const name = await page.locator('.projects summary').nth(1).boundingBox();
    const panel = await page.locator('.panel').nth(1).boundingBox();
    const next = await page.locator('.projects summary').nth(2).boundingBox();
    expect(panel?.y).toBeGreaterThan(name?.y ?? Infinity);
    expect(next?.y).toBeGreaterThan(panel?.y ?? Infinity);
    await context.close();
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
        // Hidden overflow counts too: every text must fit in the space beside the list.
        for (const index of names.keys()) {
            await page.locator('.projects summary').nth(index).hover();
            const extra = await page.evaluate((shown) => {
                const panel = document.querySelectorAll('.panel')[shown];
                const page = document.documentElement;
                if (!panel) return Infinity;
                return Math.max(
                    page.scrollHeight - innerHeight,
                    panel.scrollHeight - panel.clientHeight,
                );
            }, index);
            expect(extra, `${names[index]} at ${width} by ${height}`).toBeLessThanOrEqual(0);
        }
    }
});

test('works without scripts', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await page.locator('.projects summary').first().click();
    await expect(page.locator('.crops')).toBeVisible();
    await page.goto('/lab/precision/adaptive-grid/');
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
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});

test('sends a strict security policy', async ({ request }) => {
    const policy = (await request.get('/')).headers()['content-security-policy'];
    expect(policy).toContain("default-src 'none'");
    expect(policy).not.toContain('unsafe');
});
