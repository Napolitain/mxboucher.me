/** Reads a number that the caller knows is there. Outside the array it is 0, never `undefined`. */
export function at(numbers: ArrayLike<number>, index: number): number {
    return numbers[index] ?? 0;
}
