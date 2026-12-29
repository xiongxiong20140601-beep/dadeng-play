// 卡面和明信片共用小院图卷的同一取景区域。
const pairKit=(()=>{
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const back=`<svg viewBox="0 0 120 146" preserveAspectRatio="none" aria-hidden="true">
 <rect x="1" y="1" width="118" height="144" rx="7" fill="#154d4b" stroke="#e5b967" stroke-width="2"/>
 <g stroke="#ffe7ac" stroke-width=".6" opacity=".19">${repeat(17,i=>'<path d="M5 '+(6+i*8)+'l110 0"/>')}</g>
 <path d="M6 6H114V140H6Z M11 21V125H21V135H99V125H109V21H99V11H21V21Z" fill="none" stroke="#e1b875" stroke-width="1.4"/>
 <g transform="translate(60 73)">
 ${repeat(4,i=>'<g transform="scale('+(i%2?-1:1)+' '+(i<2?-1:1)+')"><path d="M4 48Q30 61 42 32Q24 31 20 47Q27 45 32 39M38 51l5-5 5 5-5 5Z" fill="#89ac86" stroke="#edcd87"/><path d="M3 55Q21 66 30 53Q14 55 3 55" fill="#efb05a"/></g>')}
 <circle r="41" fill="#27645b" stroke="#e5b970"/><circle r="37" fill="none" stroke="#ffdf98" stroke-dasharray="2 3"/>
 ${repeat(8,i=>'<g transform="rotate('+45*i+')"><path d="M0 -6Q-15 -20 0 -34Q15 -20 0 -6" fill="#f6da95"/><path d="M0 -12Q-8 -20 0 -29Q8 -20 0 -12" fill="#b95138"/><circle cy="-23" r="2.4" fill="#ffe9b7"/></g>')}
 <circle r="10" fill="#164847" stroke="#ffda91"/><circle r="6" fill="#ecab55"/></g></svg>`
 function picture(i){
  const n=i+1,x=n%2*512+5,y=(n>>1)%2*768+[18,143,100,35,67,160,107,25,28,120,10,28,80,130,20][i]
  return '<svg viewBox="'+x+' '+y+' 502 502" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="小院图卷'+(n>>2)+'.jpg" width="1024" height="1536"/></svg>'
 }
 function collage(ids){
  return '<div class="pairPrint count'+ids.length+'">'+ids.map(i=>'<div>'+picture(i)+'</div>').join('')+'</div>'
 }
 function mount(root,{id,name,ids,state,details,postcard,reduced,restart,finish,demo,select}){
  const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
  let live=true,busy=false,first=-1,ended=false
  const order=[],animations=new Set(),timers=new Map()
  const wait=ms=>new Promise(resolve=>{const token=setTimeout(()=>{timers.delete(token);resolve()},ms);timers.set(token,resolve)})
  function animate(el,frames,duration,delay=0){
   if(!live||reduced)return Promise.resolve()
   const a=el.animate(frames,{duration,delay,fill:'both',easing:'cubic-bezier(.22,.75,.3,1)'})
   animations.add(a)
   return a.finished.catch(()=>{})
  }
  function destroy(){
   live=false
   timers.forEach((resolve,t)=>{clearTimeout(t);resolve()})
   timers.clear();animations.forEach(a=>a.cancel());animations.clear()
  }
  root.innerHTML=`<section class="pairDesk n${ids.length}">
   <div class="pairTag"><small>${name}　/　${ids.length*2} 张</small><h2>细部配对</h2><div>连续翻出相同的两张，留下这处细节。</div></div>
   <div class="pairGrid">${state.deck.map((v,k)=>'<button class="pairCard" aria-label="翻开第 '+(k+1)+' 张"><span class="turn"><span class="reverse">'+back+'</span><span class="obverse">'+picture(v)+'<b>'+details[v][0]+'</b></span></span></button>').join('')}</div>
   <div class="pairFoot"><div class="pairHint" role="status"></div><button class="primary" id="again">重新洗牌</button></div>
   <div class="pairShow" hidden><h2>双影合一</h2><div class="pairRail">${ids.map(()=>'<span></span>').join('')}</div>
    <div class="pairLetter">${postcard(id)}</div>
    <button class="pairSkip">跳过演出</button></div>
  </section>`
  const desk=q('.pairDesk'),cards=all('.pairCard'),hint=q('.pairHint'),show=q('.pairShow')
  function message(s){hint.textContent=s+'　·　'+order.length+' / '+ids.length+' 对'}
  message('轻点翻牌')
  q('#again').onclick=restart
  function leave(){
   if(!live||ended||order.length!==ids.length)return
   ended=true;finish()
  }
  q('.pairSkip').onclick=leave
  // 保留每张牌在屏幕中的原位置，按找出的先后顺序双双合拢。
  async function assemble(){
   if(!live)return

   const moves=order.map(v=>cards.filter((_,k)=>state.deck[k]===v))
   q('.pairFoot').inert=true
   const bounds=moves.map(pair=>pair.map(el=>el.getBoundingClientRect()))
   show.hidden=false;desk.classList.add('assembling')
   const slots=all('.pairRail span'),paper=q('.pairLetter'),pieces=all('.pairPrint>div')
   const center=r=>[r.left+r.width/2,r.top+r.height/2]
   const papers=[]
   const travel=(r,t,angle=0,scale=1)=>{
    const [x,y]=center(r),[a,b]=center(t)
    return 'translate('+(a-x)+'px,'+(b-y)+'px) rotate('+angle+'deg) scale('+scale*t.width/r.width+','+scale*t.height/r.height+')'
   }
   for(let k=0;k<moves.length;k++){
    if(!live)return
    const target=slots[k].getBoundingClientRect()
    const pair=moves[k],source=bounds[k]
    hint.textContent='合起第 '+(k+1)+' 对'
    q('.pairShow h2').textContent='双影合一 · '+details[order[k]][0]
    // 两张相向收拢至同一锚点，右牌消隐，左牌保持可见。
    const paths=pair.map((el,j)=>{
     const r=source[j],dir=j?1:-1
     el.classList.add('moving')
     const mid={left:target.left+dir*target.width*.44,top:target.top+target.height*.64,width:target.width,height:target.height}
     return animate(el,[{transform:'none',opacity:1},{offset:.5,transform:travel(r,mid,dir*11,1.12),opacity:1},{offset:.86,transform:travel(r,target),opacity:1},{transform:travel(r,target),opacity:j?0:1}],580)
    })
    await Promise.all(paths)
    if(!live)return
    const image=slots[k]
    image.innerHTML=picture(order[k])+'<span class="pairStars" aria-hidden="true">✦</span>'
    pair.forEach(el=>el.style.visibility='hidden')
    image.classList.add('caught')
    papers.push(image)
    if(!reduced)await wait(115)
   }
   if(!live)return
   q('.pairShow h2').textContent='拼成一张岛屿来信'
   await animate(paper,[{opacity:0,transform:'translateY(24px) rotate(4deg)'},{opacity:1,transform:'none'}],420)
   if(!live)return
   const rail=q('.pairRail').getBoundingClientRect()
   const starts=papers.map(tile=>tile.getBoundingClientRect())
   const paths=papers.map((tile,k)=>{
    const dest=pieces[ids.indexOf(order[k])]
    const frame=r=>({left:r.left-rail.left+'px',top:r.top-rail.top+'px',width:r.width+'px',height:r.height+'px'})
    Object.assign(tile.style,{position:'absolute',overflow:'hidden',animation:'none'})
    const target=dest.getBoundingClientRect()
    return animate(tile,[{...frame(starts[k]),borderRadius:'0px'},{...frame(target),borderRadius:getComputedStyle(dest).borderRadius,outlineColor:'transparent',boxShadow:'none'}],560,k*190).then(()=>{
     if(!live)return
     dest.style.visibility='visible';tile.style.visibility='hidden'
    })
   })
   await Promise.all(paths)
   if(!live)return
   q('.pairShow h2').textContent='岛上拾影'
   paper.classList.add('printed')
   show.classList.add('complete')
   q('.pairSkip').textContent='获取明信片'
  }
  async function flip(k){
   if(!live||busy)return
   const result=state.flip(k)
   if(result==='ignore')return
   const card=cards[k],v=state.deck[k]
   card.classList.add('up');card.ariaLabel=details[v][0]
   if(result==='first'){first=k;message('再翻一张');return}
   busy=true
   const pair=[cards[first],card]
   await wait(reduced?0:360)
   if(!live)return
   if(result==='miss'){
    message('两处不同，记住它们的位置')
    pair.forEach(b=>b.classList.add('wrong'))
    await wait(660)
    if(!live)return
    state.close().forEach(j=>{
     cards[j].classList.remove('wrong','up');cards[j].ariaLabel='翻开第 '+(j+1)+' 张'
    })
    await wait(reduced?0:325);busy=false;if(live)message('换一张试试');return
   }
   order.push(v)
   pair.forEach(b=>{b.disabled=true;b.classList.add('found')})
   message('✓ 找到了'+details[v][0])
   if(result==='done'){
    q('#again').disabled=true;await wait(740);await assemble()
   }else busy=false
  }
  cards.forEach((el,k)=>el.onclick=()=>flip(k))
  if(demo){
   const nav=document.createElement('div');nav.className='pairModes'
   nav.innerHTML=[2,3,4].map(n=>'<button aria-pressed="'+(n===ids.length)+'">'+n*2+' 张</button>').join('')+'<button>看演出</button>'
   desk.append(nav)
   ;[...nav.children].forEach((el,k)=>el.onclick=()=>select(k===3?ids.length:k+2,k===3))
   if(demo==='show'){
    busy=true
    ids.forEach(v=>{
     const i=state.deck.indexOf(v),j=state.deck.lastIndexOf(v)
     state.flip(i);state.flip(j);order.push(v)
    })
    cards.forEach(el=>{el.disabled=true;el.classList.add('up','found')})
    message('全部配对成功')
    wait(950).then(assemble)
   }
  }
  return destroy
 }
 return {mount,collage,picture}
})()

