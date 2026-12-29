import { strict as assert } from 'node:assert'
import sharp from 'sharp'
import { readdirSync,readFileSync,existsSync } from 'node:fs'
import { lettering } from '../src/letters.js'
import { motifs } from '../src/motifs.js'
import floss from 'craft-color-codes/data/json/dmc-floss.json' with {type:'json'}

const dmc=new Set(floss.colors.map(c=>c.code))
assert.equal(new Set(motifs.map(m=>m.slug)).size,motifs.length)
for(const m of motifs){
  assert.equal(m.cells.length,m.w*m.h)
  assert(m.cells.every(c=>c===''||dmc.has(c)),m.name)
}
for(const text of ['Привет\nМир ♥','ABCDEFGHIJKLMNOPQRSTUVWXYZ','АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ','1234567890']){
  const g=lettering(text,1,1,false,true,'3799')
  assert.equal(g.cells.length,g.w*g.h)
  assert(g.cells.filter(Boolean).length>2*(g.w+g.h)-4)
}
assert.throws(()=>lettering('A'.repeat(70),1,1,true,false,'321'))
const googleVerification=/^google[0-9a-f]+\.html$/i
for(const file of readdirSync('public').filter(f=>googleVerification.test(f))){
  assert.equal(readFileSync('dist/'+file,'utf8').trim(),'google-site-verification: '+file,
    'Invalid Google verification file: '+file)
}
const pages=readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html')&&!googleVerification.test(f))
assert(pages.includes('404.html'),'Missing 404.html')
assert(pages.length>motifs.length)
const site='https://img-pattern.github.io'
const sitemap=readFileSync('dist/sitemap.xml','utf8')
const urls=new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]))
assert(readFileSync('dist/robots.txt','utf8').includes(site+'/sitemap.xml'))
const titles=new Set(),descriptions=new Set()
const manifest=JSON.parse(readFileSync('dist/site.webmanifest','utf8'))
for(const icon of manifest.icons){
  const {width,height}=await sharp('dist'+icon.src).metadata()
  assert.equal(icon.sizes,width+'x'+height)
}
let links=0
for(const page of pages){
  const html=readFileSync('dist/'+page,'utf8')
  if(page==='404.html'){
    assert(html.includes('content="noindex"'))
  }else{
    const url=site+'/'+page.replaceAll('\\','/').replace(/index\.html$/,'')
    assert(urls.delete(url),url+' missing from sitemap')
    assert(html.includes('rel="canonical" href="'+url+'"'),url)
    assert(!html.includes('noindex'))
    assert.equal(html.match(/<h1\b/g)?.length,1,url)
    const title=html.match(/<title>(.+?)<\/title>/)?.[1]
    const description=html.match(/name="description" content="([^"]+)"/)?.[1]
    assert(title&&!titles.has(title),url+' duplicate or empty title')
    assert(description&&!descriptions.has(description),url+' duplicate or empty description')
    titles.add(title)
    descriptions.add(description)
    const image=html.match(/property="og:image" content="([^"]+)"/)?.[1]
    assert(image&&existsSync('dist'+new URL(image).pathname),url+' missing image')
    assert(html.includes('href="/favicon.svg"')&&html.includes('href="/site.webmanifest"'),url)
    assert(html.includes('name="twitter:image" content="'+image+'"'),url)
    assert(html.includes('property="og:image:alt" content="'),url)
    if(html.includes('content="summary_large_image"')){
      const {width,height}=await sharp('dist'+new URL(image).pathname).metadata()
      assert.deepEqual([width,height],[1200,630],url)
    }
    const data=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)?.[1])
    assert(data['@graph'].some(item=>item.url===url))
    if(url.endsWith('-colors/'))assert(html.includes('<div id="chips"><a'),url)
    if(html.includes('id="designer"'))assert(html.includes('id="staticChart"'))
  }
  for(const [,url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
    const {pathname}=new URL(url,'https://img-pattern.github.io/')
    const file='dist'+pathname+(pathname.endsWith('/')?'index.html':'')
    assert(existsSync(file),page+' links to missing file '+url)
    links++
  }
}
assert.equal(urls.size,0,'Unexpected sitemap URLs: '+[...urls].join(', '))
console.log(pages.length+' pages, '+links+' local links, '+motifs.length+' charts and both alphabets passed.')

