import { expect, test, type Locator, type Page } from '@playwright/test';

const heroes = ['adaptive-grid', 'live-race', 'trace-flight'];
const looks = ['precision', 'cinematic'];

/** Collects script errors and anything the security policy blocked. */
function watchProblems(page: Page): string[] {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error') problems.push(message.text());
    });
    return problems;
}

/** Whether the picture changes within half a second. */
async function moves(page: Page, canvas: Locator): Promise<boolean> {
    // A moment to finish the frame in progress and the fade-in.
    await page.waitForTimeout(700);
    const before = await canvas.screenshot();
    await page.waitForTimeout(500);
    return !before.equals(await canvas.screenshot());
}

for (const hero of heroes) {
    test.describe(hero, () => {
        for (const look of looks)
            test(`starts in the ${look} look without errors`, async ({ page }) => {
                const problems = watchProblems(page);
                await page.goto(`/lab/${look}/${hero}/`);
                await expect(page.locator('[data-exhibit]')).toHaveAttribute('data-state', 'live');
                await expect(page.locator('canvas')).toBeVisible();
                expect(problems).toEqual([]);
            });

        test('moves, pauses, continues and cleans up', async ({ page }) => {
            await page.goto(`/lab/precision/${hero}/`);
            const canvas = page.locator('canvas');
            await expect(canvas).toBeVisible();
            await canvas.scrollIntoViewIfNeeded();
            expect(await moves(page, canvas)).toBe(true);
            await page.getByRole('button', { name: 'Pause' }).click();
            expect(await moves(page, canvas)).toBe(false);
            await page.getByRole('button', { name: 'Play' }).click();
            expect(await moves(page, canvas)).toBe(true);

            await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide')));
            await expect(canvas).toHaveCount(0);
        });

        test('stays still when the visitor prefers less motion', async ({ page }) => {
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await page.goto(`/lab/precision/${hero}/`);
            const canvas = page.locator('canvas');
            await expect(canvas).toBeVisible();
            await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
            expect(await moves(page, canvas)).toBe(false);
        });
    });
}

test('keeps the static picture when WebGL is missing', async ({ page }) => {
    await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto('/lab/cinematic/trace-flight/');
    await expect(page.locator('[data-exhibit]')).toHaveAttribute('data-state', 'fallback');
    await expect(page.locator('.trace-still')).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Pause' })).toBeHidden();
});

test('both ways of the race find the same pairs, and more dots still work', async ({ page }) => {
    await page.goto('/lab/precision/live-race/');
    await expect(page.locator('[data-ratio]')).toHaveText(/^\d+× faster$/);
    await expect(page.locator('[data-verdict]')).toContainText('with the same');
    await page.getByRole('slider').fill('5000');
    await expect(page.locator('[data-count]')).toHaveText('5,000');
    await expect(page.locator('[data-verdict]')).toContainText('with the same');
});
