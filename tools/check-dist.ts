/** Checks the built site: how much script the home page loads, and that nothing private is in it. */
import { globSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';
import { person } from '../src/person.ts';
import { findPrivateData } from './privacy.ts';

const DIST = 'dist';
const SCRIPT_BUDGET = 30 * 1024;
const TEXT = `${DIST}/**/*.{html,js,css,json,xml,txt,svg,webmanifest}`;

/** Scripts of a page with everything they import at once. Later downloads do not count. */
function firstScripts(page: string): Set<string> {
    const html = readFileSync(join(DIST, page), 'utf8');
    const found = new Set<string>();
    const add = (file: string): void => {
        if (found.has(file)) return;
        found.add(file);
        const code = readFileSync(file, 'utf8');
        for (const [, path = ''] of code.matchAll(
            /(?:^|[;\s])(?:import|from)\s*["'](\.[^"']+)["']/g,
        ))
            add(normalize(join(dirname(file), path)));
    };
    for (const [, path = ''] of html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g))
        add(join(DIST, path));
    return found;
}

const problems: string[] = [];
const scripts = [...firstScripts('index.html')];
const size = scripts.reduce((total, file) => total + gzipSync(readFileSync(file)).length, 0);
console.info(`First scripts: ${(size / 1024).toFixed(1)} KB compressed, ${scripts.length} file(s)`);
if (scripts.length === 0) problems.push('The home page loads no script, so this check is broken');
if (size > SCRIPT_BUDGET) problems.push(`Over the budget of ${SCRIPT_BUDGET / 1024} KB`);

const files = globSync(TEXT);
if (files.length === 0) problems.push('Nothing is built');
for (const file of files)
    for (const detail of findPrivateData(readFileSync(file, 'utf8'), [person.email]))
        problems.push(`${file} contains "${detail}"`);
console.info(`Private details: searched ${files.length} files`);

for (const problem of problems) console.error(problem);
process.exitCode = problems.length ? 1 : 0;
