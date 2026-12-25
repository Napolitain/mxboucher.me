/** The same page at the one main address: https, and without www. */
export function mainAddress(address: string): string {
    const { pathname, search } = new URL(address);
    // Joined as text on purpose: resolving a path such as //example.com would leave the site.
    return `https://mxboucher.me${pathname}${search}`;
}
