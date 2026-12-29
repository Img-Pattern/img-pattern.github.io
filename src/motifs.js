// Each character represents one full cross. Dots are unstitched fabric.
export const threads={k:'310',w:'B5200',r:'321',p:'601',o:'740',b:'820',s:'3325',t:'3845',g:'699',l:'704',y:'444',a:'972',d:'938',h:'738',v:'3837'}
const designs=[
['Wild strawberry','Garden','....gg/...glg.gg/.ggglggg/..rgggrr/.rrrrrrrr/.ryrrryrr/rrryrrrrrr/ryrrryrryr/rrryrrryrr/.ryrryrrr/..rryrrr/...rrrr/....rr'],
['Bluebell','Garden','....ggg/...g...g/..g....g/..g...bbb/..g..bbssb/..g..bbssb/..g.bbbsbbb/..g...y.y/..g/llg...gg/.llg.gg/..lggg/...gg'],
['Honey bee','Animals','...ss.ss/..swwswws/..swwswws/...ss.ss/..kkyykkky/.kyykyykyyk/kkyykyykykkk/.kyykyykyyk/..kkyykkky/....k..k'],
['Ginger cat','Animals','.o.......o/.oo.....oo/.ohoooooho/.oooodoooo/oooododoooo/ookoooo okoo/ooowwpwwooo/.oowwdwwoo/..owwwwwo..o/..ooowooo..o/.ohoowooho.o/.ohoowoohoo/.wwww.wwww'.replace(' ','')],
['Pine in snow','Winter','.....y/....yyy/.....y/....ggg/...gwggg/..ggggwgg/....glg/...glggg/..gwggglg/.ggggwgggg/...ggggg/..glggwgg/.gwggggglg/ggggggwgggg/....ddd/....ddd'],
['Snow crystal','Winter','......b/...s..b..s/....bsbsb/.b...bbb...b/..b...b...b/...b.sbs.b/ssbbbbbbbb bss/...b.sbs.b/..b...b...b/.b...bbb...b/....bsbsb/...s..b..s/......b'.replace(' ','')],
['Daisy pot','Garden','....ww/...wwww/..wwyyww/..wwyyww/...wwww/....ww/....gg/.ll.gg.gg/..llgggg/....gg/.dddddddd/..oooooo/..ohoooo/...oooo'],
['Red cap','Garden','....rrr/...rwrrr/..rrwwrrr/.rwrrrrrwr/rrwrrwwrwrr/rrrrrrrrrrr/.ddhhhh hdd/....whh/....whh/...wwhhh/.g.wwhhh.g/..ggggggg'.replace(' ','')],
['Little whale','Animals','....t.t/.....t/...bbbbbb/..bbssbbbb/.bbssbbbbbb...b.b/.bbbkbbbbbbb..bbb/bbbbbbbbbbbbbbb/.wwwwwwwwbbbb/..wwwwwwwww'],
['Peach heart','Love','..ppp...ppp/.pooop.pooop/poowwo pooooop/poowoooooooop/pooooooooooop/.pooooooooop/..pooooooop/...pooooop/....pooop/.....pop/......p'.replace(' ','')],
['Love letter','Love','bbbbbbbbbbbbb/bw bwwwwwwwbwb/bwwbwwwwwbwwb/bwwwbwwwbwwwb/bwwwrrwrrwwwb/bww wrrrrrwwwb/bwwwwrrrwwwwb/bwwbwwrwwbwwb/bwbwwwwwwwbwb/bbbbbbbbbbbbb'.replaceAll(' ','')],
['Cabin','Winter','.........dd/....rr...dd/...rwwr..dd/..rwwwwr.dd/.rwwwwwwrdd/rwwwwwwwwrrr/.hhhhhhhhhh/.hbbbhdddhh/.hbybhdddhh/.hbbbhddydh/.hhhhhdddhh/wwwwwwwwwwww'],
['Tulip','Garden','..p..p..p/..ppppppp/..prppprp/..pprrrpp/...pprpp/....ppp/.....g/..l..g..g/..ll.g.gg/...llggg/....lgg/.....g'],
['Robin','Animals','....ddd/...dhhdd/..dhhkddaa/..ddhhdd/..ddrrrrd/.dhddrrrrd/.dhhddrrrd/ddhhhddrrd/ddddddddd/d..d..d/..dd.dd'],
['Golden star','Winter','.....a/.....y/....aya/....yyy/aaayyyyy aaa/.ayywyyyya/..ayy yyya/...yyyyy/..ayy yyya/..yy...yy/.a.......a'.replaceAll(' ','')],
['Tiny bow','Love','ppp.....ppp/prrp...prrp/prrrp pprrrp/prrrppprrrp/prrpprpprrp/ppp.p p p.ppp/...pp.pp/..pp...pp/.pp.....pp'.replaceAll(' ','')],
['Berry vine','Borders',Array(5).fill('..gg..r./...g.rrr/gg.g..r./..gggggg/..r..g../.rrr.ggg/..r.....').map(s=>s.split('/')).reduce((a,b)=>a.map((s,i)=>s+b[i])).join('/')],
['Ocean diamonds','Borders',['....b...','...btb..','..btstb.','.btswstb','..btstb.','...btb..','....b...'].map(r=>r.repeat(5)).join('/')],
['Rose stripe','Borders',['...pp...','..prrp..','ggprrpgg','.ggppgg.','...gg...'].map(r=>r.repeat(6)).join('/')],
['Woven gold','Borders',['aa....aa','.aa..aa.','..abba..','...bb...','..abba..','.aa..aa.','aa....aa'].map(r=>r.repeat(6)).join('/')]
]
export const motifs=designs.map(([name,category,chart])=>{
  const rows=chart.split('/'),w=Math.max(...rows.map(r=>r.length))+4,h=rows.length+4
  const cells=Array(w*h).fill('')
  rows.forEach((row,y)=>[...row].forEach((key,x)=>{
    if(key!=='.')cells[(y+2)*w+x+2]=threads[key]
  }))
  return {name,category,slug:name.toLowerCase().replaceAll(' ','-'),w,h,cells,colors:[...new Set(cells.filter(Boolean))]}
})
