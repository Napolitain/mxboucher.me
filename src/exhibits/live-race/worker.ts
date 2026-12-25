import { at } from '../../lib/at';
import { compareNearby, comparePairs, type Dots } from '../../lib/contacts';
import { seededRandom } from '../../lib/random';
import type { RaceFrame, RaceRequest } from './messages';

/** Browsers round their clock, so the fast version runs several times per measurement. */
const NEARBY_RUNS = 8;

let dots: Dots = { count: 0, positions: new Float32Array(0), width: 0, height: 0 };
let speeds = new Float32Array(0);

function reset({ count, width, height }: RaceRequest): void {
    const random = seededRandom(count);
    dots = { count, width, height, positions: new Float32Array(count * 2) };
    speeds = new Float32Array(count * 2);
    for (let dot = 0; dot < count; dot++) {
        dots.positions[dot * 2] = random() * width;
        dots.positions[dot * 2 + 1] = random() * height;
        const angle = random() * Math.PI * 2;
        const speed = 0.15 + 0.5 * random();
        speeds[dot * 2] = Math.cos(angle) * speed;
        speeds[dot * 2 + 1] = Math.sin(angle) * speed;
    }
}

function move(): void {
    const { positions } = dots;
    for (let index = 0; index < positions.length; index++) {
        const end = index % 2 ? dots.height : dots.width;
        const next = at(positions, index) + at(speeds, index);
        if (next < 0 || next > end) speeds[index] = -at(speeds, index);
        positions[index] = Math.min(end, Math.max(0, next));
    }
}

function race(reach: number): RaceFrame {
    const start = performance.now();
    const all = comparePairs(dots, reach);
    const middle = performance.now();
    let nearby = compareNearby(dots, reach);
    for (let run = 1; run < NEARBY_RUNS; run++) nearby = compareNearby(dots, reach);
    const end = performance.now();
    // Collecting the pairs to draw is not part of either measurement.
    const links: number[] = [];
    compareNearby(dots, reach, (first, second) => links.push(first, second));
    return {
        positions: dots.positions.slice(),
        links: Uint32Array.from(links),
        allMs: middle - start,
        nearbyMs: (end - middle) / NEARBY_RUNS,
        allPairs: all.pairs,
        nearbyPairs: nearby.pairs,
        allChecks: all.checks,
        nearbyChecks: nearby.checks,
    };
}

addEventListener('message', ({ data }: MessageEvent<RaceRequest>) => {
    const changed =
        data.count !== dots.count || data.width !== dots.width || data.height !== dots.height;
    if (changed) reset(data);
    move();
    const frame = race(data.reach);
    postMessage(frame, { transfer: [frame.positions.buffer, frame.links.buffer] });
});
