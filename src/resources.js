export const catalogs = [
  ['dmc','DMC floss'],['perler','Perler Midi'],['hama','Hama Midi'],['artkal','Artkal S'],
  ['diamond','DMC drills'],['yarn','Red Heart Super Saver'],['lego','LEGO']
]
export const tools=[
  ['fabric-size','Fabric calculator','Find the finished size and how much fabric to cut.','Ruler'],
  ['thread','Thread calculator','Estimate skeins for one color, including spare thread.','Spool'],
  ['stitch-time','Stitching time','Plan sessions and weeks from your stitching speed.','Clock'],
  ['crochet-price','Crochet pricing','Combine materials, labor and selling fees.','Tag'],
  ['cross-stitch-letters','Cross stitch letters','Chart a name or a short message on Aida.','Letters'],
  ['crochet-letters','Crochet letters','Create a two-color crochet graph with row counts.','Letters'],
  ['color-match','Color matcher','Find the closest shades to a hex color across brands.','Colors'],
  ...catalogs.map(([slug,brand])=>[slug+'-colors',brand+' color chart','Search by name, code or hex. Compare nearby shades.','Colors',brand])
]
export const guides=[
['photo-to-pattern','From photo to first stitches',11,'cross-stitch-letters',[
  ['Start with the subject','Open the kitten example. At 80 stitches wide, look at the eyes and whiskers. If an eye disappears into the fur, give the face more of the grid before adding colors. Under Crop & adjust, choose Square, raise Crop zoom to 130% and move the crop until both ears fit.'],
  ['Change one setting at a time','Try 12 colors at 80 stitches, then 20 at the same width. Compare the eyes in Finished and the outlines in Chart. More colors can soften a hard edge, but a wider grid is usually better for small features. A 120 × 120 design has 2.25 times as many cells as an 80 × 80 one.'],
  ['Do the cleanup last','Hover over the darkest swatch and check where it appears. Turn on Remove isolated cells only if the scattered stitches add little detail. Check the eyes again. Finish all image adjustments before painting corrections, then save your project.']
]],
['fabric-count','How much fabric to cut',0,'fabric-size',[
  ['Read the count','On 14-count Aida, 14 squares span one inch. A full cross fills one square. If you work over two threads on 28-count evenweave, use 14 as the effective count in the calculator.'],
  ['Measure the design','Divide each grid dimension by the effective count. A 140 × 98 pattern on 14-count fabric measures 10 × 7 inches. On 18-count fabric the same chart is about 7.8 × 5.4 inches. The number of stitches stays the same.'],
  ['Leave room for finishing','For a 3-inch margin on every side, add 6 inches to each dimension. The 10 × 7 design needs a 16 × 13 cut. Check your hoop or frame first, then fold the fabric in quarters to locate the center.']
]],
['floss','Choosing thread colors and quantities',3,'thread',[
  ['Look for contrast','In a daisy, the petals need to stand out against the background. Hover over the lightest shade to see whether the algorithm also assigned it to the leaves. Compare the actual threads side by side in daylight before buying.'],
  ['Count each shade','Use the number beside each swatch or print the color key. Enter the count for one shade in the thread calculator. Repeat for each color, keeping the strands and fabric count consistent. A skein contains several separable strands.'],
  ['Check with a sample','Work 100 crosses on a scrap and measure the thread consumed. If you used 60 cm of two-strand thread, enter 6 mm per stitch. Allow extra for long jumps, starts and ends. Buy the same dye lot when a shade spans a large background.']
]],
['beads','Planning a fuse bead mosaic',2,'perler-colors',[
  ['Choose the bead size first','Check the peg spacing on your board. A 29-peg board fits 29 cells across. For two boards side by side set Grid width to 58, then check whether the resulting height fits as well. Use one bead size throughout.'],
  ['Simplify the silhouette','Try the cherry example with six colors. Use Chart to check that the stems connect. Select a dark shade and paint any gaps. Hover over the pink background to see which cells to leave empty if you want a freestanding shape.'],
  ['Sort by code','Choose the palette that matches your beads. Use the printed quantities to sort each color into a tray. The pattern counts every background cell, so leave that shade off your list when making a silhouette.']
]],
['crochet-graph','Reading a crochet color graph',5,'crochet-letters',[
  ['Make a gauge swatch','Work a small sample in the intended stitch. Count stitches and rows across 10 cm. With 18 stitches and 21 rows per 10 cm, a 90 × 84 graph finishes at about 50 × 40 cm. The editor assumes square cells, so calculate the height separately.'],
  ['Start at the bottom','For flat right-handed crochet begin at the bottom right and read row one right to left. Turn and read the next row left to right. Reverse those directions for left-handed work. Place a marker on the front to keep track.'],
  ['Check the lettering','Use the crochet letters tool for a short name. Each run gives a color and a stitch count in working order. Add the runs for one row to check the total width. Turn the sample to the front after a few rows and check the letters face the right way.']
]],
['print','Printing and joining chart pages',1,'stitch-time',[
  ['Choose your view','For a single image, select Chart or Symbols and download PNG. For a multi-page chart, select Print / PDF. Check B&W chart if you plan to use a monochrome printer. The letter on a cell identifies its color in the key.'],
  ['Lay out the pages','The first sheet lists the palette. The next sheets contain up to 40 columns and 50 rows each. Match row ranges first, then arrange the column ranges from left to right. On an 80 × 77 design, columns 41–80 sit to the right of columns 1–40.'],
  ['Follow the grid','The heavy lines divide the chart into groups of ten. Mark one group at a time on the paper. Count from the printed coordinates rather than measuring the paper squares, since short edge pages can print at a different scale.']
]]
]

