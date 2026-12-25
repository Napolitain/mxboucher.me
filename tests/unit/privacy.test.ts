import { describe, expect, it } from 'vitest';
import { findPrivateData } from '../../tools/privacy';

const allowed = ['me@example.com'];

describe('findPrivateData', () => {
    it.each([
        ['+1 (555) 010-0199'],
        ['555-010-0199'],
        ['(555) 010 0199'],
        ['+33 6 00 00 00 00'],
        ['other@example.com'],
        ['holder of a green card'],
        ['citizen of Atlantis'],
    ])('finds %s', (detail) => {
        expect(findPrivateData(`<p>Call ${detail} now</p>`, allowed)).not.toEqual([]);
    });

    it.each([
        ['<a href="mailto:me@example.com">me@example.com</a>'],
        ['<path d="M555 010 0199h4"/>'],
        ['1,947 blocks instead of 18,432 in 2026'],
    ])('accepts %s', (text) => {
        expect(findPrivateData(text, allowed)).toEqual([]);
    });
});
