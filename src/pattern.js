import floss from 'craft-color-codes/data/json/dmc-floss.json'
import diamond from 'craft-color-codes/data/json/dmc-diamond.json'
import perler from 'craft-color-codes/data/json/perler-midi.json'
import hama from 'craft-color-codes/data/json/hama-midi.json'
import artkal from 'craft-color-codes/data/json/artkal-s.json'
import yarn from 'craft-color-codes/data/json/red-heart-super-saver.json'
import lego from 'craft-color-codes/data/json/lego.json'

export const brands = {
  'DMC floss':floss.colors, 'DMC drills':diamond.colors,
  'Perler Midi':perler.colors,'Hama Midi':hama.colors,'Artkal S':artkal.colors,
  'Red Heart Super Saver':yarn.colors,'LEGO':lego.colors,
  'Black & white':[{hex:'#ffffff',rgb:[255,255,255],code:'Open',name:'White'},{hex:'#161616',rgb:[22,22,22],code:'Filled',name:'Black'}],
  'Image colors':null
}
export const symbols='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+*#%'
export const ink=({rgb:[r,g,b]})=>r*.3+g*.59+b*.11>150?'#161616':'#fff'
const distance=([r,g,b],[x,y,z])=>3*(r-x)**2+5*(g-y)**2+2*(b-z)**2
function nearest(rgb,palette){
  let min=Infinity,index=0
  palette.forEach((c,i)=>{
    const d=distance(rgb,c.rgb)
    if(d<min){index=i;min=d}
  })
  return index
}

// Split the most varied group along its widest channel, at the median.
function group(pixels){
  const ranges=[0,1,2].map(k=>{
    let min=255,max=0
    for(const p of pixels){min=Math.min(min,p[k]);max=Math.max(max,p[k])}
    return max-min
  })
  const span=Math.max(...ranges)
  return {pixels,axis:ranges.indexOf(span),score:span*Math.sqrt(pixels.length)}
}
export function quantize(data,w,h,max,brand,clean){
  const pixels=[]
  for(let i=0;i<data.length;i+=4)pixels.push([data[i],data[i+1],data[i+2]])
  const catalogue=brands[brand]
  let palette=[]
  if(brand==='Black & white')palette=catalogue
  else {
    const groups=[group(pixels.slice())]
    while(groups.length<max){
      groups.sort((a,b)=>b.score-a.score)
      if(!groups[0].score)break
      const {pixels:list,axis}=groups.shift()
      list.sort((a,b)=>a[axis]-b[axis])
      const mid=list.length>>1
      groups.push(group(list.slice(0,mid)),group(list.slice(mid)))
    }
    for(const g of groups){
      const rgb=[0,1,2].map(k=>Math.round(g.pixels.reduce((sum,p)=>sum+p[k],0)/g.pixels.length))
      const hex='#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join('')
      const color=catalogue?catalogue[nearest(rgb,catalogue)]:{rgb,hex,code:hex,name:''}
      if(!palette.includes(color))palette.push(color)
    }
  }
  let cells=pixels.map(p=>nearest(p,palette))
  if(clean)cells=cells.map((v,i)=>{
    if(i<w||i>=w*(h-1)||i%w===0||i%w===w-1)return v
    const around=[cells[i-1],cells[i+1],cells[i-w],cells[i+w]]
    if(around.includes(v))return v
    return around.find(c=>around.filter(a=>a===c).length>=2)??v
  })
  return {w,h,cells,palette}
}

export function surface(w,h){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  return canvas
}
function tile(color,i,craft,mode,bw){
  const canvas=surface(24,24),ctx=canvas.getContext('2d')
  const fill=hex=>{ctx.fillStyle=hex;ctx.fillRect(0,0,24,24)}
  function line(x,y,X,Y,width,stroke){
    ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
  }
  function circle(r,style){
    ctx.fillStyle=style;ctx.beginPath();ctx.arc(12,12,r,0,2*Math.PI);ctx.fill()
  }
  fill(bw?'white':color.hex)
  if(mode){
    ctx.strokeStyle='#8888';ctx.strokeRect(.5,.5,24,24)
    if(mode===2){
      ctx.font='bold 16px Arial';ctx.textAlign='center';ctx.fillStyle=bw?'black':ink(color)
      ctx.fillText(symbols[i],12,18)
    }
  }else if([0,1,3,5].includes(craft)){
    fill('#0005')
    const stitch=(x,y,X,Y)=>{
      line(x,y,X,Y,12,'#0004');line(x,y,X,Y,10,color.hex);line(x,y-2,X,Y-2,2,'#fff3')
    }
    if(craft===3||craft===5){
      stitch(3,0,12,24);stitch(21,0,12,24)
      if(craft===3)stitch(0,4,24,4)
    }else{
      if(craft===0)stitch(0,0,24,24)
      stitch(24,0,0,24)
    }
  }else if([2,6,8].includes(craft)){
    if(craft!==8)fill('#f5efe7')
    circle(11.8,'#0003');circle(10.5,color.hex)
    line(6,6,10,4,2,'#fff6')
    if(craft!==8)circle(4,'#422f2b')
  }else if(craft===4){
    line(0,0,24,0,8,'#fff6');line(0,24,24,24,7,'#0004')
    line(0,0,0,24,7,'#fff3');line(24,0,24,24,7,'#0002')
  }else if(craft===7){
    ctx.strokeStyle='#9c8862';ctx.lineWidth=4;ctx.strokeRect(0,0,24,24)
  }
  return canvas
}
export function render(pattern,craft,mode,x=0,y=0,bw=false,print=false){
  const {w,h,cells,palette}=pattern
  const cols=print?Math.min(40,w-x):w,rows=print?Math.min(50,h-y):h
  const canvas=surface(cols*24,rows*24),ctx=canvas.getContext('2d')
  const tiles=palette.map((c,i)=>tile(c,i,craft,mode,bw))
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)ctx.drawImage(tiles[cells[(j+y)*w+i+x]],i*24,j*24)
  if(mode){
    ctx.fillStyle='#2229'
    for(let i=0;i<cols;i+=10)ctx.fillRect(i*24,0,2,canvas.height)
    for(let i=0;i<rows;i+=10)ctx.fillRect(0,i*24,canvas.width,2)
  }
  return canvas
}
