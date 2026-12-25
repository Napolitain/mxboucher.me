export type Rgb = readonly [red: number, green: number, blue: number];

/** Reads `#rgb` or `#rrggbb`, the only forms the design tokens use. */
export function parseHex(text: string): Rgb {
    const hex = text.trim().replace(/^#/, '');
    const long = hex.length === 3 ? hex.replace(/./g, '$&$&') : hex;
    if (!/^[0-9a-f]{6}$/i.test(long)) throw new Error(`Not a hex color: "${text}"`);
    const value = Number.parseInt(long, 16);
    return [value >> 16, (value >> 8) & 255, value & 255];
}

export function mix(from: Rgb, to: Rgb, amount: number): Rgb {
    const part = Math.min(1, Math.max(0, amount));
    return [
        from[0] + (to[0] - from[0]) * part,
        from[1] + (to[1] - from[1]) * part,
        from[2] + (to[2] - from[2]) * part,
    ];
}

export function toHex(color: Rgb): string {
    return `#${color.map((part) => Math.round(part).toString(16).padStart(2, '0')).join('')}`;
}
