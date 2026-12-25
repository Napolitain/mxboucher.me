import type { Mount } from './types';

/** Each exhibit is its own download, including any library it uses. */
const exhibits: Record<string, () => Promise<{ mount: Mount }>> = {
    'adaptive-grid': () => import('./adaptive-grid/mount'),
    'live-race': () => import('./live-race/mount'),
    'trace-flight': () => import('./trace-flight/mount'),
};

export async function loadExhibit(name: string): Promise<Mount> {
    const load = exhibits[name];
    if (!load) throw new Error(`Unknown exhibit "${name}"`);
    return (await load()).mount;
}
