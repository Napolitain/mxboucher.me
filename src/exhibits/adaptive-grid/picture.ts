import { at } from '../../lib/at';
import { mix, toHex, type Rgb } from '../../lib/color';
import { BLOCK_STRIDE, splitBlocks, type Blocks } from '../../lib/quadtree';
import { drawTerrain, type TerrainOptions } from '../../lib/terrain';

/** Blocks can halve this many times. */
export const DEPTH = 4;
const TOLERANCE = 0.3;
const SHADES = 7;

/** Rounds up to a number of samples that divides into the largest blocks. */
export function wholeBlocks(length: number, sample: number): number {
    const unit = 2 ** DEPTH;
    return Math.max(1, Math.ceil(length / sample / unit)) * unit;
}

export function computeBlocks(values: Float32Array, options: TerrainOptions): Blocks {
    drawTerrain(values, options);
    return splitBlocks(values, options.cols, options.rows, DEPTH, TOLERANCE);
}

/** From the ground color to ink. The last shade is the accent, for the finest bright blocks. */
export function shadesOf(ground: Rgb, ink: Rgb, accent: Rgb): string[] {
    const steps = Array.from({ length: SHADES }, (_, step) =>
        toHex(mix(ground, ink, 0.035 + 0.8 * (step / (SHADES - 1)) ** 1.7)),
    );
    return [...steps, toHex(accent)];
}

/** Sorts block numbers by shade, so that each color is set only once. */
export function groupByShade({ count, data }: Blocks): number[][] {
    const groups: number[][] = Array.from({ length: SHADES + 1 }, () => []);
    for (let block = 0; block < count; block++) {
        const size = at(data, block * BLOCK_STRIDE + 2);
        const value = at(data, block * BLOCK_STRIDE + 3);
        const shade = size <= 2 && value > 0.8 ? SHADES : Math.round(value * (SHADES - 1));
        groups[shade]?.push(block * BLOCK_STRIDE);
    }
    return groups;
}
