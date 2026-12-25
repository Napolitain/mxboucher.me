/** Measures the built home page as a phone on a slow network. Takes the median of several runs. */
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';

const RUNS = 3;
const PORT = 4174;
const address = `http://127.0.0.1:${PORT}${process.argv[2] ?? '/'}`;
const goals = { performance: 98, accessibility: 100, 'best-practices': 100, seo: 100 };

async function untilReady(): Promise<void> {
    for (let attempt = 0; attempt < 100; attempt++) {
        const ready = await fetch(address).then(
            (response) => response.ok,
            () => false,
        );
        if (ready) return;
        await sleep(200);
    }
    throw new Error(`Nothing answers at ${address}`);
}

const median = (values: number[]): number =>
    values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

const server = spawn(
    'pnpm',
    ['exec', 'wrangler', 'dev', '--ip', '127.0.0.1', '--port', `${PORT}`],
    {
        stdio: 'ignore',
        detached: true,
    },
);
const chrome = await launch({
    chromePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ?? chromium.executablePath(),
    chromeFlags: ['--headless=new', ...(process.env.CI ? ['--no-sandbox'] : [])],
});
try {
    await untilReady();
    const scores = new Map<string, number[]>();
    const failed = new Set<string>();
    // One after the other: runs at the same time would slow each other down.
    for (let run = 0; run < RUNS; run++) {
        const result = await lighthouse(address, { port: chrome.port, logLevel: 'error' });
        if (!result) throw new Error('Lighthouse gave no result');
        const { categories, audits } = result.lhr;
        for (const [name, { score }] of Object.entries(categories))
            scores.set(name, [...(scores.get(name) ?? []), Math.round((score ?? 0) * 100)]);
        for (const audit of Object.values(audits))
            if (audit.score !== null && audit.score < 0.9) failed.add(audit.title);
        const shown = [
            'largest-contentful-paint',
            'total-blocking-time',
            'cumulative-layout-shift',
        ];
        console.info(shown.map((id) => `${id} ${audits[id]?.displayValue ?? '?'}`).join(', '));
    }
    for (const [name, goal] of Object.entries(goals)) {
        const score = median(scores.get(name) ?? []);
        console.info(`${name}: ${score} (at least ${goal})`);
        if (score < goal) process.exitCode = 1;
    }
    if (failed.size) console.info(`To improve: ${[...failed].join('; ')}`);
} finally {
    chrome.kill();
    if (server.pid) process.kill(-server.pid);
}
