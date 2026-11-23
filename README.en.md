<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/title-dark.jpg">
    <img src="docs/assets/readme/title-light.jpg" alt="Escaping Notes: a snow peak at dusk, with the site wordmark set in the lower left" width="100%">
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

<sub>The title card uses the same landscape as the site's home screen (`public/plates/plate-hero.jpg` / `-deep.jpg`), typeset with the site's masthead. The star trails are drawn live in the browser and are not baked into the image. Rebuild both versions with `npm run title:build`.</sub>

---

## Home star trails

The home screen is a star-trail long exposure that speeds up as you scroll. Trails are drawn only on the landing screen; the layer pixels and the site clock are singletons in `src/lib/sky.js`, so changing routes never re-lays the layer and returning home continues the previous exposure. Three parameters:

- **Scroll**: within the landing screen, the further down you go the longer the exposure window and the faster the sky turns (1 → 3.2×), saturating past 1.1 viewport heights
- **Pointer**: trails within a 180px cursor radius locally accelerate and curl, fastest at the centre (up to 2.8×); entering and leaving that zone ride a roughly one-second inertia envelope
- **Meteors**: one falls every 6–9s, lives 900ms, at most nine in frame; while the player runs the gap is squeezed to 40% of its range and relaxes back on its own

Trails are occluded along the ridge (`destination-in`): about 60% brightness kept near the ridge line, 26px feather. Flow curves, mask profiles and meteor parameters are recorded in [docs/design.md](docs/design.md) §3.

## How the ring is drawn

This section records three rounds of rework, each backed by measurements.

<img src="docs/assets/readme/ring-rework-light.svg#gh-light-mode-only" alt="The ring rework, schematic: before, bright stars clustered in one 45-degree sector and radius tracked angle into a spiral; after, bright stars spread round the circle as concentric rings" width="920">
<img src="docs/assets/readme/ring-rework.svg#gh-dark-mode-only" alt="The ring rework, schematic: before, bright stars clustered in one 45-degree sector and radius tracked angle into a spiral; after, bright stars spread round the circle as concentric rings" width="920">

**Magnitude and angle came from the same sequence.** The tier used to be `(i·0.381966…) mod 1`, and `0.381966… = 1 − 0.618034…` is exactly the complement of the angle sequence — the two sum to 1, so magnitude was fully determined by angle. At 220 stars the 12 bright ones had a circular concentration of R=0.996, all inside a single 45° sector: one side of the sky full of thick bright arcs, the other left with thin faint ones. Tiers now come from a per-count quota (bright 24% / mid 60% / dim 16%), and bright and mid start angles are spread evenly around the circle.

**Radius grew with angle.** Even spacing was not enough: the slot index also drove the radius, giving a measured correlation of 0.998 — bright stars ran from `(r=0.075, θ=10°)` to `(r=0.955, θ=345°)`, an Archimedean spiral. Angle slots now pass through a step permutation coprime with the tier count; correlation drops to 0.205 while the slot set is unchanged, so angular evenness is not lost.

**Arcs of differing length.** In a real long exposure every star sweeps the same angle over the same interval; short arcs of differing length get connected into spiral arms by the eye. All stars now share one exposure window (`EXPOSURE_DEG = 64`) with only ±5% arc-length jitter; hierarchy is carried by magnitude instead: line width, brightness, star points.

Two more floors: no stroke thinner than `LW_MIN = 1.25` CSS px — sub-pixel strokes sample into broken grey dots on a 1× screen, so the dim tier recedes by colour instead; and star points are painted on the current-frame layer, never accumulated (accumulating turns them back into arcs), so each trail carries a point-like star at its head.

Current counts: 76 light / 53 dark (40 / 28 on narrow screens). The layer is allocated per viewport, capped at `MAXPX = 6e6` with a `MIN_DPR = 1.25` floor — every frame costs one full-screen `destination-out` plus one `drawImage`, so pixel count is the fixed overhead.

## Interface

**Visual**

- The landing screen carries only the English masthead: one line at 8.8vw on desktop (about 81% of the viewport), two lines at 15vw on phones; below the fold, cards by section
- Each theme has its own landing photo and star layer, sharing a single ridge polyline; switching themes fades the old image out and fades the new one in, slice by slice, instead of clearing the screen
- Light by default; the first frame deliberately ignores `prefers-color-scheme` — the landing photo is bright, and following the system into dark would lay a bright image on a black ground
- The whole interface is built from one token set: 6 spacing steps, 11 type sizes, 4 line heights, 3 weights, 3 radii; components never hard-code a size or a duration — change the scale and the site follows
- Two self-hosted families: the body serif (Noto Serif SC) is split by `unicode-range` and fetched on demand; the masthead Didone is cut from Playfair Display, one file holding only capitals and spaces
- Chinese prose enables CJK/Latin autospacing and hanging punctuation; headings wrap with `text-wrap: balance`, paragraphs with `pretty`; older browsers ignore these and keep the previous behaviour

**Interaction**

- Plate blur and card surface are runtime parameters: a 0–12px slider and a two-way radio (opaque / translucent) in the settings card, both remembered in `localStorage`
- Focus traps in the header drawer, search card, player card, settings card and image viewer; focus returns to the trigger on close. `Esc`, or clicking outside the reading panel, returns to the list; a bare `/` or `Ctrl/⌘+K` opens search from any page
- Keyboard focus shares the pointer's feedback: the card edge highlight, diffraction spike and button sheen each have a `:focus-visible` rule beside their hover twin, reusing the same transition
- The player is a console: a ring platter that turns only while playing, a ring progress you can drag, click or drive from the keyboard (arrows ±5s, Shift ±15s), a wave derived from the file name, and a real mute toggle that remembers; Space toggles playback without stealing it from native controls, system media keys are wired, and an unreachable audio file says so instead of spinning forever
- The narrow-screen menu is a full-screen drawer: three lines morph into a cross, every destination carries a one-line description, the current page gets a left rule and a dot on top of the cold highlight, and a labelled quick-action row sits below; it closes on any route change (including back/forward), and quick actions stagger the two overlays' scroll locks
- Lists have skeletons; "nothing here yet" and "no match for this filter" are separate strings; tag and keyword filters live in the URL query, so they are shareable and survive a reload

**Degradation and readability**

- `prefers-reduced-motion` has a full static path: trails settle on the steady-state image, transitions do not blur, the vignette is off; touch targets grow to 44px and the smallest type is 11.5px
- Naked text on a landscape photograph cannot reach WCAG AA (worst measured point 1.0–1.8:1, regardless of gradient shape), so body copy always lands on cards or reading panels; `npm run check:contrast` recomputes the theme tokens against a solid ground before every commit
- The resident header never uses `backdrop-filter`; glass is reserved for the reading panel (translucent mode) and the navigation drawer

## Three key implementations

### The landscape layer hangs on `App.vue`

<img src="docs/assets/readme/plate-layer-light.svg#gh-light-mode-only" alt="Cross-section of the landscape below the fold: the photo is fully bright only at the top edge and falls back to the page colour from 52% to 100%, with measured contrast for naked text and text on cards" width="920">
<img src="docs/assets/readme/plate-layer.svg#gh-dark-mode-only" alt="Cross-section of the landscape below the fold: the photo is fully bright only at the top edge and falls back to the page colour from 52% to 100%, with measured contrast for naked text and text on cards" width="920">

The landscape below the fold is a `position: fixed` `.sub-plate` layer in `App.vue`, shared by the home sections and every secondary page. It has to live there: the `fall` transition puts a `filter` on the page root, and `filter` becomes the containing block for `position: fixed` descendants — mounted inside `HomeView` the same layer measured as the `.home` box (587×1629, scrolling along) instead of a still backdrop. The measurements behind these choices live in the comments of `src/App.vue` and `src/lib/plate.js`.

### The `fall` transition

<img src="docs/assets/readme/fall-timing-light.svg#gh-light-mode-only" alt="Timing of the fall transition: 0.56s entering and 0.38s leaving run in parallel, overlapping for 380ms" width="920">
<img src="docs/assets/readme/fall-timing.svg#gh-dark-mode-only" alt="Timing of the fall transition: 0.56s entering and 0.38s leaving run in parallel, overlapping for 380ms" width="920">

With the landscape resident across routes, `fall` is the only content transition left: entering and leaving run in parallel rather than `out-in`, and during the 380ms overlap both pages are on stage, both blurred, so they briefly double. Throughout it the star layer must be the same continuously updated pixels: trails are drawn only on the home screen, but keep updating every frame after you leave, so the layer never freezes mid-frame. The home screen has its own case: a pure-opacity cross-fade (0.5s / 0.45s, 450ms overlap) with no scale or blur — it is the tallest page on the site, and the per-frame re-rasterisation of a full-page blur is the most expensive paint here.

One more fix, invisible until you notice it: the router's `scrollBehavior` snaps to the top instantly, while the leaving page still fades for nearly half a second, so navigating from below the fold made the hero photo and masthead flash back once. `before-leave` now records the current scroll offset and shifts the leaving page up by the same amount — through `translate`, not `transform`, because the `fall-out` keyframes animate `transform: scale()` themselves and would override it entirely.

### First-paint order

<img src="docs/assets/readme/hero-load-order-light.svg#gh-light-mode-only" alt="First-paint order: the photo is preloaded by the inline script and releases the rest on load; trail, section data and font slice queue behind it, and so does the lower landscape" width="920">
<img src="docs/assets/readme/hero-load-order.svg#gh-dark-mode-only" alt="First-paint order: the photo is preloaded by the inline script and releases the rest on load; trail, section data and font slice queue behind it, and so does the lower landscape" width="920">

The landscape photo is the home screen's LCP. The inline first-frame script in `index.html` preloads it for the current theme so it races the stylesheet; at ≤720px it takes the 1800px resample (light 1.45MB → 0.09MB, dark 0.62MB → 0.05MB). The photo starts transparent over a 36px-wide, ~0.5KB blurred stand-in; once it loads the real image fades in over 240ms. The signal is `whenHeroReady()` in `src/lib/hero.js`: it reads the same URL from the `--hero-img` token and waits for `load` again, and a stuck or failed image still releases the page rather than holding it hostage. The masthead is not behind that signal: it is plain text and it is the page's identity, so it enters on the first mounted frame (`font-display: swap`, so no font can hold it). It used to share the photo's signal and sat behind a 1.45MB landscape, while the collections and projects below the fold are synchronous data painted on frame one — an empty top waiting on an image with cards already sitting underneath. That was what read as "the bottom loads before the top".

Everything else queues behind the photo: the trail chunk is prefetched while the photo downloads but mounting still waits for the signal; below-the-fold section data, the phone display serif's CJK slice and the lower landscape image all wait too — desktop fetches it once the photo loads, phone waits for the first scroll (the desktop image used to be fetched from the first frame, ~1.5MB, racing the hero photo for the same downlink). The measurements are in [docs/design.md](docs/design.md) §3 and the comments of `src/App.vue` and `src/components/HorizonHero.vue`.

## Two themes, two plates

<table>
  <tr>
    <td width="50%"><img src="docs/assets/readme/plate-deep-space.png" alt="Dark plate: concentric star-trail arcs accumulating around the pole, cold blue and warm white with a few amber cores, most of the sky left empty" title="Dark"></td>
    <td width="50%"><img src="docs/assets/readme/plate-paper.png" alt="Light plate: slate and graphite-blue trails laid over a paper colour, vermilion on the brightest few" title="Light"></td>
  </tr>
</table>

<sub>Left dark, right light: two steady-state images from the same parameters. Dark composites additively (`lighter`), light lays ink over a paper colour (`source-over`). The dark theme used to stack three near-black layers, leaving 94% of pixels below level 40; the page ground is now a deep blue night (`#0b0e16`), the landing photo grades at 0.32 → 0.5 (mean luminance 37 → 60, near-black pixels 58% → 26%) and the lower landscape at 0.62 → 0.42 (near-black 97% → 40%); the display gain is ×2.6 dark and ×1.18 light (light had too much ink, not too little light). The plate's own density is unchanged; what moved is the display stage and the ground colours. The dark one then gets a hue-locking highlight compression — all three channels scaled by a single ratio into range, so the cold blue and vermilion are not clipped channel-by-channel into cream.</sub>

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
| `npm run art:build` | Recompute the two star-trail plates (constants read from source; re-run after changing trail parameters) |
| `npm run bg:build` | Re-bake the site backdrops (needs local PowerShell; commit the output) |
| `npm run cover:build` | Bake each roll's `*-src.jpg` into `cover.jpg` |
| `npm run og:build` | Redraw the share card `public/og.png` |
| `npm run seo:build` | Re-run RSS and sitemap only |
| `npm run font:build` · `font:build:didone` | Re-cut the font subsets (output committed, rarely needed) |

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
| `/` | Home · long-exposure trails |
| `/blog` | Archive · site-wide counters and tag filters with counts |
| `/blog/:slug` | Article · auto-inserted cover and image viewer |
| `/collections` | Collections overview |
| `/collections/:slug` | Collection index · a parent aggregates descendants |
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

Fonts come from Noto Serif SC and Playfair Display, both SIL OFL 1.1; terms in [LICENSE-OFL.txt](src/assets/fonts/LICENSE-OFL.txt).

Provided "as is", without warranty of any kind. Licensing contact: chunqi-yu@outlook.com.

<div align="center">
<sub>© 2026 Escap1ng</sub>
</div>
