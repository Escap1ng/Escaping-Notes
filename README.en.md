<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/title-dark.jpg">
    <img src="docs/assets/readme/title-light.jpg" alt="Escaping Notes: a dot-matrix wordmark and the motto Altiora petamus on an ice-blue fluid paper" width="100%">
  </picture>
</p>

<p align="center">
A personal blog about technology, design and everyday life.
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

<sub>The title card takes the site's own static fluid frames (`public/fluid-light.webp` / `fluid-deep.webp`) and draws the paper sheet, dot-matrix wordmark and motto with the home-screen layout. On the site the fluid and the dots are drawn live in the browser; the card is one frame of that. Rebuild both versions with `npm run title:build`.</sub>

---

## Home: fluid paper and a dot-matrix masthead

The home screen is an ice-blue fluid sheet with a centred paper panel: the dot-matrix wordmark `ESCAPING NOTES` and an italic motto, with a "scroll down" cue in the lower right. Every page shares the same fluid layer; secondary pages sit their paper panels directly on top of it.

**The fluid layer** (`src/components/FluidVeil.vue` + `src/lib/fluid.js`) is a fixed WebGL1 canvas. Its fragment shader runs two stages of domain warping over 5-octave fbm, then adds fine veins from a high-frequency detail pass and layers the four colours (`u_base / u_vein / u_tide / u_bloom`), strongest at the bottom of the page and fading upward. Each theme supplies four colours (`--fluid-base / --fluid-vein / --fluid-tide / --fluid-bloom`):

- Resolution is capped three ways: `DPR ≤ 1.25`, a total-pixel budget of `FLUID_BUDGET = 1.05e6`, and frames at least 40ms apart (about 25fps); rendering pauses in hidden tabs and resumes on return, and WebGL context loss/restore re-attaches in pairs
- Switching themes interpolates the four colours over roughly 280ms; under `prefers-reduced-motion` only one frame is drawn
- Without WebGL, or before the first frame, it falls back to `public/fluid-light.webp` / `fluid-deep.webp` (about 37KB / 36KB). Both are exported from the same shader rendered for one frame in a browser, not painted approximations

**The dot-matrix masthead** (`src/components/DotMasthead.vue` + `src/lib/masthead.js`) first typesets the title offscreen in system `Trebuchet MS` 700 (0.055em tracking, vertically centred on the capitals' actual bounding box), then samples it on a grid: a cell becomes a dot when its coverage is ≥ 0.16, and coverage drives both dot radius and opacity. The sampling step follows the panel width as `width / 250` (`width / 100` on the two-line phone layout), so narrow screens do not smear together:

- One line on desktop; on phones it breaks at the space into `ESCAPING` / `NOTES`. The 404 page reuses the component for "404"
- A very slow brightness breath (about a 9-minute period, ±2% amplitude) at an 80ms frame interval; reduced motion and hidden tabs settle on a single frame
- The text remains in the page as `sr-only`, so screen readers and search read the full site name

Below the hero, the home paper panel is laid out by section: a live "now" clock, then featured posts (first 3), recent updates (first 5, merging hand-written entries and automatic post entries), recent collections (top 3 by latest post) and recent projects (first 3). **One paper card per section, with rows inside** — individual entries are not carded again; the column is 720px wide. The earlier landscape photos, long-exposure star trails and hero preload chain have been retired; the first paint no longer waits on an image LCP.

**The header** carries no graphic mark — just the serif site name "Escaping Notes" with a single cold-coloured period at the end, the only brand sign on the whole site, reading like a sentence that stops once it is finished; six nav links are absolutely centred, with search, theme, player and settings icon buttons on the right. At ≤1280px the nav collapses into a full-screen drawer; at ≤720px the drawer tightens its row spacing so all menu items, quick actions and the footer fit a 390×844 screen without scrolling.

## Interface

**Visual**

- Square corners, no borders, no shadows: paper is layered by translucent fill (55% white in light, 50% ink blue in dark; each steps up on hover), letting the fluid show through. The settings card's "card colour" switch flips the whole site to solid fills (pure white in light, `#152b44` in dark), covering cards, the reading panel, chips and fields at once
- Two themes: light is ice-blue paper `#edf4fd` with deep ink-blue text `#19344f`; dark is ink-blue night `#0e2035` with ice-blue text `#dceafb`. Light is the default and the first frame deliberately ignores `prefers-color-scheme`
- System font stacks throughout: a Songti/serif stack for prose and headings, a sans stack for UI, a mono stack for dates and readouts. No web fonts load at runtime, so the first frame never waits on a font
- One token set: 6 spacing steps, 11 type sizes, 4 line heights, 3 weights; radii are only `0` and pill; blue `--cold` carries interaction, red `--hot` reports state
- Pointer feedback is colour plus a fading 5px dot, all at 0.24s; paper neither lifts, gains a shadow nor changes its edge
- Chinese prose enables CJK/Latin autospacing and hanging punctuation; headings wrap with `text-wrap: balance`, paragraphs with `pretty`; older browsers ignore these and keep the previous behaviour

**Interaction**

- Search is a command palette: open it from the header button, a bare `/`, or `Ctrl/⌘+K` on any page; matches highlight the query, ↑↓ selects, Enter opens, and Enter with no selection hands the query to `/blog?q=`; an empty query shows recent-search chips
- The player is a console: a ring platter that turns only while playing, a ring progress you can drag, click or drive from the keyboard (arrows ±5s, Shift ±15s), a wave derived from the file name, and a real mute toggle that remembers; Space toggles playback without stealing it from native controls, system media keys are wired, and an unreachable audio file says so instead of spinning forever
- Article lists (`/blog` and collection detail) are whole-page article cards: date, title, summary, word count and arrow, with no inner scroll container, scroll snap or depth blur; tag and keyword filters live in the URL query, so they are shareable and survive a reload
- The article page sits on a reading paper panel: on wide screens the table of contents is a rail to the right of the prose; at ≤1400px it moves above the prose as a vertical list. A 12-dot progress readout with percentage sits in the lower right and a floating back-to-top button in the lower left; both step aside when the footer enters view
- Code blocks get a copy button (with a failure message); inline images open in a lightbox that pages through multiple shots with ←/→; Esc or clicking outside the reading panel returns to the list
- The narrow-screen menu is a full-screen drawer: every destination carries a one-line description, the current page gets a dot and heavier weight, and a quick-action row sits below; it closes on any route change (including back/forward). Every modal traps focus and returns it to the trigger on close

**Degradation and readability**

- `prefers-reduced-motion` has a full static path: fluid and dots each draw a single frame, route transitions are switched off, and transitions and hover have no movement; touch targets grow to 44px and the smallest type is 11.5px
- No `backdrop-filter` anywhere; overlays (stuck header, settings/search/player cards, drawer) use a 98% opaque panel so text underneath does not ghost through, while resting paper layers stay readable through their own fill
- `npm run check:contrast` recomputes both themes' body, secondary, interaction and code colours before every commit and substitutes both extremes of all four fluid colours, all against AA/AAA thresholds

## Three key implementations

### The fluid layer and its static fallback

`App.vue` mounts `FluidVeil` at the bottom of the shell (`position: fixed`, `z-index: 0`), with `main` and the footer above it. The shader's time flow is slower than intuition suggests (`u_time * 0.14`); a first fbm warp pair (`q`) feeds a second warp pair (`r`), the main field is cut from `p + r * 2.8`, and a high-frequency detail pass carries fine veins along the contour `field ≈ 0.5`. A vertical depth factor then weights the bottom of the page, which is why the colour sits low. `FluidVeil` watches the `data-theme` attribute for changes and reads the four colour tokens; without WebGL it never creates a canvas and the CSS static image stays underneath; after context restore it recompiles the shader and rebuilds the size. The renderer caps its canvas by `FLUID_BUDGET` (1.05 megapixels) so the extra octaves stay close to the old GPU cost.

### The dot-matrix masthead

`DotMasthead` resamples whenever the container size or theme changes: it rasterises the site name into an offscreen mask the size of the canvas, then `sampleDots()` walks the grid at a fixed step, averages alpha coverage per cell and keeps a dot only above the threshold. Each frame draws dots at radius `step × (0.21 + coverage × 0.075)` and opacity `(0.55 + coverage × 0.45)`, with a very slow global brightness breath on top. Phone line splitting, container width and theme changes all trigger resampling; there is a zero-size guard, and hidden tabs or reduced motion never start the rAF loop.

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

The build is the publishing self-check: a wrong date, a misspelled frontmatter key, an image the roll does not contain, or two rolls claiming the same old name turns it red and no output is emitted. Once green it also emits RSS, a sitemap and a static shell per real route. Most rules carry a negative control: the same checker pointed at a deliberately broken sample must turn red — a checker that can only report success is not evidence.

**Scripts**

| Command | What it does |
| --- | --- |
| `npm run preview` | Preview `dist/` locally as production would serve it |
| `npm run title:build` | Rebuild both README title cards (needs Windows + Edge; output committed) |
| `npm run cover:build` | Bake each roll's `*-src.jpg` into `cover.jpg` |
| `npm run og:build` | Redraw the share card `public/og.png` |
| `npm run seo:build` | Re-run RSS and sitemap only |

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

## Deployment

GitHub Pages is bound to the apex domain `escaping.top`; CI runs `npm ci → test → check → build` on push and only publishes when green. Because the domain is bound at the root, `base` stays `/`, the output carries no repository prefix, and there is only one routing mode (history).

- Pages does not fall back for unknown paths, so the build writes a static shell for every real route (`dist/blog/<slug>/index.html` and friends) plus a `dist/404.html`: deep links to real routes return 200 with that article's own share card, while mistyped or deleted addresses still hit 404
- Vercel is a read-only mirror of the same output; `vercel.json` rewrites unknown paths to `index.html`, so refreshing any subpage never 404s
- Legacy `/#/blog/<slug>` links are redirected into path form by `src/main.js` before mounting, so links posted elsewhere never land silently on the home page

Full steps (DNS, verification, certificate) in [docs/manual.md §4](docs/manual.md#4-上传方法部署上线).

## Documentation

[docs/design.md](docs/design.md) is the single source of interface truth: concept, tokens, component contracts, and the rejected options with their measurements.
[docs/manual.md](docs/manual.md) is the handbook: editing, adaptation, deployment, FAQ.
[docs/assets/readme/README.md](docs/assets/readme/README.md) explains where the figures come from, how to re-run them, and how to swap in real screenshots.

## License

**Blog content** (posts, original images and copy) under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): attribution, non-commercial, share-alike.

**Source code and design** (`src/`, `scripts/`, `docs/`, the visual and interaction design) under [Apache-2.0](LICENSE): free to use, modify, distribute and use commercially, with copyright and licence notices retained and modified files marked as changed. No trademark grant; the "Escaping Notes" name may not be used to imply the author's endorsement.

The font subset files kept in the repository come from Noto Serif SC and Playfair Display, both SIL OFL 1.1; terms in [LICENSE-OFL.txt](src/assets/fonts/LICENSE-OFL.txt). The current runtime uses system font stacks and does not load them.

Provided "as is", without warranty of any kind. Licensing contact: chunqi-yu@outlook.com.

<div align="center">
<sub>© 2026 Escap1ng</sub>
</div>
