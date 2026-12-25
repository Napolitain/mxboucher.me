import { at } from './at';

/** Blocks of an image as `x, y, size, value` in a flat array, in units of samples. */
export interface Blocks {
    count: number;
    data: Float32Array;
}

interface Level {
    size: number;
    cols: number;
    rows: number;
    low: Float32Array;
    high: Float32Array;
    sum: Float32Array;
}

export const BLOCK_STRIDE = 4;

function parentLevel(child: Level): Level {
    const cols = child.cols / 2;
    const rows = child.rows / 2;
    const parent: Level = {
        size: child.size * 2,
        cols,
        rows,
        low: new Float32Array(cols * rows),
        high: new Float32Array(cols * rows),
        sum: new Float32Array(cols * rows),
    };
    const { low, high, sum } = child;
    // Written out by hand: this runs for thousands of blocks in every frame.
    for (let index = 0; index < cols * rows; index++) {
        const a = Math.floor(index / cols) * 2 * child.cols + (index % cols) * 2;
        const b = a + 1;
        const c = a + child.cols;
        const d = c + 1;
        parent.low[index] = Math.min(at(low, a), at(low, b), at(low, c), at(low, d));
        parent.high[index] = Math.max(at(high, a), at(high, b), at(high, c), at(high, d));
        parent.sum[index] = at(sum, a) + at(sum, b) + at(sum, c) + at(sum, d);
    }
    return parent;
}

/**
 * Describes an image with as few square blocks as possible, as a video encoder does: blocks stay
 * large where the image is flat, and split where it varies by more than `tolerance`.
 * `cols` and `rows` must be multiples of `2 ** depth`.
 */
export function splitBlocks(
    values: Float32Array,
    cols: number,
    rows: number,
    depth: number,
    tolerance: number,
): Blocks {
    const unit = 2 ** depth;
    if (cols % unit || rows % unit || values.length !== cols * rows)
        throw new Error(`An image of ${cols} by ${rows} does not divide into blocks of ${unit}`);
    let top: Level = { size: 1, cols, rows, low: values, high: values, sum: values };
    const levels = [top];
    for (let step = 0; step < depth; step++) {
        top = parentLevel(top);
        levels.push(top);
    }

    const data = new Float32Array(cols * rows * BLOCK_STRIDE);
    let count = 0;
    const visit = (step: number, col: number, row: number): void => {
        const level = levels[step];
        if (!level) return;
        const index = row * level.cols + col;
        if (step > 0 && at(level.high, index) - at(level.low, index) > tolerance) {
            for (let child = 0; child < 4; child++)
                visit(step - 1, col * 2 + (child & 1), row * 2 + (child >> 1));
            return;
        }
        const place = count * BLOCK_STRIDE;
        data[place] = col * level.size;
        data[place + 1] = row * level.size;
        data[place + 2] = level.size;
        data[place + 3] = at(level.sum, index) / level.size ** 2;
        count++;
    };
    for (let index = 0; index < top.cols * top.rows; index++)
        visit(depth, index % top.cols, Math.floor(index / top.cols));
    return { count, data };
}
