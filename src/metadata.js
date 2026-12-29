import { motifs } from './motifs.js'
import { catalogs } from './resources.js'
export const metadata={
 '/privacy/':['Android App Privacy Policy','Learn how Img Pattern for Android processes photos offline, stores patterns on your device and lets you export or delete your projects.'],
 '/':['Free Photo to Pattern Maker for 10 Crafts','Turn a photo into a printable cross stitch, crochet, bead or mosaic chart. Edit colors, highlight stitches and save a PNG or print to PDF in your browser.'],
 '/tools/':['Free Craft Calculators, Letter Generators & Color Charts','Plan fabric, thread, time and crochet prices. Make lettering charts or look up DMC, Perler, Hama, Artkal, LEGO and yarn colors.'],
 '/guides/':['Cross Stitch, Crochet & Bead Pattern Guides','Follow worked examples to choose a photo, size your fabric, estimate floss, read crochet rows and print tiled charts.'],
 '/free-cross-stitch-patterns/':['20 Free Cross Stitch Patterns with DMC Keys','Browse 20 free designs including animals, flowers, winter motifs and borders. Edit individual stitches and print each chart with a DMC color key.'],
 '/guides/photo-to-pattern/':['How to Turn a Photo into a Cross Stitch Pattern','Try a kitten portrait and compare 12 and 20 colors. Learn when to crop, enlarge the grid or remove isolated stitches without losing facial details.'],
 '/guides/fabric-count/':['Aida Fabric Count & Cutting Size Guide','See how a 140 × 98 stitch design fits 14- and 18-count Aida. Calculate margins for framing and find the center before you start.'],
 '/guides/floss/':['How to Estimate DMC Floss for Cross Stitch','Count stitches by shade and measure thread use on a 100-stitch sample. Allow for extra thread, jumps and changes of color.'],
 '/guides/beads/':['How to Plan a Fuse Bead Mosaic','Fit a motif to one or more pegboards, simplify its outline and use color counts to sort your beads before you start.'],
 '/guides/crochet-graph/':['How to Read a Crochet Color Graph','Learn how gauge affects dimensions, which direction to read each row and how to check that crocheted lettering faces the right way.'],
 '/guides/print/':['How to Print and Assemble a Cross Stitch Chart','Choose color or black-and-white symbols, arrange printed sheets by row and column number, and follow the grid in blocks of ten.'],
 '/tools/cross-stitch-letters/':['Free Cross Stitch Letter Generator with DMC Colors','Type a name or date in Latin or Cyrillic. Adjust letter height, spacing and borders, edit the grid and print a counted chart with a DMC key.'],
 '/tools/crochet-letters/':['Crochet Letter Graph Generator with Row Instructions','Turn text into a crochet color graph. Set your gauge, adjust spacing and follow row-by-row stitch counts for the lettering and background.'],
 '/tools/fabric-size/':['Cross Stitch Fabric Size Calculator for Aida','Enter stitch width, height, fabric count and margins. Get both the finished design size and the fabric cut size in inches and centimeters.'],
 '/tools/thread/':['Cross Stitch Thread & Skein Calculator','Estimate skeins for each floss color using stitch count, working strands, thread per stitch, skein length and a spare allowance.'],
 '/tools/stitch-time/':['Cross Stitch Time Calculator','Estimate hours, sessions and weeks from stitch count, stitching speed, session length and a time buffer.'],
 '/tools/crochet-price/':['Crochet Pricing Calculator for Handmade Items','Work out a crochet selling price in dollars from materials, hourly pay, overhead, markup and selling fees.'],
 '/tools/color-match/':['Hex to DMC, Bead & Yarn Color Matcher','Enter a hex code or pick a color to compare eight nearby shades from a selected thread, bead, yarn or brick palette.']
}
catalogs.forEach(([key,name],i)=>{
 const n=[489,103,92,199,154,44,39][i]
 metadata['/tools/'+key+'-colors/']=[name+' Color Chart – '+n+' Shades & Hex Codes','Search '+n+' '+name+' colors by name, code or hex value. Compare nearby shades in other palettes. '+(key==='lego'?'Codes are local palette indices.':'Screen colors are approximate.')]
})
for(const m of motifs)metadata['/free-cross-stitch-patterns/'+m.slug+'/']=['Free '+m.name+' Cross Stitch Pattern','Print or edit the '+m.name+' chart on a '+m.w+' × '+m.h+' grid. Follow '+m.cells.filter(Boolean).length+' stitches in '+m.colors.length+' DMC colors with a symbol key and counts for each shade.']
