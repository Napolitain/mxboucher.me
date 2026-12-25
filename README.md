# mxboucher.me

Maxime Boucher's portfolio: plain, fast pages with visuals that load only when they are needed.

Built with [Astro](https://astro.build), Tailwind CSS and TypeScript, and made to be served as plain
files by a Cloudflare Worker. See [AGENTS.md](AGENTS.md) for the working policies and `docs/` for
[decisions](docs/decisions.md), [design](docs/design/README.md), architecture and security.

## Start

Install Node.js 26, pnpm and [prek](https://prek.j178.dev), or enter `nix develop`.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
prek install                       # pre-commit and pre-push hooks
pnpm dev                           # http://localhost:4321, updates while you edit
```

`/lab` shows every look and hero. To change what visitors see, edit `chosen` in
[src/looks.ts](src/looks.ts).

## Where things are

```text
src/blocks/      parts of the home page; Home.astro puts them in order
src/content/     one Markdown file per project
src/exhibits/    visuals, each with its own code and a static fallback
src/lib/         logic without a page: tested on its own
src/styles/      shared styles, and one file per look
tools/           checks of the finished site
```

## Checks

```sh
pnpm verify                        # everything below, without changing files
pnpm test                          # unit and property tests
pnpm build && pnpm preview         # the finished site with its real headers, on port 4173
pnpm check:dist                    # script size and private details
pnpm test:browser                  # Playwright, on the finished site
pnpm lighthouse                    # median of three runs as a phone; add a path to test another page
```

- Functions may have a cyclomatic complexity of 10 and a cognitive complexity of 15 at most.
- TypeScript stays on 6 while `@astrojs/check` requires it.
- New package versions wait three days, and dependencies may not run install scripts.

The font is [Archivo](https://github.com/Omnibus-Type/Archivo), reduced to the characters used here.
Its license is in [src/assets/fonts/OFL.txt](src/assets/fonts/OFL.txt). A character outside that set
shows in the system font: make a new subset from the `@fontsource-variable/archivo` package if you
need one.
