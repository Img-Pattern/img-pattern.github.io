import {brands} from './pattern'
const $=id=>document.getElementById(id)
const calc=$('calculator')
if(calc){
  function calculate(){
    const fields=Array.from(calc.querySelectorAll('input'))
    const [a,b,c,d,e,f]=fields.map(i=>i.valueAsNumber)
    const answer=$('answer')
    answer.textContent='Check your values. Use positive rates and fees below 100%.'
    if(fields.some(i=>!i.validity.valid||!Number.isFinite(i.valueAsNumber)))return
    const inch=(w,h)=>w.toFixed(1)+' × '+h.toFixed(1)+' in ('+(2.54*w).toFixed(1)+' × '+(2.54*h).toFixed(1)+' cm)'
    switch(calc.dataset.kind){
      case 'fabric-size':
        if(a*b*c>0)answer.textContent='Design · '+inch(a/c,b/c)+'\nCut · '+inch(a/c+2*d,b/c+2*d)
        break
      case 'thread':{
        if(b*c*e*f===0)return
        const m=a*b*c*(1+d/100)/1000
        answer.textContent=m.toFixed(2)+' m of individual strands\n'+(m/(e*f)).toFixed(2)+' skeins · Buy '+Math.ceil(m/(e*f))
        break
      }
      case 'stitch-time':{
        if(b*c*d===0)return
        const hours=a/b*(1+e/100),sessions=Math.ceil(hours*60/c)
        answer.textContent=hours.toFixed(1)+' hours · '+sessions+' sessions\n'+Math.ceil(sessions/d)+' weeks'
        break
      }
      case 'crochet-price':{
        if(f>=100)return
        const cost=a+b*c+d
        answer.textContent='Cost · $'+cost.toFixed(2)+'\nSelling price · $'+(cost*(1+e/100)/(1-f/100)).toFixed(2)
      }
    }
  }
  calc.oninput=calculate
  calculate()
}
if($('colorsTool')){
  const match=$('colorsTool').dataset.match==='true'
  function refresh(){
    if(!match){
      const q=$('find').value.trim().toLowerCase()
      let total=0
      for(const card of $('chips').children){
        card.hidden=!card.textContent.toLowerCase().includes(q)
        if(!card.hidden)total++
      }
      $('summary').textContent=total+' shades · Select a shade to compare palettes'
      return
    }
    const list=brands[$('catalog').value]
    let result=[]
    if(match){
      const hex=$('hex').value.replace(/^#/,'')
      if(!/^[\da-f]{6}$/i.test(hex)){
        $('summary').textContent='Enter six hex digits.'
        $('chips').replaceChildren()
        return
      }
      $('sample').value='#'+hex
      const [r,g,b]=hex.match(/../g).map(n=>parseInt(n,16))
      const distance=({rgb:[x,y,z]})=>3*(r-x)**2+5*(g-y)**2+2*(b-z)**2
      result=list.slice().sort((a,b)=>distance(a)-distance(b)).slice(0,8)
    }
    $('summary').textContent=match?'Closest matches first':result.length+' shades · Select a shade to compare palettes'
    $('chips').replaceChildren(...result.map(c=>{
      const card=document.createElement('a'),chip=document.createElement('i'),name=document.createElement('strong')
      card.href='/tools/color-match/#color='+c.hex.slice(1)+'&brand='+encodeURIComponent($('catalog').value)
      chip.style.background=c.hex
      name.textContent=c.code+' · '+c.name
      card.append(chip,name,c.hex)
      return card
    }))
  }
  if(match){
    const params=new URLSearchParams(location.hash.slice(1)||location.search)
    if(params.has('color'))$('hex').value=params.get('color')
    if(Array.from($('catalog').options).some(o=>o.value===params.get('brand')))$('catalog').value=params.get('brand')
    $('sample').oninput=()=>$('hex').value=$('sample').value
  }
  if(!match)$('catalog').onchange=()=>location.assign($('catalog').selectedOptions[0].dataset.path)
  else window.onhashchange=()=>location.reload()
  $('colorsTool').oninput=refresh
  refresh()
}
