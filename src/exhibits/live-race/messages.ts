export interface RaceRequest {
    count: number;
    width: number;
    height: number;
    reach: number;
}

export interface RaceFrame {
    /** `x, y` of each dot. */
    positions: Float32Array;
    /** Pairs of touching dots, as dot numbers. */
    links: Uint32Array;
    allMs: number;
    nearbyMs: number;
    allPairs: number;
    nearbyPairs: number;
    allChecks: number;
    nearbyChecks: number;
}
