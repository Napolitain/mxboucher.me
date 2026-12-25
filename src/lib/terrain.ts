/** An area kept calm, so that text on top of it stays readable. In units of samples. */
export interface QuietArea {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

export interface TerrainOptions {
    cols: number;
    rows: number;
    /** Seconds. */
    time: number;
    quiet?: readonly QuietArea[] | undefined;
    /** A hill that follows the pointer. In units of samples. */
    pointer?: { x: number; y: number; strength: number } | undefined;
}

interface Hill {
    x: number;
    y: number;
    spread: number;
    height: number;
}

function hills({ cols, rows, time, pointer }: TerrainOptions): Hill[] {
    const reach = Math.max(cols, rows);
    const drift = (speed: number, phase: number) => Math.sin(time * speed + phase);
    const list = [
        {
            x: 0.8 + 0.06 * drift(0.21, 0),
            y: 0.3 + 0.12 * drift(0.17, 1),
            spread: 0.17,
            height: 1.5,
        },
        {
            x: 0.98 + 0.05 * drift(0.13, 2),
            y: 0.9 + 0.1 * drift(0.23, 4),
            spread: 0.2,
            height: -1.2,
        },
        {
            x: 0.36 + 0.1 * drift(0.11, 5),
            y: 1.05 + 0.06 * drift(0.19, 3),
            spread: 0.17,
            height: 1.2,
        },
        {
            x: 0.3 + 0.08 * drift(0.16, 2),
            y: -0.08 + 0.08 * drift(0.14, 0),
            spread: 0.18,
            height: -1.1,
        },
    ].map((hill) => ({ ...hill, x: hill.x * cols, y: hill.y * rows, spread: hill.spread * reach }));
    if (pointer)
        list.push({ x: pointer.x, y: pointer.y, spread: 0.07 * reach, height: pointer.strength });
    return list;
}

/** 0 inside the area, rising to 1 at `margin` samples from its edge. */
export function distanceFrom(area: QuietArea, x: number, y: number, margin: number): number {
    const across = Math.max(area.left - x, 0, x - area.right);
    const down = Math.max(area.top - y, 0, y - area.bottom);
    const part = Math.min(1, Math.hypot(across, down) / margin);
    return part * part * (3 - 2 * part);
}

/** Contour lines of slowly moving hills, from 0 to 1. Steep slopes give fine detail. */
export function drawTerrain(values: Float32Array, options: TerrainOptions): void {
    const { cols, rows, time, quiet = [] } = options;
    const shapes = hills(options);
    const margin = Math.max(cols, rows) * 0.055;
    for (let index = 0; index < cols * rows; index++) {
        const x = index % cols;
        const y = Math.floor(index / cols);
        let height = 0;
        for (const hill of shapes) {
            const distance = ((x - hill.x) ** 2 + (y - hill.y) ** 2) / hill.spread ** 2;
            height += hill.height * Math.exp(-distance);
        }
        const contour = 0.5 - 0.5 * Math.cos(height * 13 - time * 0.35);
        const strength = Math.min(1, Math.abs(height) * 2.2);
        let calm = 1;
        for (const area of quiet) calm = Math.min(calm, distanceFrom(area, x, y, margin));
        values[index] = contour * strength * calm;
    }
}
