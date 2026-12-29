import sharp from 'sharp'
import {mkdirSync,writeFileSync as save} from 'node:fs'
import {motifs} from '../src/motifs.js'
const heart='<path fill="#ec5937" d="M1 4h2V2h4v2h2V2h4v2h2v6h-2v2h-2v2H9v2H7v-2H5v-2H3v-2H1z" transform="translate(0 -1)"/><path stroke="#fffaf4" stroke-width="1.45" d="M6 5.5l4 4m0-4-4 4"/>'
const svg=(n,apple=false)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+n+'" height="'+n+'" viewBox="0 0 16 16">'+(apple?'<rect width="16" height="16" fill="#fffaf4"/><g transform="translate(2 2) scale(.75)">'+heart+'</g>':heart)+'</svg>'
save('public/favicon.svg',svg(512))
const icons=[]
for(const n of [16,32,48,96,180,192,512]){
 const data=await sharp(Buffer.from(svg(n,n===180))).png().toBuffer()
 save('public/'+(n===180?'apple-touch-icon':(n>180?'android-chrome':'favicon')+'-'+n+'x'+n)+'.png',data)
 if(n<=48)icons.push(data)
}
const head=Buffer.alloc(54)
head[2]=1;head[4]=3
let offset=head.length
icons.forEach((data,i)=>{
 const p=6+i*16
 head[p]=head[p+1]=16*(i+1);head[p+4]=1;head[p+6]=32
 head.writeUInt32LE(data.length,p+8);head.writeUInt32LE(offset,p+12)
 offset+=data.length
})
save('public/favicon.ico',Buffer.concat([head,...icons]))
const art=await sharp('public/preview/hoop-1080.webp').resize(600,500,{fit:'contain',background:'#fffaf4'}).png().toBuffer()
const card=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="#fffaf4"/>
<g transform="translate(64 83) scale(3.6)">${heart}</g>
<g fill="#203d34" font-family="Georgia" font-weight="bold">
<text x="136" y="126" font-size="41">Img Pattern</text>
<text x="64" y="256" font-size="71">Turn photos</text>
<text x="64" y="346" font-size="71">into patterns</text>
</g>
<path d="M68 390H526" stroke="#ed6040" stroke-width="4" stroke-dasharray="12 8"/>
<g font-family="Arial" font-size="32" fill="#203d34">
<text x="66" y="461">10 crafts · Free printable charts</text>
<text x="66" y="512">No account needed</text></g></svg>`)
await sharp(card).composite([{input:art,top:65,left:580}]).png({palette:true,quality:95}).toFile('public/og-image.png')

// Run after astro build to use the same stitched previews as the pattern pages.
mkdirSync('public/social',{recursive:true})
for(const {slug,name,cells} of motifs){
 const count=cells.filter(Boolean)
 const preview=await sharp('dist/charts/'+slug+'.png').resize(1080,368,{fit:'contain',background:'#efe8da'}).png().toBuffer()
 const label=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
 <rect width="1200" height="630" fill="#efe8da"/>
 <g transform="translate(428 29) scale(3)">${heart}</g>
 <g fill="#203d34" font-family="Georgia" font-weight="bold" text-anchor="middle">
 <text x="629" y="68" font-size="38">Img Pattern</text>
 <text x="600" y="525" font-size="54">${name.replaceAll('&','&amp;')}</text>
 <text x="600" y="586" font-family="Arial" font-size="28" font-weight="normal">Free cross stitch pattern · ${count.length} stitches · ${new Set(count).size} colors</text></g></svg>`)
 await sharp(label).composite([{input:preview,top:86,left:60}]).png({palette:true}).toFile('public/social/'+slug+'.png')
}
