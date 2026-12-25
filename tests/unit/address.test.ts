import fc from 'fast-check';
import { expect, it } from 'vitest';
import redirect from '../../redirect/worker';
import { secureAddress } from '../../src/lib/address';

it.each([
    ['http://mxboucher.me/', 'https://mxboucher.me/'],
    ['https://www.mxboucher.me/', 'https://mxboucher.me/'],
    ['http://www.mxboucher.me:80/lab/?a=1&b=2', 'https://mxboucher.me/lab/?a=1&b=2'],
    ['http://codec-bench.mxboucher.me/a?b=1', 'https://codec-bench.mxboucher.me/a?b=1'],
    ['http://realdetail.mxboucher.me/', 'https://realdetail.mxboucher.me/'],
    ['http://example.com/', 'https://mxboucher.me/'],
    ['http://mxboucher.me//example.com', 'https://mxboucher.me//example.com'],
])('sends %s to %s', (from, to) => {
    expect(secureAddress(from)).toBe(to);
});

it('never leaves the site, whatever the path', () => {
    fc.assert(
        fc.property(fc.webPath(), fc.webQueryParameters(), (path, query) => {
            const { origin } = new URL(secureAddress(`http://www.mxboucher.me/${path}?${query}`));
            expect(origin).toBe('https://mxboucher.me');
        }),
    );
});

it('answers with a permanent redirect', () => {
    const response = redirect.fetch(new Request('http://mxboucher.me/lab/'));
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://mxboucher.me/lab/');
});
