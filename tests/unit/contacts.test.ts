import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { compareNearby, comparePairs, type Dots } from '../../src/lib/contacts';

const dots = fc
    .record({
        width: fc.integer({ min: 1, max: 300 }),
        height: fc.integer({ min: 1, max: 300 }),
        places: fc.array(
            fc.tuple(
                fc.double({ min: 0, max: 1, noNaN: true }),
                fc.double({ min: 0, max: 1, noNaN: true }),
            ),
            { maxLength: 80 },
        ),
    })
    .map(({ width, height, places }): Dots => ({
        width,
        height,
        count: places.length,
        positions: new Float32Array(places.flatMap(([x, y]) => [x * width, y * height])),
    }));

describe('finding touching dots', () => {
    it('gives the same answer both ways, so the race is fair', () => {
        fc.assert(
            fc.property(dots, fc.integer({ min: 1, max: 60 }), (scene, reach) => {
                expect(compareNearby(scene, reach).pairs).toBe(comparePairs(scene, reach).pairs);
            }),
            { numRuns: 500 },
        );
    });

    it('never needs more comparisons, and reports each pair once', () => {
        fc.assert(
            fc.property(dots, fc.integer({ min: 1, max: 60 }), (scene, reach) => {
                const seen = new Set<string>();
                const result = compareNearby(scene, reach, (first, second) => {
                    seen.add([first, second].sort((a, b) => a - b).join());
                });
                expect(seen.size).toBe(result.pairs);
                expect(result.checks).toBeLessThanOrEqual(comparePairs(scene, reach).checks);
            }),
        );
    });

    it('handles an empty scene', () => {
        const empty = { count: 0, positions: new Float32Array(0), width: 10, height: 10 };
        expect(compareNearby(empty, 5)).toEqual({ pairs: 0, checks: 0 });
        expect(comparePairs(empty, 5).pairs).toBe(0);
    });
});
