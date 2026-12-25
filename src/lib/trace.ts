import { seededRandom } from './random';

/** One function call in a recorded program run. */
export interface Call {
    thread: number;
    /** How many calls it is nested in. */
    depth: number;
    start: number;
    length: number;
    /** 0 for ordinary calls, up to 1 for the slowest path. */
    heat: number;
}

export interface TraceOptions {
    seed: number;
    threads: number;
    /** Length of the recording. */
    duration: number;
    maxDepth: number;
}

/** Invents a plausible recording: calls that contain shorter calls, with some hot paths. */
export function inventTrace({ seed, threads, duration, maxDepth }: TraceOptions): Call[] {
    const random = seededRandom(seed);
    const calls: Call[] = [];
    const nest = (thread: number, depth: number, start: number, length: number, heat: number) => {
        calls.push({ thread, depth, start, length, heat });
        if (depth + 1 >= maxDepth) return;
        let cursor = start + length * 0.03 * random();
        const end = start + length * 0.98;
        while (cursor < end) {
            const child = Math.min(end - cursor, length * (0.18 + 0.6 * random()));
            const inherits = heat > 0 && random() < 0.7;
            if (child > 0.35 && random() < 0.86 - depth * 0.05)
                nest(thread, depth + 1, cursor, child, inherits ? Math.min(1, heat + 0.18) : 0);
            cursor += child + length * 0.05 * random() + 0.05;
        }
    };
    for (let thread = 0; thread < threads; thread++) {
        let cursor = random() * 2;
        while (cursor < duration) {
            const length = Math.min(duration - cursor, 3 + 9 * random());
            nest(thread, 0, cursor, length, random() < 0.3 ? 0.25 : 0);
            cursor += length + 0.4 + 2.5 * random() ** 2;
        }
    }
    return calls;
}
