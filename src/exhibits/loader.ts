import { shouldPlay, wantsMotion, type PlaybackState } from '../lib/playback';
import { loadExhibit } from './registry';
import type { Exhibit } from './types';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

class Stage {
    private exhibit: Exhibit | undefined;
    private started = false;
    private readonly state: PlaybackState = {
        visible: false,
        hidden: document.hidden,
        reducedMotion: reducedMotion.matches,
        choice: undefined,
    };
    private readonly host: HTMLElement;
    private readonly button: HTMLButtonElement | null;

    constructor(host: HTMLElement) {
        this.host = host;
        this.button = host.querySelector('[data-exhibit-toggle]');
        this.button?.addEventListener('click', () => {
            this.update({ choice: wantsMotion(this.state) ? 'pause' : 'play' });
        });
    }

    update(change: Partial<PlaybackState>): void {
        Object.assign(this.state, change);
        if (shouldPlay(this.state)) this.exhibit?.play();
        else this.exhibit?.pause();
        if (!this.button || !this.exhibit) return;
        this.button.hidden = false;
        this.button.textContent = wantsMotion(this.state) ? 'Pause' : 'Play';
    }

    /** Loads the exhibit's code. If anything fails, the static picture stays. */
    async start(): Promise<void> {
        if (this.started) return;
        this.started = true;
        try {
            const mount = await loadExhibit(this.host.dataset.exhibit ?? '');
            this.exhibit = await mount(this.host);
            this.host.dataset.state = 'live';
            this.update({});
        } catch (error) {
            this.host.dataset.state = 'fallback';
            console.info('Showing the static picture instead:', error);
        }
    }

    stop(): void {
        this.exhibit?.destroy();
        this.exhibit = undefined;
        this.started = false;
        delete this.host.dataset.state;
    }
}

function run(): void {
    // Keyed by the surface: a layout may give the exhibit itself no box to observe.
    const stages = new Map<Element, Stage>();
    for (const host of document.querySelectorAll<HTMLElement>('[data-exhibit]'))
        stages.set(host.querySelector('[data-exhibit-surface]') ?? host, new Stage(host));
    const all = (change: Partial<PlaybackState>) => {
        for (const stage of stages.values()) stage.update(change);
    };

    const near = new IntersectionObserver(
        (entries) => {
            for (const entry of entries)
                if (entry.isIntersecting) void stages.get(entry.target)?.start();
        },
        { rootMargin: '400px' },
    );
    const seen = new IntersectionObserver((entries) => {
        for (const entry of entries)
            stages.get(entry.target)?.update({ visible: entry.isIntersecting });
    });
    for (const surface of stages.keys()) {
        near.observe(surface);
        seen.observe(surface);
    }

    document.addEventListener('visibilitychange', () => {
        all({ hidden: document.hidden });
    });
    reducedMotion.addEventListener('change', () => {
        all({ reducedMotion: reducedMotion.matches });
    });
    addEventListener('pagehide', (event) => {
        if (!event.persisted) for (const stage of stages.values()) stage.stop();
    });
}

/** Exhibits wait until the page itself is loaded and the browser has nothing better to do. */
function whenIdle(): void {
    if ('requestIdleCallback' in globalThis) requestIdleCallback(run, { timeout: 1500 });
    else setTimeout(run, 200);
}

if (document.readyState === 'complete') whenIdle();
else addEventListener('load', whenIdle, { once: true });
