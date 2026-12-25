import { secureAddress } from '../src/lib/address.ts';

export default {
    fetch: (request: Request) => Response.redirect(secureAddress(request.url), 301),
};
