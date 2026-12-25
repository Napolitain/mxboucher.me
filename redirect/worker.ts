import { mainAddress } from '../src/lib/address.ts';

export default {
    fetch: (request: Request) => Response.redirect(mainAddress(request.url), 301),
};
