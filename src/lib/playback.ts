export interface PlaybackState {
    /** Part of the exhibit is on screen. */
    visible: boolean;
    /** The browser tab is in the background. */
    hidden: boolean;
    /** The visitor asked their system for less motion. */
    reducedMotion: boolean;
    /** What the visitor chose with the exhibit's own button, if anything. */
    choice: 'play' | 'pause' | undefined;
}

/** Whether the visitor wants motion. Their own choice wins over the system setting. */
export function wantsMotion(state: PlaybackState): boolean {
    return state.choice ? state.choice === 'play' : !state.reducedMotion;
}

/** Exhibits only use the processor while someone can see them. */
export function shouldPlay(state: PlaybackState): boolean {
    return state.visible && !state.hidden && wantsMotion(state);
}
