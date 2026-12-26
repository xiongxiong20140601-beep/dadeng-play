// 本地演示宿主。坐标为日景候选图上的方形裁切范围。
const details=[
 ['燕尾脊',314,123,302],['花窗',422,459,135],['红砖墙',531,467,110],['雕花梁',652,329,200],['石狮',779,551,118],['石阶',707,652,210],['门扇',683,467,155],['灯笼',833,369,144],['檐瓦',993,213,152],['石柱',580,424,145],['山墙',38,359,190],['窗棂',1124,185,141],['院门',1220,496,200],['石砌墙',1150,807,163],['屋脊花饰',742,177,150]
]
const buildings=details.map(([name],i)=>({name:name+'小院',pairs:2+i%3,ids:[i,(i+4)%15,(i+7)%15,(i+11)%15]}))
// 按地图顺序固定本轮随机组合，分别对应关卡 A、B。
const assignments=[["配对","韵律"],
 ["合花","配对"],
 ["叠花","韵律"],
 ["合花","叠花"],
 ["拼图","叠花"],
 ["拼图","合花"],
 ["配对","拼图"],
 ["取框","合花"],
 ["取框","配对"],
 ["韵律","取框"],
 ["合花","韵律"],
 ["取框","叠花"],
 ["取框","拼图"],
 ["韵律","拼图"],
 ["叠花","配对"]]
const labels={配对:'细部配对',拼图:'拼回海边古厝',叠花:'寻一朵花',合花:'合一朵花',取框:'寻找燕尾脊',韵律:'窗格有节拍'}
const mode=id=>assignments[id>>1][id%2]
const host={cards:new Set(),sent:false}
function coverage(cards){return new Set([...cards].map(id=>Math.floor(id/2))).size}
const ready=()=>coverage(host.cards)===15&&!host.sent
function shuffle(items){
 const a=items.slice()
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function memory(ids){
 const deck=shuffle(ids.concat(ids)), fixed=new Set()
 let open=[]
 return {deck,fixed,flip(i){
  if(i<0||i>=deck.length||fixed.has(i)||open.includes(i)||open.length===2)return 'ignore'
  open.push(i)
  if(open.length===1)return 'first'
  if(deck[open[0]]!==deck[i])return 'miss'
  open.forEach(j=>fixed.add(j));open=[]
  return fixed.size===deck.length?'done':'match'
 },close(){const pair=open;open=[];return pair}}
}
if(typeof module!=='undefined')module.exports={memory,coverage,host,ready,buildings,assignments}
else start()
function start(){
 const get=id=>document.getElementById(id),app=get('app'),bag=get('bag'),home=get('home')
 let seq=0,locked=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const wait=ms=>new Promise(r=>setTimeout(r,reduced&&ms!==950?0:ms))
 let cleanup=()=>{}
 function render(html){
  cleanup();cleanup=()=>{};delete app.dataset.game
  home.textContent='‹ 返回';home.onclick=map
  get('previewMail').hidden=get('previewNight').hidden=true
  seq++;app.innerHTML=html;drawPocket(bag,host.cards.size,'C')
  home.disabled=bag.disabled=locked=false
  window.scrollTo(0,0)
  return seq
 }
 function lock(){home.disabled=bag.disabled=locked=true}
 const btn=(id,text)=>'<button class="primary" id="'+id+'">'+text+'</button>'
 function art(i,x=0,y=0,n=1){
  const [,l,t,w]=details[i],size=w/n
  return '<div class="art" style="background-size:'+153600/size+'% auto;background-position:'+100*(l+x*size)/(1536-size)+'% '+100*(t+y*size)/(1024-size)+'%"></div>'
 }
 const title=id=>details[id>>1][0]+' · '+mode(id)
 const shots=new Map()
 function postcard(id,photo){
  const b=buildings[id>>1],ids=mode(id)==='配对'?b.ids.slice(0,b.pairs):[id>>1]
  const kind=mode(id)
  const face=kind==='取框'?photo||shots.get(id)||ridgeKit.print():kind==='拼图'?houseKit.print(id>>1):kind==='配对'?pairKit.collage(ids):['合花','叠花'].includes(kind)?tileKit.print(id,kind==='合花'):kind==='韵律'?beatKit.print(id):null
  return letterArt(id,kind==='取框'?[0]:ids,face?labels[kind]:title(id),details,face)
 }
 // 示意位置只用于本地演示。宿主接入后由地图传入附近的建筑编号。
 let nearby=new Set([0]),trial=null
 const serial=i=>String(i+1).padStart(2,'0')
 const scenic=n=>'--view:url(小院图卷'+Math.floor(n/4)+'.jpg);--x:'+(n%2*100)+'%;--y:'+((n>>1)%2*100)+'%'
 function map(){
  beatDemo=false;cameraDemo=false;houseDemo=false;pairDemo=null;trial=null
  render('<section class="island painted" style="'+scenic(0)+'"><div class="paperTitle"><h1>岛屿来信</h1><span>已覆盖 '+coverage(host.cards)+' / 15 栋 · 每栋集一张即可寄送</span></div>'+
   '<div class="guideBar">模拟位置 · '+(nearby.size?'靠近 '+[...nearby].map(i=>buildings[i].name).join('、'):'附近暂无建筑')+'</div>'+
   '<div class="courts">'+buildings.map((b,i)=>{
    const count=Number(host.cards.has(2*i))+Number(host.cards.has(2*i+1))
    return '<button data-i="'+i+'" class="'+(nearby.has(i)?'nearby':'')+'"><span>'+serial(i)+'　'+(nearby.has(i)?'已激活':'未激活')+'</span><b>'+b.name+'</b><small>'+assignments[i].join(' · ')+'　'+count+'/2</small></button>'
   }).join('')+'</div>'+(ready()?btn('send','寄送侨批　→'):'')+awards()+'</section>')
  home.textContent='‹ 地图';home.onclick=returnToMap
  get('previewMail').hidden=get('previewNight').hidden=false
  app.querySelectorAll('[data-i]').forEach(el=>el.onclick=()=>openCourt(+el.dataset.i))
  bindAwards()
 }
 function openCourt(i){
  if(nearby.has(i)){trial=null;visit(i);return}
  const dialog=document.createElement('dialog')
  dialog.className='arrival'
  dialog.setAttribute('aria-labelledby','courtName')
  dialog.innerHTML='<div class="painted vignette" style="'+scenic(i+1)+'"></div><button class="cancel" aria-label="关闭">×</button><h2 id="courtName">'+buildings[i].name+'</h2><b>未激活</b><p>靠近这栋建筑后，即可开启两款游戏。</p>'+btn('guide','导航至此')+'<button id="trial">游戏试玩</button><small>试玩不计入集册进度</small>'
  app.append(dialog)
  dialog.onclose=()=>dialog.remove()
  dialog.querySelector('.cancel').onclick=()=>dialog.close()
  get('guide').onclick=()=>{dialog.close();navigation(i)}
  get('trial').onclick=()=>{dialog.close();trial=i;visit(i)}
  dialog.showModal()
 }
 function returnToMap(){
  // 主程序监听并 preventDefault() 接管跳转，独立试玩回到示意地图。
  if(window.dispatchEvent(new CustomEvent('dengdao:return-to-map',{cancelable:true})))navigation(null)
 }
 function finishMail(destination){
  if(destination==='map'){home.disabled=bag.disabled=locked=false;returnToMap()}
  else map()
 }
 function navigation(target){
  const active=target!==null
  const pos=i=>[18+(i%3)*32+Math.sin(i*3)*5,13+Math.floor(i/3)*18+Math.cos(i*2)*4]
  const origin=pos([...nearby][0]??0),dest=active?pos(target):origin
  render('<section class="tour"><h2>'+(active?'前往'+buildings[target].name:'大嶝岛 · 示意地图')+'</h2><p>模拟导航 · 非实际路线</p><div class="chart"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path fill="#e4e5be" stroke="#7e986c" d="M6 23 Q1 6 25 4 T65 6 Q99 0 96 23 L90 46 Q107 74 89 95 Q66 99 46 91 Q12 106 7 85 L10 59 Q-3 51 6 23Z"/><path fill="none" stroke="#fff6de" stroke-width="4" d="M15 15L83 10 81 31 17 31 18 49 84 47 84 65 14 70 17 84 85 85M50 9V85"/>'+
   (active?'<path d="M'+origin.join(' ')+' L'+dest.join(' ')+'" stroke="#af442b" stroke-dasharray="2 1" stroke-width="1.3"/>':'')+'</svg>'+
   buildings.map((b,i)=>'<button title="'+b.name+'" aria-label="'+b.name+'" data-stop="'+i+'" class="'+(target===i?'goal':nearby.has(i)?'here':'')+'" style="left:'+pos(i)[0]+'%;top:'+pos(i)[1]+'%">'+serial(i)+'</button>').join('')+'</div><p>当前位置 · '+buildings[[...nearby][0]].name+'</p>'+
   (active?btn('arrive','模拟到达 · '+serial(target))+'<button id="stop">取消导航</button>':'<small>选择编号查看建筑并开启模拟导航</small>')+'</section>')
  app.querySelectorAll('[data-stop]').forEach(el=>el.onclick=()=>{const i=+el.dataset.stop;nearby.has(i)?visit(i):navigation(i)})
  if(active){
   get('stop').onclick=map
   get('arrive').onclick=()=>{nearby=new Set([target]);map()}
  }
 }
 function awards(){return (host.sent?btn('day','查看成就 · 印象大嶝'):'')+(host.cards.size===30?btn('night','查看隐藏成就 · 玩转大嶝'):'')}
 function bindAwards(){
  if(get('day'))get('day').onclick=()=>award(false)
  if(get('night'))get('night').onclick=()=>award(true)
  if(get('send'))get('send').onclick=send
 }
 function visit(i){
  const b=buildings[i]
  render('<section class="courtyard painted" style="'+scenic(i+1)+'"><div class="paperTitle"><span>第 '+serial(i)+' 站　·　'+(trial===i?'游戏试玩':'已激活')+'</span><h2>'+b.name+'</h2></div><div class="choices"><div class="ribbon">'+(trial===i?'仅供试玩 · 不计入集册':'找找这里的'+details[i][0]+'，选一项挑战')+'</div><div class="missions">'+[0,1].map(k=>'<button id="g'+k+'">'+(['叠花','合花'].includes(mode(i*2+k))?'<div class="art" style="background:none">'+tileKit.design(i*2+k).full+'</div>':art(mode(i*2+k)==='取框'?0:i))+'<div><b>'+labels[mode(i*2+k)]+'</b><br>'+title(i*2+k)+'<br><small>'+(trial===i?'立即试玩':host.cards.has(i*2+k)?'已收藏 · 再玩一次':'完成获得明信片')+'</small></div><em>›</em></button>').join('')+'</div></div></section>')
  ;[2*i,2*i+1].forEach(id=>get('g'+id%2).onclick=()=>play(id))
 }
 function play(id){
  const games={配对:match,拼图:puzzle,叠花:tiles,合花:tiles,取框:frameGame,韵律:rhythm}
  games[mode(id)](id)
  app.dataset.game=mode(id)
  // 将已有标题和说明放入纸签，不改动操作区与判定
  if(app.firstElementChild?.tagName==='H2'){
   const slip=document.createElement('div')
   slip.className='captionSlip'
   slip.append(app.firstElementChild)
   while(app.firstChild&&(app.firstChild.nodeType===3||app.firstChild.nodeName==='P'))slip.append(app.firstChild)
   app.prepend(slip)
  }
  home.onclick=()=>beatDemo||pairDemo||houseDemo||cameraDemo?map():visit(id>>1)
 }
 function tiles(id){
  render('')
  cleanup=tileKit.mount(app,id,mode(id)==='合花',shuffle,()=>reward(id),reduced)
 }
 let cameraDemo=false
 function frameGame(id){
  render('')
  cleanup=ridgeKit.mount(app,id,reduced,postcard,photo=>reward(id,photo),cameraDemo)
 }
 let beatDemo=false
 function rhythm(id){
  render('')
  cleanup=beatKit.mount(app,id,reduced,postcard,()=>reward(id),beatDemo)
 }
 let pairDemo=null
 function previewPair(n,show=false){
  pairDemo=show?'show':'play'
  const id={2:0,3:3,4:17}[n]
  trial=id>>1
  play(id)
 }
 function match(id){
  const b=buildings[id>>1],ids=b.ids.slice(0,b.pairs)
  render('')
  cleanup=pairKit.mount(app,{id,name:b.name,ids,state:memory(ids),details,postcard,reduced,
   demo:pairDemo,select:previewPair,restart:()=>pairDemo?previewPair(b.pairs):play(id),
   finish:()=>reward(id)})
 }
 let houseDemo=false
 function previewHouse(id){
  houseDemo=true
  play(id)
 }
 function puzzle(id){
  render('')
  cleanup=houseKit.mount(app,id,details[id>>1][0],shuffle,reduced,postcard,()=>reward(id),houseDemo?previewHouse:null)
 }
 function reward(id,photo){
  if(beatDemo){
   render('<h2>窗格有节拍</h2>'+postcard(id)+'<p>独立试玩 · 不计入集册</p>'+btn('nextBeat','再玩一局')+btn('toMain','返回游戏首页'))
   get('nextBeat').onclick=()=>play(id)
   get('toMain').onclick=map
   return
  }
  if(cameraDemo){
   render('<h2>寻找燕尾脊</h2>'+postcard(id,photo)+'<p>独立试玩 · 不计入集册</p>'+btn('retake','重新取景')+btn('toMain','返回游戏首页'))
   get('retake').onclick=()=>play(id)
   get('toMain').onclick=map
   return
  }
  if(houseDemo){
   render('<h2>拼回海边古厝</h2>'+postcard(id)+'<p>独立试玩 · 不计入集册</p>'+btn('nextHouse','再玩一局')+btn('toMain','返回游戏首页'))
   get('nextHouse').onclick=()=>previewHouse(id)
   get('toMain').onclick=map
   return
  }
  if(pairDemo){
   render('<h2>细部配对 · 明信片</h2>'+postcard(id)+'<p>独立试玩 · 不计入集册</p>'+btn('nextPair','再玩一局')+btn('toMain','返回游戏首页'))
   get('nextPair').onclick=()=>previewPair(buildings[id>>1].pairs)
   get('toMain').onclick=map
   return
  }
  if(trial===(id>>1)){
   render('<h2>试玩完成</h2>'+postcard(id,photo)+'<p>这张明信片仅供预览，靠近建筑后挑战即可收藏。</p>'+btn('back','返回小院'))
   home.onclick=get('back').onclick=()=>visit(trial)
   return
  }
  const old=host.cards.has(id)
  render('<h2>'+(old?'已收藏这张明信片':'获得明信片')+'</h2>'+postcard(id,old?null:photo)+btn('take',old?'返回建筑':'收入集册'))
  home.onclick=()=>visit(id>>1);if(!old)bag.disabled=true
  get('take').onclick=async e=>{
   if(old)return visit(id>>1)
   lock();e.target.disabled=true
   await collectLetter(app.querySelector('.post'),bag,host.cards.size+1,reduced)
   if(photo)shots.set(id,photo)
   host.cards.add(id)
   if(host.cards.size===30)award(true);else map()
  }
 }
 function album(){
  render('<h2>花砖集册</h2>'+coverage(host.cards)+' 栋建筑 · '+host.cards.size+' 张明信片'+(ready()?btn('send','寄送侨批'):'')+awards()+'<div class="album">'+[...host.cards].map(id=>'<button data-card="'+id+'">'+postcard(id)+'</button>').join('')+'</div>')
  bindAwards()
  app.querySelectorAll('[data-card]').forEach(el=>el.onclick=()=>{render(postcard(+el.dataset.card)+btn('back','返回集册'));home.onclick=get('back').onclick=album})
 }
 function send(){
  if(!ready()||locked)return
  lock()
  host.sent=true
  playMail([...host.cards],postcard,finishMail)
 }
 function previewMail(){
  if(locked)return
  lock()
  playMail(buildings.map((_,i)=>i*2),postcard,destination=>{finishMail(destination);if(location.search)history.replaceState(null,'',location.pathname)},true)
 }
 function award(hidden,preview=false){
  const name=hidden?'玩转大嶝':'印象大嶝'
  render('<div class="award">'+(hidden?'隐藏成就 · 三十关全通':'最终成就 · 侨批已寄出')+'<h1>'+name+'</h1><a href="'+name+'.jpg" target="_blank"><img alt="'+name+'群像" src="'+name+'.jpg"></a>点图查看完整画作</div>'+(ready()?btn('send','寄送侨批'):'')+btn('back','返回地图'))
  bindAwards();get('back').onclick=returnToMap
  if(hidden){
   const panel=app.querySelector('.award')
   if(preview)panel.firstChild.textContent='演出预览 · 三十关全通'
   panel.classList.add('sunset')
   const burst=document.createElement('div')
   burst.className='burst'
   burst.innerHTML=Array.from({length:30},(_,i)=>'<i style="--angle:'+12*i+'deg;--dist:'+(110+i%5*24)+'px;--delay:'+i%4*65+'ms"></i>').join('')
   panel.append(burst)
  }
 }
 home.onclick=map;bag.onclick=album
 ;[['重置',[]],['14 栋 / 28 张',Array.from({length:28},(_,i)=>i)],['15 栋 / 15 张',buildings.map((_,i)=>2*i)],['差最后一关',Array.from({length:29},(_,i)=>i===28?29:i)]].forEach(([name,ids])=>{
  const b=document.createElement('button');b.textContent=name
  b.onclick=()=>{if(locked)return;shots.clear();host.cards=new Set(ids);nearby=new Set([ids.length===29?14:0]);host.sent=false;b.closest('details').open=false;map()}
  get('tests').append(b)
 })
 map()
 get('previewNight').onclick=()=>award(true,true)
 if(location.search==='?beat'){beatDemo=true;play(1)}
 if(location.search==='?camera'){cameraDemo=true;play(14)}
 if(location.search==='?house')previewHouse(8)
 const pairEntry=new URLSearchParams(location.search).get('pairs')
 if(pairEntry)previewPair(4,pairEntry==='show')
 const flowerEntry=new URLSearchParams(location.search).get('flower')
 if(flowerEntry){nearby=new Set([3]);play(flowerEntry==='merge'?6:7)}
 if(location.search==='?binding'){reward(6);const take=get('take');setTimeout(()=>{if(take.isConnected)take.click()},600)}
 if(location.search.includes('night'))award(true,true)
 get('previewMail').onclick=previewMail
 if(location.search.includes('preview'))previewMail()
}

