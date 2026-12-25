/** The looks and heroes to choose from. Visitors see the first of each; /lab shows all of them. */
export const looks = {
    precision: {
        title: 'Precision lab',
        idea: 'Crisp type, fine grids and one signal color. The page reads like a measuring instrument.',
    },
    cinematic: {
        title: 'Cinematic dark',
        idea: 'A dark, full-screen scene first, with the words over it.',
    },
} as const;

export const heroes = {
    'adaptive-grid': {
        title: 'Adaptive grid',
        idea: 'Detail only where something happens, as in a video encoder. Drawn with Canvas 2D.',
    },
    'live-race': {
        title: 'Live race',
        idea: 'A slow and a fast algorithm race on the visitor’s own device. Canvas 2D and a worker.',
    },
    'trace-flight': {
        title: 'Trace flight',
        idea: 'A flight through a recording of a running program. Raw WebGL 2.',
    },
} as const;

export type Look = keyof typeof looks;
export type HeroName = keyof typeof heroes;

export const chosen: { look: Look; hero: HeroName } = { look: 'precision', hero: 'adaptive-grid' };
