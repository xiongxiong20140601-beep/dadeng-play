// 共用的明信片与演出层。只读取本次寄送的卡片快照。
function letterArt(id,ids,title,details,face=null){
 const crop=i=>{
  const [,x,y,w]=details[i]
  return '<i><svg viewBox="'+[x,y,w,w].join(' ')+'" preserveAspectRatio="xMidYMid slice"><image width="1536" height="1024" href="印象大嶝.jpg"/></svg></i>'
 }
 return '<div class="post letter"><div class="face"><div class="views">'+ (face??ids.map(crop).join('')) +'</div><div class="number">Nº '+String(id+1).padStart(2,'0')+'</div><footer><div><strong>'+title+'</strong><em>DADENG　/　岛 屿 来 信</em></div><div class="mark">大<br>嶝</div></footer></div></div>'
}
// 保留首两张的起飞间隔。后续沿二次曲线压缩间距，飞行时长也逐张缩短。
function mailFlights(count){
 return Array.from({length:count},(_,i)=>{
  if(i===0)return {start:1400,duration:1310}
  const u=(i-1)/(count-2)
  return {start:2530+680*u*(1.32-.32*u),duration:310-120*u}
 })
}
if(typeof module!=='undefined')module.exports={mailFlights}
function playMail(ids,postcard,finish,preview=false){
 const root=document.createElement('div')
 root.id='cinema'
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const stamp='<svg viewBox="0 0 100 100"><path fill="#9f3424" d="M45 2Q84 0 94 30T89 80Q51 115 14 83Q-8 54 10 24T45 2"/><circle cx="50" cy="50" r="40" fill="#b9432b" stroke="#ffd598" stroke-width="2"/><rect x="23" y="23" width="54" height="54" rx="5" fill="none" stroke="#f8c484" stroke-width="2"/><text x="50" y="67" text-anchor="middle" font-size="48" font-family="SimSun" fill="#ffdfac">嶝</text></svg>'
 root.innerHTML=`<div id="film" role="dialog" aria-label="侨批，把海风寄远">
 <svg class="sky" viewBox="0 0 300 500"><circle cx="150" cy="239" r="129" fill="none" stroke="#ebcb8b" opacity=".3"/><circle cx="150" cy="239" r="134" fill="none" stroke="#ebcb8b" stroke-dasharray="1 5" opacity=".5"/>
 <g stroke="#ffdb98" stroke-width=".6" fill="none" opacity=".38">${repeat(23,i=>'<path d="M-10 '+(355+i*7)+'q55 -35 110 0t110 0t110 0"/>')}</g>
 <g fill="none" stroke="#f4dcad" stroke-width="1.4"><path d="M23 132q8 -1 12 6q3 -7 12 -8M47 118q6 -2 9 4q4 -6 10 -6M250 177q7 -2 11 4q5 -7 13 -6"/></g></svg>
 <div class="nav"><button class="pause">暂停</button><button class="skip">跳过</button></div>
 <div class="station">${ids.length} / 30</div>
 <div class="words">侨 批　 ·　 大 嶝 岛<h2>把海风寄远</h2></div>
 <div class="bundle"><div class="env"></div><div class="flap lining"></div>
 ${ids.map(id=>'<div class="air">'+postcard(id)+'</div>').join('')}
 <svg class="pouch" viewBox="0 0 400 235" preserveAspectRatio="none">
 <defs><linearGradient id="kraft" x2="0" y2="1"><stop stop-color="#ffe6b5"/><stop offset="1" stop-color="#dbac68"/></linearGradient>
 <pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse"><path d="M0 8.5 L8.5 0 17 8.5 8.5 17Z" stroke="#996129" stroke-width=".6" fill="none"/></pattern></defs>
 <path d="M0 0L200 137L400 0V235H0Z" fill="#d4a268"/><path d="M0 0L200 137L400 0V235H0Z" fill="url(#dots)" opacity=".34"/>
 <path d="M0 234L185 105Q200 94 215 105L400 234Z" fill="url(#kraft)" stroke="#be894d"/>
 <path d="M8 16V226H392V16M13 22V221H387V22" fill="none" stroke="#93532e"/>
 <g fill="#ad4d32" font-family="SimSun" font-weight="bold"><text x="24" y="204" font-size="16" letter-spacing="5">大嶝島</text><text x="328" y="204" font-size="16" letter-spacing="4">僑批</text></g>
 <path d="M128 201H272M187 197Q198 187 200 198Q202 187 213 197" fill="none" stroke="#a06035"/></svg>
 <div class="flap cover"></div><div class="ripple"></div><div class="chop">${stamp}</div>
 <svg class="mallet" viewBox="0 0 90 150"><defs><linearGradient id="wood"><stop stop-color="#512818"/><stop offset=".4" stop-color="#af5b33"/><stop offset="1" stop-color="#49251b"/></linearGradient></defs><path fill="url(#wood)" d="M19 34C-2 -8 92 -8 71 34Q42 83 84 98V134H6V98Q48 83 19 34Z"/><path stroke="#edbe73" stroke-width="6" d="M6 105H84M6 125H84M27 54H63"/><rect y="134" x="4" width="82" height="10" fill="#a13421"/></svg></div>
 <div class="status"></div>
 <div class="prize"><div class="rays"></div><div class="closing">✦　最 终 成 就　✦<h2>印象大嶝</h2></div>
 <a class="portrait" href="印象大嶝.jpg" target="_blank"><img src="印象大嶝.jpg" alt="印象大嶝建筑群像"></a>
 <div class="signature">十五处风景，寄作一封岛信。</div></div>
 ${repeat(27,i=>'<div class="speck" style="left:'+((i*37)%98)+'%;top:'+(13+(i*53)%83)+'%"></div>')}
 <div class="bright"></div><div class="ending" hidden><button>返回地图</button><button>收集更多</button></div></div>`
 drawPocket(root.querySelector('.station'),ids.length,'C')
 document.body.append(root)
 const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
 const tracks=[]
 function track(el,start,duration,frames,easing='ease-in-out'){
  const a=(typeof el==='string'?q(el):el).animate(frames,{duration,fill:'both',easing})
  a.pause();a.currentTime=0;tracks.push({a,start,duration,last:0})
 }
 const fade=(el,t,d)=>track(el,t,d,[{opacity:0},{opacity:1}])
 const out=(el,t,d)=>track(el,t,d,[{opacity:1},{opacity:0}])
 const flights=mailFlights(ids.length)
 const last=flights.at(-1).start+flights.at(-1).duration+40,hit=last+1600,show=hit+1550,end=show+2350
 track('.words',0,last+520,[
  {opacity:0},{offset:490/(last+520),opacity:1},{offset:1440/(last+520),opacity:1},
  {offset:1680/(last+520),opacity:0},{offset:(last-440)/(last+520),opacity:0},{opacity:1}
 ],'linear')
 track('.bundle',0,780,[{opacity:0,transform:'translateY(14%)'},{opacity:1,transform:'none'}])
 all('.air').forEach((el,i)=>{
  const angle=i%2?6:-6
  track(el,flights[i].start,flights[i].duration,[
   {offset:0,opacity:0,transform:'translate(49%,-105%) scale(.15) rotate(18deg)'},
   {offset:.12,opacity:1,transform:'translate(42%,-79%) scale(.32) rotate(14deg)'},
   {offset:.35,opacity:1,transform:'translate(-3%,0) scale(.98) rotate('+angle+'deg)'},
   {offset:.53,opacity:1,transform:'translate(0,8%) rotate('+angle/2+'deg)'},
   {offset:.82,opacity:1,transform:'translate(0,93%) scale(.84) rotate(0deg)'},
   {offset:.98,opacity:1,transform:'translate(0,102%) scale(.70)'},
   {offset:1,opacity:0,transform:'translate(0,102%) scale(.70)'}
  ],'linear')
 })
 out('.station',last-210,200)
 track('.lining',last,400,[{transform:'scaleY(-1)'},{transform:'scaleY(0)'}])
 track('.cover',last+399,480,[{transform:'scaleY(0)'},{transform:'scaleY(1.025)'},{transform:'scaleY(1)'}])
 track('.bundle',last,950,[{transform:'translateY(0)'},{transform:'translateY(-20%)'}])
 track('.mallet',hit-660,1160,[{opacity:0,transform:'translateY(-130%) scale(1.45)'},{offset:.3,opacity:1,transform:'translateY(-76%) scale(1.1)'},{offset:.57,opacity:1,transform:'translateY(0)'},{offset:.72,opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-90%)'}],'linear')
 track('.chop',hit,290,[{opacity:0,transform:'scale(.65)'},{opacity:1,transform:'scale(1.12) rotate(-8deg)'},{opacity:1,transform:'scale(1) rotate(-8deg)'}])
 track('.ripple',hit,750,[{opacity:0,transform:'scale(.4)'},{offset:.1,opacity:1},{opacity:0,transform:'scale(3.6)'}])
 track('.bright',show-580,1050,[{opacity:0},{opacity:.97},{opacity:0}])
 fade('.prize',show-170,260)
 track('.portrait',show,1350,[{transform:'translateY(25%) scale(.5) rotate(-6deg)',opacity:0},{transform:'none',opacity:1}])
 fade('.closing',show+530,900);fade('.signature',show+1250,800)
 all('.speck').forEach((el,i)=>track(el,show-400+i*18,2100,[{opacity:0,transform:'translateY(20cqw)'},{opacity:1},{opacity:.5,transform:'translateY(-8cqw)'}]))
 let pos=0,frame,paused=false,prev=0,closed=false
 function seek(t){
  pos=Math.min(t,end)
  for(const tr of tracks){
   const time=Math.max(0,Math.min(tr.duration,pos-tr.start))
   if(time!==tr.last){tr.a.currentTime=time;tr.last=time}
  }
  const count=flights.filter(({start,duration})=>pos>=start+duration).length
  const text=pos>=hit?'一印封缄':pos>=last?'合上信封':'装入侨批　'+count+' / '+ids.length
  if(q('.status').textContent!==text)q('.status').textContent=text
  q('.nav').hidden=pos>=end;q('.ending').hidden=pos<end
  q('.portrait').inert=pos<end; q('.prize').style.visibility=pos<show-180?'hidden':'visible'
 }
 function tick(now){
  if(paused||closed)return
  seek(pos+(prev?Math.min(now-prev,100):0));prev=now
  if(pos<end)frame=requestAnimationFrame(tick)
 }
 function pause(){
  if(pos>=end)return
  paused=!paused;q('.pause').textContent=paused?'继续':'暂停'
  cancelAnimationFrame(frame);prev=0;if(!paused)tick(0)
 }
 function hide(){if(document.hidden&&!paused)pause()}
 function close(destination){
  if(closed)return
  closed=true;cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',hide)
  tracks.forEach(tr=>tr.a.cancel());root.remove();finish(destination)
 }
 document.addEventListener('visibilitychange',hide)
 q('.pause').onclick=pause
 q('.skip').onclick=()=>{cancelAnimationFrame(frame);seek(end)}
 q('.ending button').onclick=()=>close('map')
 q('.ending button:last-child').onclick=()=>close('games')
 const still=preview&&new URLSearchParams(location.search).get('frame')
 if(still){seek(({flight:2860,card:1990,seal:hit+680,finish:end})[still]||0);pause()}
 else if(matchMedia('(prefers-reduced-motion: reduce)').matches)seek(end)
 else tick(0)
}

