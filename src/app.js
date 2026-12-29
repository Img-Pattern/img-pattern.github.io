import {brands,symbols,ink,quantize,render,surface} from './pattern.js'

const $=id=>document.getElementById(id)
const all=s=>document.querySelectorAll(s)
const editor=$('editor'), library=$('library'),canvas=$('canvas'),file=$('file')
const value=id=>Number($(id).value)
const craft=()=>value('craft')
const title=()=>$('craft').selectedOptions[0].text
let image,pattern,mode=0,brush=0,history=[],cropped,timer,frame,project
const controls=[...all('aside select,aside input')]
function notify(text){
  const message=$('message')
  ;(document.querySelector('dialog[open]')||document.body).append(message)
  message.textContent=text
  clearTimeout(timer)
  timer=setTimeout(()=>message.textContent='',3000)
}
if($('menu'))$('menu').onclick=()=>document.querySelector('nav').classList.toggle('open')
if($('menu'))document.querySelector('nav').onclick=e=>{
  document.querySelector('nav').classList.remove('open')
  if(e.target.closest('a')?.hash==='#crafts')expand(true)
}
function expand(open){
  document.querySelector('.cards').classList.toggle('expanded',open)
  $('all').firstChild.textContent=open?'Show fewer ':'View all 10 tools '
  $('all').setAttribute('aria-expanded',String(open))
}
if($('all'))$('all').onclick=()=>expand($('all').getAttribute('aria-expanded')!=='true')
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
all('[data-mode]').forEach(b=>b.onclick=()=>{mode=+b.dataset.mode;draw()})
all('[data-img]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.img
  openPhoto('/'+i+'.webp',i>=10?0:i)
})

$('upload').onclick=$('replace').onclick=()=>file.click()
file.onchange=()=>{if(file.files.length)loadFile(file.files[0]);file.value=''}
window.ondragover=e=>{e.preventDefault();document.body.classList.add('drag')}
window.ondragleave=e=>{if(!e.relatedTarget)document.body.classList.remove('drag')}
window.ondrop=e=>{
  e.preventDefault()
  document.body.classList.remove('drag')
  loadFile(e.dataTransfer.files[0])
}
async function loadFile(f){
  if(!/^image\/(jpeg|png|webp)$/.test(f?.type))return notify('Choose a JPG, PNG or WebP file.')
  const url=URL.createObjectURL(f)
  try{await openPhoto(url,editor.open?craft():Number($('upload').dataset.default||0))}
  finally{URL.revokeObjectURL(url)}
}
const brandNames=Object.keys(brands)
brandNames.forEach(name=>$('brand').add(new Option(name,name)))
function defaults(){
  $('brand').selectedIndex=[0,0,2,5,1,5,8,7,6,7][craft()]
  $('density').value=[14,12,5,4,10,5,10,4,3,10][craft()]
}
async function openPhoto(src,id,saved){
  const next=new Image()
  next.src=src
  try{await next.decode()}catch{return notify('Could not read this photo. Try another file.')}
  image=next
  project=saved?.id
  controls.forEach(c=>{
    if(c.type==='checkbox')c.checked=false
    else if(c.tagName==='SELECT')c.selectedIndex=0
    else c.value=c.defaultValue
  })
  $('craft').value=id
  defaults()
  if(saved)controls.forEach(c=>c.type==='checkbox'?c.checked=saved.settings[c.id]:c.value=saved.settings[c.id])
  mode=0
  library.close()
  if(!editor.open)editor.showModal()
  editor.scrollTop=0
  document.querySelector('details').open=false
  setZoom(false)
  cancelAnimationFrame(frame)
  generate(saved?.pattern)
}
function generate(saved){
  const ratio=value('ratio')||image.width/image.height
  const sw=Math.min(image.width,image.height*ratio)*100/value('zoom'),sh=sw/ratio
  const sx=(image.width-sw)*value('horizontal')/100,sy=(image.height-sh)*value('vertical')/100
  const w=value('widths'),h=Math.max(1,Math.min(300,Math.round(w/ratio)))
  if(w/ratio>300||w/ratio<1){
    $('ratio').value=w/ratio>300?'.75':'1.33333'
    notify('Crop adjusted to fit the grid.')
    return generate()
  }
  cropped=surface(w*5,h*5)
  const ctx=cropped.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,cropped.width,cropped.height)
  ctx.drawImage(image,sx,sy,sw,sh,0,0,cropped.width,cropped.height)
  const small=surface(w,h).getContext('2d')
  small.imageSmoothingQuality='high'
  small.drawImage(cropped,0,0,w,h)
  const data=small.getImageData(0,0,w,h).data
  const contrast=(100+value('contrast'))/(100-value('contrast'))
  for(let i=0;i<data.length;i++)if(i%4!==3)data[i]=(data[i]-128)*contrast+128+value('light')
  const brand=$('brand').value
  $('colors').disabled=brand==='Black & white'
  all('input[type=range]').forEach(c=>c.previousElementSibling.value=c.disabled?2:c.value)
  pattern=saved||quantize(data,w,h,value('colors'),brand,$('clean').checked)
  brush=0;history=[]
  draw()
}
controls.forEach(c=>c.oninput=()=>{
  if(c.id==='craft')defaults()
  if(c.id==='density'){c.previousElementSibling.value=c.value;return stats()}
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>generate())
})
$('reset').onclick=()=>{
  all('details input').forEach(c=>c.value=c.defaultValue)
  $('ratio').value=0
  generate()
}
function stats(){
  const {w,h}=pattern
  const cm=n=>(2.54*n/value('density')).toFixed(1)
  $('stats').textContent=new Set(pattern.cells).size+' colors · '+(w*h).toLocaleString('en-US')+' cells · '+w+' × '+h+' · '+cm(w)+' × '+cm(h)+' cm'
}
const describe=(c,i,count)=>symbols[i]+' · '+c.code+' '+c.name+' · '+count+' '+([0,1,3,5].includes(craft())?'stitches':'cells')
let preview,highlighted=null
function highlight(index){
  if(highlighted===index)return
  highlighted=index
  const ctx=canvas.getContext('2d')
  ctx.drawImage(preview,0,0)
  if(index!==null){
    const {w,h,cells}=pattern
    const mask=surface(w,h),shade=mask.getContext('2d')
    shade.fillStyle='rgba(218,214,207,.83)'
    shade.fillRect(0,0,w,h)
    cells.forEach((color,n)=>{
      if(color===index)shade.clearRect(n%w,Math.floor(n/w),1,1)
    })
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(mask,0,0,canvas.width,canvas.height)
  }
  const b=$('swatches').children[index??brush]
  $('hint').textContent=b.getAttribute('aria-label')
}
function palette(){
  const counts=pattern.palette.map(()=>0)
  pattern.cells.forEach(i=>counts[i]++)
  $('swatches').replaceChildren(...pattern.palette.map((c,i)=>{
    const b=document.createElement('button')
    b.style.background=c.hex;b.style.color=ink(c)
    b.textContent=symbols[i]
    b.setAttribute('aria-label',$('brand').value+' · '+describe(c,i,counts[i]))
    b.setAttribute('aria-pressed',String(i===brush))
    if(i===brush)b.className='picked'
    b.onpointerenter=()=>highlight(i)
    b.onpointerleave=()=>highlight(null)
    b.onfocus=()=>highlight(i)
    b.onblur=()=>highlight(null)
    b.onclick=()=>{
      brush=i
      Array.from($('swatches').children).forEach((el,j)=>{
        el.classList.toggle('picked',i===j)
        el.setAttribute('aria-pressed',String(i===j))
      })
      highlight(i)
    }
    return b
  }))
  $('hint').textContent=$('swatches').children[brush].getAttribute('aria-label')
  $('paintHelp').textContent='Hover to locate a color. Select it to paint. Image and grid changes reset edits.'+(craft()===8?' LEGO codes are local indices.':'')
  $('undo').disabled=!history.length
}
function draw(){
  all('[data-mode]').forEach(b=>b.classList.toggle('active',+b.dataset.mode===mode))
  const source=mode===3?cropped:render(pattern,craft(),mode)
  preview=source
  highlighted=null
  canvas.width=source.width;canvas.height=source.height
  canvas.getContext('2d').drawImage(source,0,0)
  stats();palette()
}
function setZoom(on){
  canvas.parentElement.classList.toggle('large',on)
  $('magnify').textContent=on?'Fit':'Zoom in'
}
$('magnify').onclick=()=>setZoom(!canvas.parentElement.classList.contains('large'))
canvas.onclick=e=>{
  if(mode===3)return
  const {w,h,cells}=pattern
  const i=Math.floor(e.offsetY*h/canvas.clientHeight)*w+Math.floor(e.offsetX*w/canvas.clientWidth)
  if(cells[i]===brush||cells[i]===undefined)return
  history.push([i,cells[i]]);cells[i]=brush;draw()
}
$('undo').onclick=()=>{
  const [i,color]=history.pop()
  pattern.cells[i]=color;draw()
}
$('png').onclick=()=>{
  const a=document.createElement('a')
  a.download='img-pattern-'+title()+'.png'
  a.href=(mode===3?render(pattern,craft(),2):preview).toDataURL()
  a.click()
}
$('print').onclick=()=>{
  const {w,h,palette,cells}=pattern
  const paper=$('paper')
  paper.replaceChildren()
  function add(parent,tag,text){
    const element=document.createElement(tag)
    element.textContent=text;parent.append(element)
    return element
  }
  add(paper,'h2','Img Pattern · '+title())
  add(paper,'h3',$('stats').textContent+' · '+$('brand').value)
  palette.forEach((c,i)=>{
    const row=add(paper,'div',describe(c,i,cells.filter(n=>n===i).length))
    const chip=document.createElement('i');chip.style.background=c.hex;row.prepend(chip)
  })
  add(paper,'p','Approximate colors · craft-color-codes by MakeBead (https://makebead.com) · CC BY 4.0 / MIT. '+(craft()===8?'LEGO numbers are palette indices.':''))
  for(let y=0;y<h;y+=50)for(let x=0;x<w;x+=40){
    const page=add(paper,'section','')
    add(page,'h3',title()+' · Columns '+(x+1)+'–'+Math.min(w,x+40)+' · Rows '+(y+1)+'–'+Math.min(h,y+50))
    page.append(render(pattern,craft(),2,x,y,$('bw').checked,true))
  }
  editor.close()
  window.print()
  if(!editor.open)editor.showModal()
}
window.onafterprint=()=>$('paper').replaceChildren()

// Keep the original database name so existing saved projects survive the rename.
function database(action){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('patternly',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('projects',{keyPath:'id'})
    request.onerror=()=>reject(request.error)
    request.onsuccess=()=>{
      const db=request.result,tx=db.transaction('projects','readwrite')
      const result=action(tx.objectStore('projects'))
      tx.oncomplete=()=>{db.close();resolve(result.result)}
      tx.onabort=()=>{db.close();reject(tx.error)}
    }
  })
}
$('save').onclick=async()=>{
  try{
    const scale=Math.min(1,1600/Math.max(image.width,image.height))
    const src=surface(Math.max(1,image.width*scale),Math.max(1,image.height*scale))
    src.getContext('2d').drawImage(image,0,0,src.width,src.height)
    const settings=Object.fromEntries(controls.map(c=>[c.id,c.type==='checkbox'?c.checked:c.value]))
    project??=Date.now()
    await database(store=>store.put({id:project,settings,pattern,src:src.toDataURL('image/webp',.93),title:title()}))
    notify('Saved to My patterns')
  }catch{notify('Cannot save. Check browser storage.')}
}
$('saved').onclick=async()=>{
  if(!library.open)library.showModal()
  try{
    const data=await database(store=>store.getAll())
    $('list').textContent=data.length?'':'No patterns yet. Open a photo and choose Save.'
    data.reverse().forEach(item=>{
      const row=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button')
      row.className='row'
      open.textContent=item.title+' · '+item.pattern.w+' × '+item.pattern.h
      const preview=new Image();preview.src=item.src;open.prepend(preview)
      open.onclick=()=>openPhoto(item.src,item.settings.craft,item)
      remove.textContent='Delete'
      remove.onclick=async()=>{
        if(confirm('Delete this saved pattern?')){
          await database(store=>store.delete(item.id))
          $('saved').click()
        }
      }
      row.append(open,remove);$('list').append(row)
    })
  }catch{notify('Cannot access saved patterns.')}
}

const sample=new URLSearchParams(location.search).get("example")
if(sample!==null && /^([0-9]|1[01])$/.test(sample))document.querySelector("[data-img=\""+sample+"\"]")?.click()

