// 题面、候选层、合成与明信片共用同一套矢量纹样
const tileKit=(()=>{
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const ring=(n,s)=>repeat(n,i=>'<g transform="rotate('+i*360/n+')">'+s+'</g>')
 const ink='#194e49',gold='#e5a951',milk='#fff1ce'
 const path=(d,c,line='none',w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+line+'" stroke-width="'+w+'"/>'
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 function design(id){
  const [blue,leaf,red]=[['#266579','#759888','#b4462c'],['#235669','#91a25e','#a13c3d'],['#2f6663','#79a5a0','#bf522e'],['#325579','#83a694','#bd493a'],['#294f5b','#769a75','#ad4024']][(id+1)%5]
  const bloom=n=>ring(n,path('M0 -13Q-37 -52 0 -88Q37 -52 0 -13',red,milk,2)+path('M0 -30Q-19 -51 0 -72Q19 -51 0 -30',gold)+dot(0,-59,4.2,milk))+dot(0,0,21,ink)+dot(0,0,15,gold)+ring(8,dot(0,-10,2.5,milk))+dot(0,0,5,red)
  const rim=ring(4,path('M-149 -149H149V-72L116 -100L72 -119L0 -133L-72 -119L-116 -100L-149 -72',blue)+path('M-142 -60V-142H142V-60M-99 -137H99','none',gold,2)+repeat(9,i=>dot(i*23-92,-129+Math.abs(i-4)*2.5,2,milk)))+ring(4,'<g transform="translate(-123 -123) scale(.278)">'+bloom(8)+'</g>')
  const vine=ring(4,path('M-8 -93Q-31 -146 -99 -115Q-70 -76 -8 -93M8 -93Q31 -146 99 -115Q70 -76 8 -93',leaf,ink,3)+path('M-9 -94Q-56 -123 -94 -113M9 -94Q56 -123 94 -113','none',ink,2)+path('M0 -96Q-89 -92 -97 -51Q-103 -19 -122 -12Q-143 -65 -104 -81','none',ink,3)+'<g transform="rotate(45)">'+path('M0 -80Q-32 -111 0 -145Q32 -111 0 -80',ink,milk,3)+path('M0 -91L-9 -113L0 -134L9 -113Z',gold)+'</g>')
  const altRim=ring(4,path('M-149 -149H149V-112Q60 -149 0 -110Q-60 -149 -149 -112Z',blue)+dot(0,-130,11,gold)+dot(0,-130,6,red))
  const altLeaves=ring(8,path('M0 -84 Q-43 -112 0 -132Q43 -112 0 -84',leaf,ink,3)+dot(0,-110,8,milk))
  const layers=[rim,vine,bloom(8),altRim,altLeaves,bloom(5)]
  const draw=(keys,paper=true)=>'<svg viewBox="-150 -150 300 300" aria-hidden="true">'+(paper?'<rect x="-150" y="-150" width="300" height="300" fill="'+milk+'"/>':'')+keys.map(k=>layers[k]).join('')+'</svg>'
  return {draw,full:draw([0,1,2])}
 }
 const windows=()=>'<div class="windows">'+[1,2,3,4].map(n=>'<b>'+n+'</b>').join('')+'</div>'
 function print(id,merge){
  const {full,draw}=design(id)
  const strip=keys=>'<aside>'+keys.map(k=>draw(k)).join('')+'</aside>'
  const pieces=merge?[[0],[1],[2]]:[[0,1],[2],[0,1]]
  return '<div class="tilePrint">'+strip(pieces)+'<div>'+full+'</div>'+strip([...pieces].reverse())+'</div>'
 }
 const names=['四角花边','双叶枝蔓','八瓣花心','圆珠花边','单叶花环','五瓣花心']
 function mount(root,id,merge,shuffle,onReward,reduced,session=null){
  const defaults=design(id),rule=session?.rule
  const layer=url=>'<image width="300" height="300" href="'+url.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"/>'
  const draw=rule?.images?keys=>'<svg viewBox="0 0 300 300">'+(rule.base?layer(rule.base):'<rect width="300" height="300" fill="#fff1ce"/>')+keys.map(k=>layer(rule.images[k])).join('')+'</svg>':defaults.draw
  const full=rule?.full?'<svg viewBox="0 0 300 300">'+layer(rule.full)+'</svg>':draw([0,1,2])
  const selected=new Set(),order=shuffle(session?.rule?.layers??[0,1,2,5]),pairs=[0,1,2].map(i=>shuffle([i,i+3]))
  let active=0,finished=false,ready=false,pointer=null,dy=0,timer
  const q=s=>root.querySelector(s),many=s=>[...root.querySelectorAll(s)]
  const halo='<svg class="halo" viewBox="-180 -180 360 360">'+ring(16,path('M0 -117Q-32 -148 0 -177Q32 -148 0 -117','none','#efc06a',.8)+dot(0,-160,2,'#ffdf90'))+'<circle r="141" fill="none" stroke="#f0c278"/><circle r="147" fill="none" stroke="#f0c278"/></svg>'
  root.innerHTML=`<section class="kiln ${merge?'merge':'seek'}">
   <div class="glow"></div><div class="khead"><div>✦　嶝 岛 花 砖　✦</div><h2>${merge?'合一朵花':'寻一朵花'}</h2><p class="clue"></p></div>
   <div class="kilnStage">${halo}
   ${merge?repeat(3,i=>'<div class="layer" style="--row:'+(i-1)+'"><div class="plane"></div></div>'):'<div class="flat"></div>'}
   <div class="master">${full}</div>
   ${repeat(24,i=>'<i class="glint" style="--a:'+i*15+'deg;--d:'+i%5*.063+'s"></i>')}
   </div>
   <div class="tools"><div class="note" aria-live="polite"></div><div class="samples"></div>
   <button class="undo">↶　重新选择</button></div>
   <button class="collect" hidden>获取明信片</button>
  </section>`
  const stage=q('.kilnStage'),scene=q('.kiln'),samples=q('.samples'),note=q('.note'),clue=q('.clue')
  function done(){
   if(finished)return
   finished=true
   if(session?.rule){
    q('.flat').innerHTML=full
    scene.inert=true
    timer=setTimeout(onReward,reduced?0:260)
    return
   }
   scene.classList.add('firing')
   q('.tools').hidden=true
   q('h2').textContent='花开嶝岛';clue.textContent='三层相合，花砖成形'
   timer=setTimeout(()=>{
    scene.classList.add('settled')
    q('h2').textContent='八瓣花砖';clue.textContent='✦　纹样还原　✦'
    q('.collect').hidden=false
   },reduced?0:1730)
  }
  q('.collect').onclick=()=>{if(finished&&scene.isConnected)onReward()}
  function fill(k){
   const plane=many('.plane')[k]
   plane.innerHTML=draw([k]);plane.classList.add('filled')
   if(!reduced)plane.firstChild.animate([{opacity:0,transform:'scale(1.35)'},{opacity:1,transform:'scale(1)'}],340)
  }
  function update(){
   if(merge){
    ready=active===3;scene.classList.toggle('ready',ready)
    many('.plane').forEach((p,i)=>p.classList.toggle('current',i===active))
    if(ready){
     clue.textContent='三层已齐，向上轻推';note.textContent=''
     samples.innerHTML='<button class="combine"><span>⌃</span>上滑合成<small>也可轻点合成</small></button>'
     q('.combine').onclick=e=>{if(e.detail===0||!suppress)done()}
     return
    }
    clue.textContent=['找四角都有小花的边框','找成对舒展的枝叶','找八瓣的花心'][active]
    note.textContent=['一　花边','二　枝叶','三　花心'][active]
   }else{
    clue.textContent=session?.hint||'四角小花、成对的叶、八瓣花心'
    q('.flat').innerHTML=draw([...selected].sort())
    note.textContent=selected.size===3?'再看看花瓣，点已选纹样可撤回':'从四张里找出三张 · 已选 '+selected.size+' 张'
   }
   const choices=merge?pairs[active]:order
   samples.innerHTML=choices.map(k=>'<button class="sample" aria-label="'+names[k]+'" aria-pressed="'+selected.has(k)+'">'+draw([k])+'</button>').join('')
   many('.sample').forEach((b,j)=>b.onclick=()=>{
    if(finished||ready||!b.isConnected)return
    const k=choices[j]
    if(merge){
     if(k!==active){note.textContent='再看一眼，试试另一块';b.classList.add('miss');return}
     fill(active++);update()
    }else{
     if(selected.has(k))selected.delete(k)
     else if(selected.size<3)selected.add(k)
     update()
     if(!reduced)q('.flat svg').animate([{transform:'scale(.94)',opacity:.74},{transform:'scale(1)',opacity:1}],250)
     session?.status("playing",selected.size)
     if(rule?rule.matches(selected):selected.size===3&&!selected.has(5))done()
    }
   })
  }
  let suppress=false
  q('.undo').onclick=()=>{
   if(finished)return
   active=0;selected.clear();many('.plane').forEach(p=>{p.innerHTML='';p.classList.remove('filled')});update()
  }
  function reset(){
   pointer=null;dy=0;scene.classList.remove('holding');scene.style.setProperty('--spread','1')
  }
  scene.onpointerdown=e=>{
   if(!ready||finished||!e.isPrimary||e.target.closest('.undo'))return
   suppress=false;dy=0;pointer={id:e.pointerId,y:e.clientY,x:e.clientX}
   if(e.buttons)e.target.setPointerCapture(e.pointerId)
   scene.classList.add('holding')
  }
  scene.onpointermove=e=>{
   if(pointer?.id!==e.pointerId)return
   dy=pointer.y-e.clientY
   if(Math.hypot(dy,e.clientX-pointer.x)>7)suppress=true
   scene.style.setProperty('--spread',String(1-Math.max(0,Math.min(.93,dy/110))))
  }
  scene.onpointerup=e=>{
   if(pointer?.id!==e.pointerId)return
   const d=pointer.y-e.clientY; if(Math.hypot(d,e.clientX-pointer.x)>7)suppress=true
   const ok=d>=32&&d>Math.abs(e.clientX-pointer.x)
   reset();if(ok)done()
  }
  scene.onpointercancel=()=>{suppress=true;reset()}
  update()
  return ()=>{clearTimeout(timer);reset()}
 }
 return {design,print,mount,windows}
})()

