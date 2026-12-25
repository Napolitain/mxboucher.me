/** What every exhibit gives back, whatever it draws with. */
export interface Exhibit {
    /** Start or continue moving. */
    play(): void;
    /** Stop moving and stop using the processor. The last picture stays. */
    pause(): void;
    /** Release listeners, workers and graphics memory. */
    destroy(): void;
}

/**
 * Draws a still picture into `host` and returns its controls. Throw if the browser lacks something:
 * the static fallback then stays in place.
 */
export type Mount = (host: HTMLElement) => Exhibit | Promise<Exhibit>;
