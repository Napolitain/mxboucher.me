import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { at } from '../../src/lib/at';
import { BLOCK_STRIDE, splitBlocks } from '../../src/lib/quadtree';

const image = fc.array(fc.float({ min: 0, max: 1, noNaN: true }), {
    minLength: 128,
    maxLength: 128,
});

describe('splitBlocks', () => {
    it('covers every sample exactly once, whatever the image', () => {
        fc.assert(
            fc.property(image, fc.double({ min: 0, max: 1, noNaN: true }), (values, tolerance) => {
                const { count, data } = splitBlocks(new Float32Array(values), 16, 8, 3, tolerance);
                const covered = new Uint8Array(128);
                for (let block = 0; block < count; block++) {
                    const place = block * BLOCK_STRIDE;
                    const size = at(data, place + 2);
                    for (let index = 0; index < size * size; index++) {
                        const x = at(data, place) + (index % size);
                        const y = at(data, place + 1) + Math.floor(index / size);
                        covered[y * 16 + x] = at(covered, y * 16 + x) + 1;
                    }
                }
                expect(covered.every((times) => times === 1)).toBe(true);
            }),
        );
    });

    it('keeps the average brightness', () => {
        fc.assert(
            fc.property(image, (values) => {
                const { count, data } = splitBlocks(new Float32Array(values), 16, 8, 3, 0.4);
                let total = 0;
                for (let block = 0; block < count; block++)
                    total += at(data, block * 4 + 3) * at(data, block * 4 + 2) ** 2;
                expect(total).toBeCloseTo(
                    values.reduce((sum, value) => sum + value, 0),
                    3,
                );
            }),
        );
    });

    it('uses the largest blocks for a flat image and splits only near detail', () => {
        const values = new Float32Array(16 * 8);
        expect(splitBlocks(values, 16, 8, 3, 0.1).count).toBe(2);
        values[0] = 1;
        // One block of 8 splits into 3 of 4, then 3 of 2, then 4 single samples.
        expect(splitBlocks(values, 16, 8, 3, 0.1).count).toBe(1 + 3 + 3 + 4);
    });

    it('refuses an image that does not divide into blocks', () => {
        expect(() => splitBlocks(new Float32Array(15 * 8), 15, 8, 3, 0.1)).toThrow('15 by 8');
    });
});
