import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { at } from '../../src/lib/at';
import { cameraMatrix } from '../../src/lib/camera';
import { mix, parseHex, toHex } from '../../src/lib/color';
import { distanceFrom, drawTerrain } from '../../src/lib/terrain';
import { inventTrace } from '../../src/lib/trace';

describe('colors', () => {
    it('survive a round trip', () => {
        fc.assert(
            fc.property(fc.integer({ min: 0, max: 0xffffff }), (value) => {
                const hex = `#${value.toString(16).padStart(6, '0')}`;
                expect(toHex(parseHex(hex))).toBe(hex);
            }),
        );
    });

    it('read the short form and refuse anything else', () => {
        expect(parseHex(' #f0a ')).toEqual([255, 0, 170]);
        expect(() => parseHex('red')).toThrow('"red"');
        expect(() => parseHex('')).toThrow();
    });

    it('mix within the two ends', () => {
        expect(mix([0, 0, 0], [100, 200, 50], 0.5)).toEqual([50, 100, 25]);
        expect(mix([0, 0, 0], [100, 200, 50], 7)).toEqual([100, 200, 50]);
    });
});

describe('terrain', () => {
    const quiet = [{ left: 4, top: 4, right: 20, bottom: 12 }];

    it('stays between 0 and 1, and is flat behind text', () => {
        fc.assert(
            fc.property(fc.double({ min: 0, max: 1e4, noNaN: true }), (time) => {
                const values = new Float32Array(48 * 32);
                const pointer = { x: 10, y: 8, strength: 0.9 };
                drawTerrain(values, { cols: 48, rows: 32, time, quiet, pointer });
                expect(values.every((value) => value >= 0 && value <= 1)).toBe(true);
                expect(at(values, 8 * 48 + 10)).toBe(0);
            }),
        );
    });

    it('fades in over the margin', () => {
        const [area] = quiet;
        if (!area) throw new Error('No area');
        expect(distanceFrom(area, 5, 5, 10)).toBe(0);
        expect(distanceFrom(area, 25, 5, 10)).toBeCloseTo(0.5);
        expect(distanceFrom(area, 90, 5, 10)).toBe(1);
    });
});

describe('recording', () => {
    const options = { seed: 3, threads: 4, duration: 60, maxDepth: 6 };
    const calls = inventTrace(options);

    it('is the same every time', () => {
        expect(inventTrace(options)).toEqual(calls);
    });

    it('nests every call inside one that is a level lower', () => {
        for (const call of calls.filter(({ depth }) => depth > 0)) {
            const parent = calls.find(
                (other) =>
                    other.thread === call.thread &&
                    other.depth === call.depth - 1 &&
                    other.start <= call.start &&
                    other.start + other.length >= call.start + call.length - 1e-9,
            );
            expect(parent).toBeDefined();
        }
        expect(Math.max(...calls.map(({ depth }) => depth))).toBeLessThan(6);
        expect(calls.every(({ start, length }) => start + length <= 60 + 1e-9)).toBe(true);
    });
});

describe('camera', () => {
    const matrix = cameraMatrix({
        eye: [0, 0, 5],
        target: [0, 0, 0],
        angle: Math.PI / 2,
        aspect: 2,
        near: 1,
        far: 100,
    });
    const project = (x: number, y: number, z: number) => {
        const row = (index: number) =>
            at(matrix, index) * x +
            at(matrix, index + 4) * y +
            at(matrix, index + 8) * z +
            at(matrix, index + 12);
        return [row(0) / row(3), row(1) / row(3), row(2) / row(3)] as const;
    };

    it('puts the target in the middle, and near and far at the ends', () => {
        expect(project(0, 0, 0)[0]).toBeCloseTo(0);
        expect(project(0, 0, 0)[1]).toBeCloseTo(0);
        expect(project(0, 0, 4)[2]).toBeCloseTo(-1);
        expect(project(0, 0, -95)[2]).toBeCloseTo(1);
    });

    it('fits the angle of view and the aspect', () => {
        expect(project(0, 5, 0)[1]).toBeCloseTo(1);
        expect(project(10, 0, 0)[0]).toBeCloseTo(1);
    });
});
