import {lettering} from './letters'
import {brands,ink,symbols,surface} from './pattern'
const $=id=>document.getElementById(id)
const {pattern,crochet}=$('designer').dataset
const yarn=crochet==='true',source=pattern?JSON.parse(pattern):null
const catalog=brands[yarn?'Red Heart Super Saver':'DMC floss']
const lookup=new Map(catalog.map(c=>[String(c.code),c]))
const chart=$('chart')
let grid,brush=source?.colors[0]??(yarn?'3950':'3799'),editing=false,erase=false,changes=[],codes=[]
function search(){
  const q=$('query').value.toLowerCase().trim()
  const list=catalog.filter(c=>(c.code+' '+c.name).toLowerCase().includes(q))
  $('thread').replaceChildren(...list.map(c=>new Option(c.code+' · '+c.name,c.code)))
  if(!list.length){
    $('thread').add(new Option('No matching colors',''))
    return
  }
  $('thread').value=list.some(c=>String(c.code)===brush)?brush:String(list[0].code)
  choose()
}
function choose(){
  if(!$('thread').value)return
  brush=$('thread').value
  $('thread').style.borderLeft='28px solid '+lookup.get(brush).hex
  setErase(false)
  if(!editing&&!source&&!changes.length)generate()
  else if(grid)paint()
}
function generate(){
  try{
    grid=source?structuredClone(source):lettering($('words').value,+$('scale').value,+$('gap').value,$('align').value==='Left',$('border').checked,brush)
    $('error').textContent=''
    changes=[]
    update()
  }catch(err){
    $('error').textContent=err.message
    grid=null;chart.width=0
    for(const id of ['size','key','runs'])if($(id))$(id).replaceChildren()
  }
}
function paint(focus='',target=chart,x0=0,y0=0,cols=grid.w,rows=grid.h){
  const step=18
  target.width=cols*step;target.height=rows*step
  const ctx=target.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,target.width,target.height)
  ctx.font='bold 12px Arial';ctx.textAlign='center'
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const code=grid.cells[(y+y0)*grid.w+x+x0]
    if(!code)continue
    const c=lookup.get(code)
    ctx.globalAlpha=focus&&focus!==code ? .13 : 1
    ctx.fillStyle=c.hex
    ctx.fillRect(x*step,y*step,step,step)
    ctx.fillStyle=ink(c)
    ctx.fillText(codes.length===1?'•':symbols[codes.indexOf(code)],x*step+9,y*step+13)
  }
  ctx.globalAlpha=1
  for(let x=0;x<=cols;x++){
    ctx.fillStyle=(x+x0)%10?'#635e533d':'#453d35a8'
    ctx.fillRect(x*step,0,(x+x0)%10?1:2,target.height)
  }
  for(let y=0;y<=rows;y++){
    ctx.fillStyle=(y+y0)%10?'#635e533d':'#453d35a8'
    ctx.fillRect(0,y*step,target.width,(y+y0)%10?1:2)
  }
}
function size(){
  if(!grid)return
  const {w,h}=grid
  const x=w/Math.max(1,+$('count').value),y=h/Math.max(1,+($( 'rows')||$('count')).value)
  $('size').textContent=w+' × '+h+' cells · '+grid.cells.filter(Boolean).length+' filled · '+x.toFixed(1)+' × '+y.toFixed(1)+' in ('+(x*2.54).toFixed(1)+' × '+(y*2.54).toFixed(1)+' cm)'
}
function update(){
  const {cells,w,h}=grid
  codes=[...new Set(cells.filter(Boolean))]
  size();paint()
  $('undoGrid').disabled=!changes.length
  $('key').replaceChildren(...codes.map((code,i)=>{
    const c=lookup.get(code),button=document.createElement('button')
    button.textContent=(codes.length===1?'•':symbols[i])+' · '+(yarn?'':'DMC ')+code+' '+c.name+' · '+cells.filter(v=>v===code).length+' stitches'
    button.style.borderLeft='24px solid '+c.hex
    button.onpointerenter=button.onfocus=()=>paint(code)
    button.onpointerleave=button.onblur=()=>paint()
    button.onclick=()=>{
      if(!editing)setEdit(true)
      $('query').value='';brush=code;search()
    }
    return button
  }))
  if(yarn){
    const lines=[]
    for(let n=0;n<h;n++){
      const row=cells.slice((h-n-1)*w,(h-n)*w)
      if(n%2===0)row.reverse()
      const runs=[]
      for(const c of row){
        if(runs.at(-1)?.c===c)runs.at(-1).count++
        else runs.push({c,count:1})
      }
      lines.push('Row '+(n+1)+(n%2?' →  ':' ←  ')+runs.map(r=>r.count+' '+(r.c?(codes.length===1?'•':symbols[codes.indexOf(r.c)]):'background')).join(', '))
    }
    $('runs').textContent=lines.join('\n')
  }
}
function setErase(on){
  erase=on
  $('erase').textContent=on?'Paint':'Erase'
}
function setEdit(on){
  if(!grid)return
  editing=on
  $('editing').hidden=!on
  $('edit').textContent=on?'Done editing':'Edit grid'
  chart.classList.toggle('editable',on)
  for(const id of ['words','gap','scale','align','border'])if($(id))$(id).disabled=on
  setErase(false)
}
chart.onclick=e=>{
  if(!editing||!grid)return
  const i=Math.floor(e.offsetY*grid.h/chart.clientHeight)*grid.w+Math.floor(e.offsetX*grid.w/chart.clientWidth)
  const code=erase?'':brush
  if(grid.cells[i]===code)return
  if(code&&!codes.includes(code)&&codes.length===symbols.length){$('error').textContent='Use up to 40 colors.';return}
  changes.push([i,grid.cells[i]])
  grid.cells[i]=code
  update()
}
$('edit').onclick=()=>setEdit(!editing)
$('erase').onclick=()=>setErase(!erase)
$('undoGrid').onclick=()=>{
  const [i,c]=changes.pop();grid.cells[i]=c;update()
}
$('resetGrid').onclick=generate
$('query').oninput=search
$('thread').onchange=choose
for(const id of ['words','gap','scale','align','border'])if($(id))$(id).oninput=generate
$('count').oninput=size
if(yarn)$('rows').oninput=size
$('download').onclick=()=>{
  if(!grid)return
  paint()
  const a=document.createElement('a')
  a.download=(source?.slug||'letters')+'.png'
  a.href=chart.toDataURL()
  a.click()
}
$('printGrid').onclick=()=>{
  if(!grid)return
  const paper=$('paper')
  document.body.append(paper)
  paper.replaceChildren()
  const heading=document.createElement('h2')
  heading.textContent=source?.name||'Img Pattern · Letters'
  paper.append(heading,$('size').cloneNode(true),$('key').cloneNode(true))
  const {w,h}=grid
  const across=w<=90&&h<=50?w:50
  for(let y=0;y<h;y+=60)for(let x=0;x<w;x+=across){
    const page=document.createElement('section'),tile=surface(1,1)
    const cols=Math.min(across,w-x),rows=Math.min(60,h-y)
    page.textContent='Columns '+(x+1)+'–'+(x+cols)+' · Rows '+(y+1)+'–'+(y+rows)
    paint('',tile,x,y,cols,rows)
    page.append(tile);paper.append(page)
  }
  if(yarn)paper.append($('runs').cloneNode(true))
  window.print()
}
window.onafterprint=()=>$('paper').replaceChildren()
search()
if(source)generate()


$('staticChart').hidden=true
chart.hidden=false
