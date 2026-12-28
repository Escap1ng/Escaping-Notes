<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/title-dark.jpg">
    <img src="docs/assets/readme/title-light.jpg" alt="Escaping Notes: a dot-matrix wordmark and the Chinese line for the site motto on an ice-blue fluid paper" width="100%">
  </picture>
</p>

<h1 align="center">Escaping Notes</h1>

<p align="center">
<i>Altiora petamus — aim higher.</i><br>
A personal blog about technology, design and everyday life. No backend: posts are Markdown in the repository, and a push publishes.
<br>
<a href="https://escaping.top"><b>Live site → escaping.top</b></a> · <a href="README.md">中文</a>
</p>

<p align="center">
<a href="https://github.com/Escap1ng/Escaping-Notes/releases"><img src="https://img.shields.io/github/v/release/Escap1ng/Escaping-Notes?style=flat-square&color=1d4ed8&label=release" alt="Release"></a>
<a href="https://github.com/Escap1ng/Escaping-Notes/actions/workflows/deploy.yml"><img src="https://img.shields.io/github/actions/workflow/status/Escap1ng/Escaping-Notes/deploy.yml?style=flat-square&label=CI" alt="CI"></a>
<a href="https://escaping.top"><img src="https://img.shields.io/badge/pages-escaping.top-1d4ed8?style=flat-square" alt="Pages"></a>
<a href="https://nodejs.org/"><img src="https://img.shields.io/badge/node-%E2%89%A522-1d4ed8?style=flat-square" alt="Node 22+"></a>
<a href="https://vite.dev/"><img src="https://img.shields.io/badge/platform-Vue%203%20%2B%20Vite%205-1d4ed8?style=flat-square" alt="Vue 3 + Vite 5"></a>
<a href="#license"><img src="https://img.shields.io/badge/license-Apache--2.0%20%2B%20CC%20BY--NC--SA-1d4ed8?style=flat-square" alt="License"></a>
</p>

<p align="center">
<a href="#overview">Overview</a> ·
<a href="#interface">Interface</a> ·
<a href="#key-implementations">Implementation</a> ·
<a href="#run-it">Run it</a> ·
<a href="#adding-things">Content</a> ·
<a href="#route-map">Routes</a> ·
<a href="#repository-layout">Layout</a> ·
<a href="#quality-gates">Gates</a> ·
<a href="#deployment">Deployment</a> ·
<a href="#contributing">Contributing</a> ·
<a href="#license">License</a>
</p>

<sub>The title card takes the site's own static fluid frames (`public/fluid-light.webp` / `fluid-deep.webp`) and draws the paper sheet and dot-matrix wordmark with the home-screen layout. The line under the wordmark is the Chinese reading of `site.motto` ("Altiora petamus."); the card carries no Latin, the sentence stays in the body text and on the About page. On the site the fluid and the dots are drawn live in the browser; the card is one frame of that. Rebuild both versions with `npm run title:build`.</sub>

---

## Overview

A static Vue 3 + vue-router + Vite 5 site: 10 views, 25 test files, four publishing gates, and only Vue and vue-router at runtime. Posts live as rolls under `content/posts/<slug>/`; the build bakes them into data with frontmatter validation, RSS, a sitemap and a static shell per route. There is no server and no admin panel.

| Reading | Current value |
| --- | --- |
| Content | 8 posts · 12 tags · 32,546 characters · 5 collections · 8 projects (measured on the live site, 2026-12-28) |
| Routes and output | 9 real routes plus a catch-all 404 · 27 static shells · `rss.xml` carries full text |
| Safety net | 162 tests (`node --test`, no framework) · 4 gates |
| Runtime dependencies | `vue` · `vue-router`; `vite` and `@vitejs/plugin-vue` are build-time only |
| Version | `v1.5.0` (`package.json` aligned with the latest release) |

**Capabilities**

- Two live canvases — the fluid background and the dot-matrix masthead — each with a static fallback and a reduced-motion exit
- Publishing is validated at build time: a wrong date, an image the roll does not contain, or two rolls claiming the same old slug turns the build red
- Two themes, square-cornered translucent paper, Chinese typography (CJK/Latin autospacing, hanging punctuation, balanced heading wraps)
- Search command palette, player console, right-hand sticky table of contents, image lightbox — all keyboard operable

## Interface

### Home

The home screen is an ice-blue fluid sheet with a centred paper panel: the dot-matrix wordmark `ESCAPING NOTES` and an italic motto, with a "scroll down" cue in the lower right. Every page shares the same fluid layer; secondary pages sit their paper panels directly on top of it.

<table>
<tr>
<td width="50%"><img src="docs/assets/readme/ui-home-light.jpg" alt="Light theme home screen: an ice-blue fluid sheet, a centred paper panel with the dot-matrix wordmark and italic motto, the serif site name at the left of the header" title="Light"></td>
<td width="50%"><img src="docs/assets/readme/ui-home-dark.jpg" alt="Dark theme home screen: the same layout on ink-blue night with ice-blue text" title="Dark"></td>
</tr>
</table>

Below the hero, the home panel is laid out by section: a live "now" clock, then featured posts (first 3), recent updates (first 5, merging hand-written entries and automatic post entries), recent collections (top 3 by latest post) and recent projects (first 3). **One paper card per section, with rows inside** — individual entries are not carded again. The earlier landscape photos, long-exposure star trails and hero preload chain have been retired; the first paint no longer waits on an image LCP.

**The header** carries no graphic mark — just the serif site name "Escaping Notes" with a single cold-coloured period at the end, the only brand sign on the whole site; six nav links are absolutely centred, with search, theme, player and settings icon buttons on the right. At ≤1280px the nav collapses into a full-screen drawer; at ≤720px the drawer tightens its row spacing so all menu items, quick actions and the footer fit a 390×844 screen without scrolling.

### Reading and search

The article page sits on a reading panel, with the table of contents as a rail to its right on wide screens. Search is a command palette and the player is a console.

<img src="docs/assets/readme/ui-post-light.jpg" alt="Light theme article page: collection breadcrumb, large serif title, word count and reading time readout, tags and the roll's cover figure, with the table of contents rail on the right" width="880">

<table>
<tr>
<td width="50%"><img src="docs/assets/readme/ui-search-light.jpg" alt="Search command palette with the query agent, three matches, highlighted hits and a key-hint row" title="Search" width="420"></td>
<td width="50%"><img src="docs/assets/readme/ui-player-dark.jpg" alt="Player console in dark theme: ring platter, standby readout, waveform, transport buttons and track list" title="Player" width="420"></td>
</tr>
</table>

<sub>Interface shots were captured on 2026-12-28 from `npm run dev`: a 1440×900 viewport, headless Edge at 1.5× scale, theme chosen through `localStorage.en-theme` (`out` light / `well` dark). These are the repository's own code rendered, not design mock-ups.</sub>

### Visual rules

- Square corners, no borders, no shadows: paper is layered by translucent fill (55% white in light, 50% ink blue in dark; each steps up on hover), letting the fluid show through. The settings card's "card colour" switch flips the whole site to solid fills (pure white in light, `#152b44` in dark), covering cards, the reading panel, chips and fields at once
- Two themes: light is ice-blue paper `#edf4fd` with deep ink-blue text `#19344f`; dark is ink-blue night `#0e2035` with ice-blue text `#dceafb`. Light is the default and the first frame deliberately ignores `prefers-color-scheme`
- System font stacks throughout: a Songti/serif stack for prose and headings, a sans stack for UI, a mono stack for dates and readouts. No web fonts load at runtime, so the first frame never waits on a font
- One token set: 6 spacing steps, 11 type sizes, 4 line heights, 3 weights; radii are only `0` and pill; blue `--cold` carries interaction, red `--hot` reports state
- Width is defined in one place: the content column is `--col = clamp(720px, 62vw, 1040px)` (720 up to a 1160px viewport, capped at 1040 from 1677px), and the reading panel's width is derived from the text column `--prose-measure = --prose-size × 44`, so a line always holds 44 hanzi
- Pointer feedback is colour plus a fading 5px dot, all at 0.24s; paper neither lifts, gains a shadow nor changes its edge
- Chinese prose enables CJK/Latin autospacing and hanging punctuation; headings wrap with `text-wrap: balance`, paragraphs with `pretty`; older browsers ignore these and keep the previous behaviour

### Interaction

- Search: open it from the header button, a bare `/`, or `Ctrl/⌘+K` on any page; matches highlight the query, ↑↓ selects, Enter opens, and Enter with no selection hands the query to `/blog?q=`; an empty query shows recent-search chips
- The player is a console: a ring platter that turns only while playing, a ring progress you can drag, click or drive from the keyboard (arrows ±5s, Shift ±15s), a wave derived from the file name, and a real mute toggle that remembers; Space toggles playback without stealing it from native controls, system media keys are wired, and an unreachable audio file says so instead of spinning forever
- Article lists (`/blog` and collection detail) are whole-page article cards: date, title, summary, word count and arrow, with no inner scroll container, scroll snap or depth blur; tag and keyword filters live in the URL query, so they are shareable and survive a reload
- The article page: the contents rail is on the right at wide widths and moves above the prose as a vertical list at ≤1400px. A 12-dot progress readout with percentage sits in the lower right and a floating back-to-top button in the lower left; both step aside when the footer enters view
- Code blocks get a copy button (with a failure message); inline images open in a lightbox that pages through multiple shots with ←/→; Esc or clicking outside the reading panel returns to the list
- The narrow-screen menu is a full-screen drawer: every destination carries a one-line description, the current page gets a dot and heavier weight, and a quick-action row sits below; it closes on any route change (including back/forward). Every modal traps focus and returns it to the trigger on close

### Degradation and readability

- `prefers-reduced-motion` has a full static path: fluid and dots each draw a single frame, route transitions are switched off, and transitions and hover have no movement; touch targets grow to 44px and the smallest type is 11.5px
- No `backdrop-filter` anywhere; overlays (stuck header, settings/search/player cards, drawer) use a 98% opaque panel so text underneath does not ghost through, while resting paper layers stay readable through their own fill
- `npm run check:contrast` recomputes both themes' body, secondary, interaction and code colours before every commit and substitutes both extremes of all four fluid colours, all against AA/AAA thresholds

## Key implementations

### The fluid layer and its static fallback

`App.vue` mounts `FluidVeil` at the bottom of the shell (`position: fixed`, `z-index: 0`), with `main` and the footer above it. The shader's time flow is slower than intuition suggests (`u_time * 0.14`); a first fbm warp pair (`q`) feeds a second warp pair (`r`), the main field is cut from `p + r * 2.8`, and a high-frequency detail pass carries fine veins along the contour `field ≈ 0.5`. A vertical depth factor then weights the bottom of the page, which is why the colour sits low. `FluidVeil` watches the `data-theme` attribute for changes and reads the four colour tokens; without WebGL it never creates a canvas and the CSS static image stays underneath; after context restore it recompiles the shader and rebuilds the size. The renderer caps its canvas by `FLUID_BUDGET` (1.05 megapixels) so the extra octaves stay close to the old GPU cost.

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/fig-fluid-en-dark.svg">
    <img src="docs/assets/readme/fig-fluid-en-light.svg" alt="The fluid pipeline: coordinates p through two 5-octave fbm domain warps into the field, then four colour bands; a second row states the three caps and the static fallback" width="100%">
  </picture>
</p>

- Resolution is capped three ways: `DPR ≤ 1.25`, a total-pixel budget of `FLUID_BUDGET = 1.05e6`, and frames at least 40ms apart (about 25fps); rendering pauses in hidden tabs and resumes on return, and WebGL context loss/restore re-attaches in pairs
- Switching themes interpolates the four colours over roughly 280ms; under `prefers-reduced-motion` only one frame is drawn
- Without WebGL, or before the first frame, it falls back to `public/fluid-light.webp` / `fluid-deep.webp` (about 37KB / 36KB). Both are exported from the same shader rendered for one frame in a browser, not painted approximations

### The dot-matrix masthead

`DotMasthead` resamples whenever the container size or theme changes: it rasterises the site name into an offscreen mask the size of the canvas, then `sampleDots()` walks the grid at a fixed step, averages alpha coverage per cell and keeps a dot only above the threshold. Each frame draws dots at radius `step × (0.21 + coverage × 0.075)` and opacity `(0.55 + coverage × 0.45)`, with a very slow global brightness breath on top. Phone line splitting, container width and theme changes all trigger resampling; there is a zero-size guard, and hidden tabs or reduced motion never start the rAF loop.

- Typeset offscreen in system `Trebuchet MS` 700 (0.055em tracking, vertically centred on the capitals' actual bounding box), then sampled on a grid where a cell becomes a dot at coverage ≥ 0.16
- The sampling step follows the panel width as `width / 250` (`width / 100` on the two-line phone layout), so narrow screens do not smear together
- One line on desktop; on phones it breaks at the space into `ESCAPING` / `NOTES`. The 404 page reuses the component for "404"
- The text remains in the page as `sr-only`, so screen readers and search read the full site name

### The `fall` transition

Page changes run the `fall` transition in parallel: the entering page runs `fall-in 0.56s ease-out` from 12px below and transparent to its place; the leaving page runs `fall-out 0.38s ease-in`, fading out only with no displacement, absolutely positioned beneath the newcomer. The home page additionally uses a pure-opacity cross-fade (0.5s in / 0.45s out). Nothing scales, blurs or shifts colour during the transition. Because the router's `scrollBehavior` snaps to the top instantly while the leaving page still fades for nearly half a second, `before-leave` records the current scroll offset and shifts the leaving page up by the same amount, so it fades out from the view the user left. Under reduced motion all transitions are switched off.

## Run it

Requires Node.js 22 or newer (`npm test` lets node expand the test directory itself, a capability added in 21; CI and the author's machine run 24).

```bash
git clone https://github.com/Escap1ng/Escaping-Notes.git
cd Escaping-Notes && npm install

npm run dev      # dev server, hot reload on save
npm run build    # publishing checks + dist/ (RSS, sitemap, a static shell per route)
npm run check    # four gates in a row: content / docs / naming / contrast
npm test         # every .mjs case under tests/, no test framework
```

**Scripts**

| Command | What it does |
| --- | --- |
| `npm run preview` | Preview `dist/` locally as production would serve it |
| `npm run seo:build` | Re-run RSS and sitemap only |
| `npm run cover:build` | Bake each roll's `*-src.jpg` into `cover.jpg` (needs Windows + PowerShell) |
| `npm run og:build` | Redraw the share card `public/og.png` |
| `npm run title:build` | Rebuild both README title cards (needs Windows + Edge; output committed) |
| `npm run figs:build` | Rebuild the README diagrams: two mechanisms × two languages × two themes |

`bg:build`, `art:build`, `font:build` and `font:build:didone` still run, but the landscape plates, star-trail figures and self-hosted font subsets they serve are retired from runtime and rarely needed.

## Adding things

No admin panel: everything is a file in the repository; push to publish.

- **A post is a directory**: `content/posts/<slug>/index.md`, the directory name is the URL. A `cover.jpg` in that directory is the cover, shared by the list cell, the article top and the share card; inline images are referenced by file name only and a typo is caught at build time
- **Frontmatter**: `collection` is required; `draft: true` shows the roll only under `npm run dev`; `movedFrom: [old-slug]` keeps old links working after a rename; an unrecognised key is reported by the gate rather than silently ignored
- **Collections**: the list lives in `src/data/collections.js`; `parent` pointing at another collection adds a level; posts hang only on the leaf level and a parent page aggregates every descendant
- **Timeline**: every published roll enters `/updates` and the home timeline by `date`; `src/data/updates.js` records only things other than posts — do not hand-write "post X is live"
- **Projects**: `src/data/projects.js` holds the card fields and the three intro parts in one place; array order is page order (GitHub stars descending, last push as the tiebreak, forks excluded); the URL is derived from the name
- **Copy and appearance**: all interface copy in `src/data/narrative.js`, no literals in components; appearance tokens in `src/styles/site.css`

Details in [docs/manual.md](docs/manual.md).

## Route Map

All nine real routes are lazy-loaded, plus a catch-all 404; the header carries 6, detail pages and the catch-all are not in the bar.

| Route | Page |
| --- | --- |
| `/` | Home · fluid paper, dot-matrix masthead and recent updates |
| `/blog` | Archive · site-wide counters, tag filters and whole-page article list |
| `/blog/:slug` | Article · reading panel, table of contents and image viewer |
| `/collections` | Collections overview |
| `/collections/:slug` | Collection index · a parent aggregates descendants and a whole-page article list |
| `/updates` | Timeline · hand-written plus automatic post entries |
| `/projects` | Project cards |
| `/projects/:slug` | Project intro |
| `/about` | About |

Any unmatched address lands on 404; the tab title and the on-page headline are the same sentence.

## Repository layout

| Path | Contents |
| --- | --- |
| `content/posts/<slug>/` | One roll per post: `index.md` with frontmatter, plus its cover and inline images; `*-src.jpg` is the baking input and stays out of the repo |
| `src/views/` | The 10 page views (home, archive, collections, timeline, projects, about, article, 404 …) |
| `src/components/` | `HorizonHero`, `FluidVeil`, `DotMasthead`, plus header, footer and the search / player / settings cards |
| `src/lib/` | Pure functions: data loading, markdown, the collection tree, feed merging, theme, focus trapping, fluid and masthead sampling |
| `src/data/` | Site facts and copy: `site.js`, `narrative.js`, `collections.js`, `projects.js`, `updates.js`, `friends.js`, `music.js` |
| `src/styles/site.css` | All tokens and primitives (§0 tokens … §11 reduced motion); width lives in `--col` and `--prose-measure` and nowhere else |
| `scripts/` | Build-time scripts: publishing checks, SEO and static shells, cover and share-card baking, the four gates |
| `tests/` | 25 test files, run straight by `node --test`, no framework |
| `public/` | What the site serves: `fluid-*.webp` fallbacks, `og.png`, `audio/`, `favicon.svg` |
| `docs/` | `design.md` (interface truth), `manual.md` (handbook), `assets/readme/` (README figures and their sources) |

## Quality gates

The build is the publishing self-check, and all four gates sit on the release path (`.github/workflows/deploy.yml` runs `npm ci → test → check → build` and publishes only when green):

| Gate | What it enforces |
| --- | --- |
| `check:content` | Dates that cannot be read, unknown frontmatter keys, images referenced but absent from the roll, a `cover.jpg` without alt text, two rolls claiming the same `movedFrom` name |
| `check:docs` | Pointers from documentation to scripts and files still resolve (dead pointers turn it red) |
| `check:naming` | Component, class and token names follow the convention, and no second synonym appears in the site |
| `check:contrast` | Both themes' body, secondary, interaction and code colours against AA/AAA, including both extremes of all four fluid colours |

Most rules carry a negative control: the same checker pointed at a deliberately broken sample must turn red — a checker that can only report success is not evidence. Geometry pins (reading panel width, contents-rail breakpoint, narrow layouts) parse the implementation instead of re-typing numbers, so changing the code without the ruler fails immediately.

## Deployment

GitHub Pages is bound to the apex domain `escaping.top`; CI runs `npm ci → test → check → build` on push and only publishes when green. Because the domain is bound at the root, `base` stays `/`, the output carries no repository prefix, and there is only one routing mode (history).

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/fig-pipeline-en-dark.svg">
    <img src="docs/assets/readme/fig-pipeline-en-light.svg" alt="From repo to live: a push to main triggers Actions running npm ci, test, check and build, producing 27 static shells plus RSS and sitemap, published to Pages, with Vercel as a read-only mirror of the same build" width="100%">
  </picture>
</p>

- Pages does not fall back for unknown paths, so the build writes a static shell for every real route (`dist/blog/<slug>/index.html` and friends) plus a `dist/404.html`: deep links to real routes return 200 with that article's own share card, while mistyped or deleted addresses still hit 404
- Vercel is a read-only mirror of the same output; `vercel.json` rewrites unknown paths to `index.html`, so refreshing any subpage never 404s
- Legacy `/#/blog/<slug>` links are redirected into path form by `src/main.js` before mounting, so links posted elsewhere never land silently on the home page

Full steps (DNS, verification, certificate) in [docs/manual.md §4](docs/manual.md#4-上传方法部署上线).

## Documentation

| File | Contents |
| --- | --- |
| [docs/design.md](docs/design.md) | The single source of interface truth: concept, tokens, component contracts, and the rejected options with their measurements |
| [docs/manual.md](docs/manual.md) | The handbook: editing, adaptation, deployment, FAQ, and the log of unreleased changes |
| [docs/assets/readme/README.md](docs/assets/readme/README.md) | Where these README figures come from, how to re-run them, and which ones were retired |

## Contributing

Issues and pull requests are welcome. This is a personal site, so design decisions follow `docs/design.md` — open an issue before a pull request so the direction is agreed first.

- **Bug reports** need: the version, browser and OS, steps to reproduce, and the console error. For visual issues add a screenshot and the viewport width — many of this site's rules are measured, and without the width they cannot be recomputed
- **Code changes**: run `npm test`, `npm run check` and `npm run build` until all three are green, then open the pull request describing how it was verified and which surfaces it touches (pages, build, docs)
- A new check must come with a negative control; an assertion that can only pass is not evidence
- Submitting a pull request means you agree your contribution is distributed under this repository's Apache-2.0 licence for code and design

## License

**Blog content** (posts, original images and copy) under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): attribution, non-commercial, share-alike.

**Source code and design** (`src/`, `scripts/`, `docs/`, the visual and interaction design) under [Apache-2.0](LICENSE): free to use, modify, distribute and use commercially, with copyright and licence notices retained and modified files marked as changed. No trademark grant; the "Escaping Notes" name may not be used to imply the author's endorsement.

The font subset files kept in the repository come from Noto Serif SC and Playfair Display, both SIL OFL 1.1; terms in [LICENSE-OFL.txt](src/assets/fonts/LICENSE-OFL.txt). The current runtime uses system font stacks and does not load them.

Provided "as is", without warranty of any kind. Licensing contact: chunqi-yu@outlook.com.

<div align="center">
<sub>© 2026 Escap1ng</sub>
</div>
