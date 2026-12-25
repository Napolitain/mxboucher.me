// Runs before the page is drawn, so that a chosen theme never flashes.
const root = document.documentElement;
const dark = matchMedia('(prefers-color-scheme: dark)');
try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
} catch {
    // Storage can be blocked. The system setting then applies.
}
document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest('[data-theme-toggle]')) return;
    const now = root.dataset.theme ?? (dark.matches ? 'dark' : 'light');
    const next = now === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
        localStorage.setItem('theme', next);
    } catch {
        // Then the choice lasts for this page only.
    }
});
