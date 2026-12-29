import {metadata} from '../metadata'
import {crafts} from '../crafts'
export function GET({site}){
  const paths=[...Object.keys(metadata),...crafts.map(c=>c.path)]
  const urls=paths.map(path=>'<url><loc>'+new URL(path,site).href+'</loc></url>').join('\n')
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls+'</urlset>',{headers:{'Content-Type':'application/xml'}})
}
