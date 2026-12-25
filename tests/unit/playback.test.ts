import { describe, expect, it } from 'vitest';
import { shouldPlay, wantsMotion, type PlaybackState } from '../../src/lib/playback';

const watching: PlaybackState = {
    visible: true,
    hidden: false,
    reducedMotion: false,
    choice: undefined,
};

describe('shouldPlay', () => {
    it.each<[string, Partial<PlaybackState>, boolean]>([
        ['someone watches', {}, true],
        ['it is off screen', { visible: false }, false],
        ['the tab is in the background', { hidden: true }, false],
        ['the visitor asked for less motion', { reducedMotion: true }, false],
        ['the visitor paused it', { choice: 'pause' }, false],
        [
            'the visitor started it despite less motion',
            { reducedMotion: true, choice: 'play' },
            true,
        ],
        ['the visitor started it but scrolled away', { visible: false, choice: 'play' }, false],
    ])('when %s', (_, change, expected) => {
        expect(shouldPlay({ ...watching, ...change })).toBe(expected);
    });

    it('remembers the wish for motion while off screen', () => {
        expect(wantsMotion({ ...watching, visible: false })).toBe(true);
    });
});
