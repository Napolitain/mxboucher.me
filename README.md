# mxboucher.me

My portfolio, at [mxboucher.me](https://mxboucher.me): plain, fast pages with visuals that load only when they are needed.

Built with [Astro](https://astro.build), Tailwind CSS and TypeScript, and served as plain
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

The home page is [src/pages/index.astro](src/pages/index.astro) with the parts in `src/paper/`. `/lab`
keeps earlier, richer versions, which search engines are told to skip.

## Publish

`pnpm run deploy` builds the site, checks it and publishes it to mxboucher.me. It needs a Cloudflare sign-in
(`pnpm exec wrangler login`). Pushing to GitHub runs the checks but does not publish.

`www.mxboucher.me` and plain http are sent to https://mxboucher.me by a second, tiny Worker in `redirect/`.
It also sends plain http to https for codec-bench.mxboucher.me and realdetail.mxboucher.me.
Publish it with `pnpm run deploy:redirect`, only after changing it.

To add a project, write its Markdown file in `src/content/projects/` and give it a picture in
[Picture.astro](src/paper/Picture.astro). The browser tests check that every text fits on the screen.

## Where things are

```text
src/paper/       the home page: one sheet, its styles and its pictures
src/blocks/      parts of the earlier versions in /lab
src/content/     one Markdown file per project
src/exhibits/    visuals, each with its own code and a static fallback
src/lib/         logic without a page: tested on its own
src/styles/      styles of the earlier versions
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

The fonts are [Source Serif 4](https://github.com/adobe-fonts/source-serif) and, in `/lab`,
[Archivo](https://github.com/Omnibus-Type/Archivo), reduced to the characters used here. Their licenses
are in `src/assets/fonts/`. A character outside that set shows in another font: make a new subset from
the `@fontsource-variable` packages if you need one.

The pictures of Liquipedia Calendar, Snowball Run and Virtual Piano come from the README and the demo videos
of those projects. The camera pictures and the
curves in [cameras.json](src/paper/cameras.json) come from the public realdetail site. The encoder curves come from
two published codec-bench runs, named in [encoders.json](src/paper/encoders.json).
