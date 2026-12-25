import { inventTrace, type Call } from '../../lib/trace';

export const THREADS = 14;
export const DURATION = 150;

export function recording(): Call[] {
    return inventTrace({ seed: 41, threads: THREADS, duration: DURATION, maxDepth: 8 });
}
