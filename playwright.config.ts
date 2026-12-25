import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests/browser',
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 2 : 0,
    reporter: 'list',
    use: {
        baseURL: 'http://127.0.0.1:4173',
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        // Optional system Chromium, useful on NixOS. CI uses Playwright's browser.
        launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
            ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
            : {},
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    fullyParallel: true,
    webServer: {
        // Wrangler also applies public/_headers, so the tests run under the real security policy.
        command: 'pnpm preview',
        url: 'http://127.0.0.1:4173',
        reuseExistingServer: false,
    },
});
