import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
    site: 'https://mxboucher.me',
    integrations: [sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/lab') })],
    // The Content Security Policy in public/_headers allows no inline code or styles.
    // Do not go back to the default folder, _astro: some caches keep a wrong "not found" for it.
    build: { inlineStylesheets: 'never', assets: 'assets' },
    vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
