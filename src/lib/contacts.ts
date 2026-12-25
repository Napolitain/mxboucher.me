import { at } from './at';

/** Two ways to find every pair of dots that touch. Both give the same answer. */
export interface Contacts {
    /** Pairs of dots that touch. */
    pairs: number;
    /** Pairs of dots that were compared to find them. */
    checks: number;
}

export interface Dots {
    count: number;
    /** `x, y` of each dot. */
    positions: Float32Array;
    width: number;
    height: number;
}

type Found = (first: number, second: number) => void;

/** Compares every dot with every other: twice the dots, four times the work. */
export function comparePairs(dots: Dots, reach: number): Contacts {
    const { count, positions } = dots;
    const limit = reach * reach;
    let pairs = 0;
    for (let first = 0; first < count; first++) {
        const x = at(positions, first * 2);
        const y = at(positions, first * 2 + 1);
        for (let second = first + 1; second < count; second++) {
            const across = at(positions, second * 2) - x;
            const down = at(positions, second * 2 + 1) - y;
            if (across * across + down * down < limit) pairs++;
        }
    }
    return { pairs, checks: (count * (count - 1)) / 2 };
}

interface Cells {
    cols: number;
    rows: number;
    starts: Uint32Array;
    members: Uint32Array;
}

/** Sorts dots into square cells as wide as `reach`, with a counting sort. */
function sortIntoCells(dots: Dots, reach: number): Cells {
    const { count, positions } = dots;
    const cols = Math.max(1, Math.ceil(dots.width / reach));
    const rows = Math.max(1, Math.ceil(dots.height / reach));
    const starts = new Uint32Array(cols * rows + 1);
    const cellOf = new Uint32Array(count);
    const clamp = (value: number, end: number) => Math.min(end - 1, Math.max(0, Math.floor(value)));
    for (let dot = 0; dot < count; dot++) {
        const col = clamp(at(positions, dot * 2) / reach, cols);
        const row = clamp(at(positions, dot * 2 + 1) / reach, rows);
        const cell = row * cols + col;
        cellOf[dot] = cell;
        starts[cell + 1] = at(starts, cell + 1) + 1;
    }
    for (let cell = 0; cell < cols * rows; cell++)
        starts[cell + 1] = at(starts, cell + 1) + at(starts, cell);
    const next = starts.slice();
    const members = new Uint32Array(count);
    for (let dot = 0; dot < count; dot++) {
        const cell = at(cellOf, dot);
        const place = at(next, cell);
        members[place] = dot;
        next[cell] = place + 1;
    }
    return { cols, rows, starts, members };
}

/** The cells after this one in reading order that can hold a touching dot. */
function laterCells(cells: Cells, cell: number): number[] {
    const col = cell % cells.cols;
    const list = [cell];
    if (col + 1 < cells.cols) list.push(cell + 1);
    if (cell + cells.cols >= cells.cols * cells.rows) return list;
    for (let side = Math.max(0, col - 1); side <= Math.min(cells.cols - 1, col + 1); side++)
        list.push(cell - col + cells.cols + side);
    return list;
}

/** Compares each dot only with those in its own and the neighboring cells. */
export function compareNearby(dots: Dots, reach: number, found?: Found): Contacts {
    const { positions } = dots;
    const cells = sortIntoCells(dots, reach);
    const limit = reach * reach;
    let pairs = 0;
    let checks = 0;
    const compare = (place: number, from: number, to: number): void => {
        const first = at(cells.members, place);
        const x = at(positions, first * 2);
        const y = at(positions, first * 2 + 1);
        checks += to - from;
        for (let other = from; other < to; other++) {
            const second = at(cells.members, other);
            const across = at(positions, second * 2) - x;
            const down = at(positions, second * 2 + 1) - y;
            if (across * across + down * down >= limit) continue;
            pairs++;
            found?.(first, second);
        }
    };
    for (let cell = 0; cell < cells.cols * cells.rows; cell++) {
        const start = at(cells.starts, cell);
        const end = at(cells.starts, cell + 1);
        if (start === end) continue;
        for (const other of laterCells(cells, cell)) {
            const to = at(cells.starts, other + 1);
            for (let place = start; place < end; place++)
                compare(place, other === cell ? place + 1 : at(cells.starts, other), to);
        }
    }
    return { pairs, checks };
}
