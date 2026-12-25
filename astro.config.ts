import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
    site: 'https://mxboucher.me',
    integrations: [sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/lab') })],
    // The Content Security Policy in public/_headers allows no inline code or styles.
    build: { inlineStylesheets: 'never' },
    vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
