import sharp from 'sharp'
import {motifs} from '../../motifs'
import {lettering} from '../../letters'
import floss from 'craft-color-codes/data/json/dmc-floss.json'
export function getStaticPaths(){
  return [...motifs,{slug:'letters',...lettering('Home is where\nthe heart is',1,1,false,true,'3799')}].map(pattern=>({params:{slug:pattern.slug},props:{pattern}}))
}
export async function GET({props:{pattern}}){
  const {w,h,cells}=pattern
  const colors=new Map(floss.colors.map(c=>[c.code,c.hex]))
  const paths=cells.map((code,i)=>code?'<path transform="translate('+i%w+' '+Math.floor(i/w)+')" stroke="'+colors.get(code)+'" d="M.17 .17l.66 .66m0-.66-.66 .66"/>':'').join('')
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w*32+'" height="'+h*32+'" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="#efe8da"/><g stroke-width=".36" stroke-linecap="round">'+paths+'</g></svg>'
  return new Response(await sharp(Buffer.from(svg)).png({palette:true}).toBuffer(),{headers:{'Content-Type':'image/png'}})
}
