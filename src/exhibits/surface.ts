import { parseHex, type Rgb } from '../lib/color';

export interface Palette {
    ground: Rgb;
    ink: Rgb;
    accent: Rgb;
}

/** Colors come from the design tokens, so each look repaints every exhibit. */
export function readPalette(host: HTMLElement): Palette {
    const style = getComputedStyle(host);
    const token = (name: string) => parseHex(style.getPropertyValue(`--color-${name}`));
    return { ground: token('ground'), ink: token('ink'), accent: token('signal') };
}

export function onSchemeChange(change: () => void, signal: AbortSignal): void {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', change, { signal });
}

export function addCanvas(host: HTMLElement): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    (host.querySelector('[data-exhibit-surface]') ?? host).append(canvas);
    return canvas;
}

/** Fits the drawing buffer to the canvas. Dense screens are capped: nobody sees the difference. */
export function fitCanvas(canvas: HTMLCanvasElement, density = 2): number {
    const scale = Math.min(devicePixelRatio, density);
    const width = Math.max(1, Math.round(canvas.clientWidth * scale));
    const height = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    return scale;
}

export interface Loop {
    play(): void;
    pause(): void;
}

/** Calls `draw` with the seconds it has been playing. Time stands still while paused. */
export function createLoop(draw: (time: number) => void, framesPerSecond = 60): Loop {
    let request = 0;
    let time = 0;
    let previous = 0;
    const step = (now: number): void => {
        request = requestAnimationFrame(step);
        const passed = now - previous;
        // The small allowance keeps a 60 Hz screen from skipping frames through rounding.
        if (passed < 1000 / framesPerSecond - 2) return;
        previous = now;
        time += Math.min(passed, 100) / 1000;
        draw(time);
    };
    return {
        play() {
            if (request) return;
            previous = performance.now();
            request = requestAnimationFrame(step);
        },
        pause() {
            cancelAnimationFrame(request);
            request = 0;
        },
    };
}
