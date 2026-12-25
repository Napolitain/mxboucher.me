import { toHex } from '../../lib/color';
import { at } from '../../lib/at';
import type { Blocks } from '../../lib/quadtree';
import type { QuietArea } from '../../lib/terrain';
import { addCanvas, createLoop, fitCanvas, onSchemeChange, readPalette } from '../surface';
import type { Mount } from '../types';
import { computeBlocks, groupByShade, shadesOf, wholeBlocks } from './picture';

/** Side of the smallest block in CSS pixels. */
const SAMPLE = 8;
const START_TIME = 0;

/** Finds the text in front of the picture, so the picture stays calm there. */
function quietAreas(canvas: HTMLCanvasElement): QuietArea[] {
    const origin = canvas.getBoundingClientRect();
    return Array.from(document.querySelectorAll('[data-quiet]'))
        .map((text) => text.getBoundingClientRect())
        .filter((box) => box.bottom > origin.top && box.top < origin.bottom)
        .map((box) => ({
            left: (box.left - origin.left) / SAMPLE,
            top: (box.top - origin.top) / SAMPLE,
            right: (box.right - origin.left) / SAMPLE,
            bottom: (box.bottom - origin.top) / SAMPLE,
        }));
}

export const mount: Mount = (host) => {
    const canvas = addCanvas(host);
    const pen = canvas.getContext('2d', { alpha: false });
    if (!pen) throw new Error('Canvas 2D is missing');
    const stop = new AbortController();
    const format = new Intl.NumberFormat('en-US');
    const blockText = host.querySelector('[data-blocks]');
    const sampleText = host.querySelector('[data-samples]');
    const pointer = { x: 0, y: 0, strength: 0, target: 0 };

    let cols = 0;
    let rows = 0;
    let scale = 1;
    let time = START_TIME;
    let values = new Float32Array(0);
    let quiet: QuietArea[] = [];
    let shades: string[] = [];
    let gapColor = '#000';
    let lastText = -1;

    const paint = (blocks: Blocks): void => {
        const side = SAMPLE * scale;
        const gap = Math.max(1, Math.round(scale));
        for (const [shade, group] of groupByShade(blocks).entries()) {
            if (!group.length) continue;
            pen.fillStyle = shades[shade] ?? '#000';
            for (const place of group) {
                const size = at(blocks.data, place + 2) * side;
                const x = at(blocks.data, place) * side;
                const y = at(blocks.data, place + 1) * side;
                pen.fillRect(
                    Math.round(x),
                    Math.round(y),
                    Math.round(size) - gap,
                    Math.round(size) - gap,
                );
            }
        }
    };
    const draw = (now: number): void => {
        time = now;
        pointer.strength += (pointer.target - pointer.strength) * 0.08;
        const blocks = computeBlocks(values, { cols, rows, time, quiet, pointer });
        pen.fillStyle = gapColor;
        pen.fillRect(0, 0, canvas.width, canvas.height);
        paint(blocks);
        // Numbers that change in every frame cannot be read.
        if (Math.abs(now - lastText) < 0.5) return;
        lastText = now;
        if (blockText) blockText.textContent = format.format(blocks.count);
        if (sampleText) sampleText.textContent = format.format(cols * rows);
    };
    const resize = (): void => {
        scale = fitCanvas(canvas);
        cols = wholeBlocks(canvas.clientWidth, SAMPLE);
        rows = wholeBlocks(canvas.clientHeight, SAMPLE);
        values = new Float32Array(cols * rows);
        quiet = quietAreas(canvas);
        lastText = -1;
        draw(time);
    };
    const recolor = (): void => {
        const { ground, ink, accent } = readPalette(host);
        shades = shadesOf(ground, ink, accent);
        gapColor = toHex(ground);
    };

    recolor();
    resize();
    onSchemeChange(() => {
        recolor();
        draw(time);
    }, stop.signal);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const area = host.parentElement ?? host;
    area.addEventListener(
        'pointermove',
        (event) => {
            const origin = canvas.getBoundingClientRect();
            pointer.x = (event.clientX - origin.left) / SAMPLE;
            pointer.y = (event.clientY - origin.top) / SAMPLE;
            pointer.target = 0.9;
        },
        { signal: stop.signal, passive: true },
    );
    area.addEventListener('pointerleave', () => (pointer.target = 0), { signal: stop.signal });

    const loop = createLoop(draw, 30);
    return {
        ...loop,
        destroy() {
            loop.pause();
            stop.abort();
            observer.disconnect();
            canvas.remove();
        },
    };
};
