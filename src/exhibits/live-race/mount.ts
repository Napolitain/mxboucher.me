import { at } from '../../lib/at';
import { toHex } from '../../lib/color';
import {
    addCanvas,
    createLoop,
    fitCanvas,
    onSchemeChange,
    readPalette,
    type Palette,
} from '../surface';
import type { Mount } from '../types';
import type { RaceFrame, RaceRequest } from './messages';

/** How many others a dot touches on average, whatever the size of the screen. */
const TOUCHING = 0.7;
/** How much each new measurement moves the shown average. */
const SMOOTHING = 0.06;

function find<Type extends HTMLElement>(
    host: HTMLElement,
    name: string,
    type: new () => Type,
): Type {
    const element = host.querySelector(`[data-${name}]`);
    if (!(element instanceof type)) throw new Error(`The page has no data-${name}`);
    return element;
}

function scoreboard(host: HTMLElement) {
    const ratio = find(host, 'ratio', HTMLElement);
    const verdict = find(host, 'verdict', HTMLElement);
    const allText = find(host, 'all-ms', HTMLElement);
    const nearbyText = find(host, 'nearby-ms', HTMLElement);
    const nearbyBar = find(host, 'nearby-bar', HTMLMeterElement);
    const whole = new Intl.NumberFormat('en-US');
    const time = (ms: number) => `${ms.toFixed(ms < 1 ? 3 : 1)} ms`;
    let all = 0;
    let nearby = 0;
    let frames = 0;
    return {
        reset() {
            frames = 0;
        },
        add(frame: RaceFrame) {
            const weight = Math.max(SMOOTHING, 1 / ++frames);
            all += (frame.allMs - all) * weight;
            nearby += (frame.nearbyMs - nearby) * weight;
            if (frames % 20 !== 1 || nearby <= 0) return;
            const same = frame.allPairs === frame.nearbyPairs;
            ratio.textContent = `${whole.format(Math.round(all / nearby))}× faster`;
            verdict.textContent = same
                ? `on your device, with the same ${whole.format(frame.allPairs)} touching pairs found.`
                : 'but the answers differ, so this result does not count.';
            allText.textContent = time(all);
            nearbyText.textContent = time(nearby);
            nearbyBar.value = nearby / all;
        },
    };
}

function paint(canvas: HTMLCanvasElement, frame: RaceFrame, colors: Palette): void {
    const pen = canvas.getContext('2d');
    if (!pen) return;
    const scale = canvas.width / Math.max(1, canvas.clientWidth);
    const { positions, links } = frame;
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    pen.fillStyle = toHex(colors.ink);
    pen.globalAlpha = 0.5;
    for (let index = 0; index < positions.length; index += 2)
        pen.fillRect(at(positions, index) - 1, at(positions, index + 1) - 1, 2, 2);
    pen.globalAlpha = 1;
    pen.strokeStyle = toHex(colors.accent);
    pen.lineWidth = 1.5;
    pen.beginPath();
    for (let index = 0; index < links.length; index += 2) {
        const from = at(links, index) * 2;
        const to = at(links, index + 1) * 2;
        pen.moveTo(at(positions, from), at(positions, from + 1));
        pen.lineTo(at(positions, to), at(positions, to + 1));
    }
    pen.stroke();
}

export const mount: Mount = (host) => {
    const canvas = addCanvas(host);
    const slider = find(host, 'dots', HTMLInputElement);
    const countText = find(host, 'count', HTMLElement);
    const score = scoreboard(host);
    const stop = new AbortController();
    const { signal } = stop;
    // Counting happens off the main thread, so even the slow way never blocks scrolling.
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    let colors = readPalette(host);
    let last: RaceFrame | undefined;
    let waiting = false;

    const ask = (): void => {
        if (waiting) return;
        waiting = true;
        const count = slider.valueAsNumber;
        const { clientWidth: width, clientHeight: height } = canvas;
        const reach = Math.max(1, Math.sqrt((TOUCHING * width * height) / (Math.PI * count)));
        const request: RaceRequest = { count, width, height, reach };
        worker.postMessage(request);
    };
    const redraw = (): void => {
        fitCanvas(canvas);
        if (last) paint(canvas, last, colors);
    };
    worker.addEventListener('message', ({ data }: MessageEvent<RaceFrame>) => {
        waiting = false;
        last = data;
        score.add(data);
        redraw();
    });
    slider.addEventListener(
        'input',
        () => {
            countText.textContent = slider.valueAsNumber.toLocaleString('en-US');
            score.reset();
            ask();
        },
        { signal },
    );
    onSchemeChange(() => {
        colors = readPalette(host);
        redraw();
    }, signal);
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    ask();

    const loop = createLoop(ask);
    return {
        ...loop,
        destroy() {
            loop.pause();
            stop.abort();
            observer.disconnect();
            worker.terminate();
            canvas.remove();
        },
    };
};
