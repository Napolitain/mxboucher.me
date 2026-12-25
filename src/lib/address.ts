const main = 'mxboucher.me';
const projects = new Set(['codec-bench.mxboucher.me', 'realdetail.mxboucher.me']);

/** The same page over https. Projects keep their address, and everything else goes to the main one. */
export function secureAddress(address: string): string {
    const { hostname, pathname, search } = new URL(address);
    const host = projects.has(hostname) ? hostname : main;
    // Joined as text on purpose: resolving a path such as //example.com would leave the site.
    return `https://${host}${pathname}${search}`;
}
