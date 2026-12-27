import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

// Headers also apply to "not found". During a deployment, a data center can miss a new file for a moment,
// and a long cache time would keep that answer for as long.
it('sets no cache time, which would also apply to a missing file', () => {
    expect(readFileSync('public/_headers', 'utf8')).not.toMatch(/cache-control/i);
});
