<div align="center">

# Img Pattern

**Turn a favorite photo into a printable pattern for cross stitch, crochet, beads and seven more crafts.**

[**Make a pattern**](https://img-pattern.github.io/) · [**Try the kitten photo**](https://img-pattern.github.io/?example=11) · [**Browse 20 free patterns**](https://img-pattern.github.io/free-cross-stitch-patterns/)

<a href="https://img-pattern.github.io/?example=11"><img src="public/preview/hoop-1080.webp" width="660" alt="Illustration of a ginger kitten photo beside a floral cross stitch portrait in a wooden hoop"></a>

Free to use · No account · Photos stay on your device

</div>

## Try a portrait in three steps

1. **[Open the kitten example](https://img-pattern.github.io/?example=11)** or choose your own photo. Start with 80 stitches across and 16 colors. On 14-count Aida, that’s about 14.5 cm wide.
2. **Check the eyes and whiskers.** Hover over a swatch to highlight every stitch in that shade. Click the swatch to pick a brush, then paint individual cells to bring back small details.
3. **Take the chart to your craft table.** Download a PNG or choose **Print / PDF** to get a symbol chart, DMC thread codes and stitch counts for each shade. Large charts split across numbered row and column ranges.

## Pick your craft

| What you want to make | Open a photo converter |
| --- | --- |
| A stitched portrait | [Cross stitch](https://img-pattern.github.io/photo-to-cross-stitch/) · [Needlepoint](https://img-pattern.github.io/photo-to-needlepoint/) |
| A blanket or colorwork panel | [Crochet](https://img-pattern.github.io/photo-to-crochet/) · [Filet crochet](https://img-pattern.github.io/photo-to-filet-crochet/) · [Knitting](https://img-pattern.github.io/photo-to-knitting/) |
| A fuse bead design | [Perler beads](https://img-pattern.github.io/photo-to-perler-beads/) · [Mini Perler beads](https://img-pattern.github.io/photo-to-mini-perler-beads/) |
| A mosaic or paper template | [Diamond painting](https://img-pattern.github.io/photo-to-diamond-painting/) · [LEGO mosaic](https://img-pattern.github.io/photo-to-lego-mosaic/) · [Stencil](https://img-pattern.github.io/photo-to-stencil/) |

## Start small with a free pattern

Pick a design to edit its stitches, change colors or print the chart with a thread key.

| [Honey bee](https://img-pattern.github.io/free-cross-stitch-patterns/honey-bee/) | [Wild strawberry](https://img-pattern.github.io/free-cross-stitch-patterns/wild-strawberry/) | [Ginger cat](https://img-pattern.github.io/free-cross-stitch-patterns/ginger-cat/) | [Pine in snow](https://img-pattern.github.io/free-cross-stitch-patterns/pine-in-snow/) |
| :---: | :---: | :---: | :---: |
| [![Honey bee](docs/patterns/honey-bee.png)](https://img-pattern.github.io/free-cross-stitch-patterns/honey-bee/) | [![Wild strawberry](docs/patterns/wild-strawberry.png)](https://img-pattern.github.io/free-cross-stitch-patterns/wild-strawberry/) | [![Ginger cat](docs/patterns/ginger-cat.png)](https://img-pattern.github.io/free-cross-stitch-patterns/ginger-cat/) | [![Pine in snow](docs/patterns/pine-in-snow.png)](https://img-pattern.github.io/free-cross-stitch-patterns/pine-in-snow/) |
| 72 stitches · 4 colors | 86 stitches · 4 colors | 110 stitches · 6 colors | 82 stitches · 5 colors |

[Explore all 20 designs →](https://img-pattern.github.io/free-cross-stitch-patterns/)

## Plan the rest of your project

- **Personalize a gift.** Turn a name or date into [cross stitch letters](https://img-pattern.github.io/tools/cross-stitch-letters/) or a [crochet graph](https://img-pattern.github.io/tools/crochet-letters/) with row instructions. Both support Latin and Cyrillic lettering.
- **Shop for supplies.** Estimate [fabric size](https://img-pattern.github.io/tools/fabric-size/) and [skeins per shade](https://img-pattern.github.io/tools/thread/). Look up [489 DMC floss colors](https://img-pattern.github.io/tools/dmc-colors/) or [match a hex color](https://img-pattern.github.io/tools/color-match/) to thread, yarn or beads.
- **Learn as you go.** Follow the [photo conversion guide](https://img-pattern.github.io/guides/photo-to-pattern/) or learn [how to assemble printed chart pages](https://img-pattern.github.io/guides/print/).

[All 14 tools](https://img-pattern.github.io/tools/) · [All six guides](https://img-pattern.github.io/guides/)

## Keep your projects private

The editor processes photos in your browser. **My patterns** saves the editable grid and a resized copy of your photo in that browser on that device. Clearing site data removes saved projects. Export a PNG or PDF to keep a separate copy.

Prefer working offline? The [native Android app](android-app/README.md) runs on Android 9 and later. It saves the editable grid without the original photo. [Android privacy policy](https://img-pattern.github.io/privacy/)

<details>
<summary><strong>Run the website locally or deploy to GitHub Pages</strong></summary>

Use Node.js 24 and npm from the repository root.

~~~sh
npm ci
npm run dev -- --background
~~~

Manage the background server with `npm run dev -- status`, `npm run dev -- logs` and `npm run dev -- stop`.

~~~sh
npm run build
node scripts/verify.mjs
npm run preview
~~~

Astro generates the static site in `dist/`. Add new routes to [metadata](src/metadata.js) or [craft converters](src/crafts.js) so they appear in the sitemap. The custom 404 page is excluded.

For the organization site, select **Settings → Pages → GitHub Actions** in `Img-Pattern/img-pattern.github.io`. The [deployment workflow](.github/workflows/pages.yml) builds and checks the site on pushes to `main`. Asset paths assume the site is served at the domain root.

</details>

<details>
<summary><strong>Color data and illustrations</strong></summary>

Color data comes from [craft-color-codes by MakeBead](https://makebead.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and MIT. See the [sources and license notices](public/colors.txt). Screen colors and finished dimensions are estimates. Check physical materials before purchasing.

The embroidery hoop image is an AI-generated illustration. The four small pattern previews come directly from the stitch grids in [the collection](src/motifs.js). The photo converter runs locally without an AI service.

</details>
