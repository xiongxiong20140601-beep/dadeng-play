const houseKit=(()=>{
 const print=i=>'<div class="housePrint">'+[0,1,2].map(()=>'<div>'+pairKit.picture(i)+'</div>').join('')+'</div>'
 function mount(root,id,name,shuffle,reduced,postcard,finish,demo){
  const i=id>>1,n=i%2?3:2,pic=pairKit.picture(i),keys=Array.from({length:n*n},(_,k)=>k)
  const q=s=>root.querySelector(s)
  root.innerHTML=`<section class="house" style="--n:${n}">
   <div class="captionSlip"><h2>拼回海边古厝</h2><span>${name}小院 · <b>0 / ${keys.length}</b></span></div>
   <div class="hFrame"><div class="hBoard">${pic}${keys.map(k=>'<button data-slot="'+k+'" aria-label="位置 '+(k+1)+'"></button>').join('')}</div></div>
   <div class="hTools"><button class="hHint" aria-pressed="false">看原图</button><span aria-live="polite">拖动拼图，或点选后放入</span><button class="hReset">重排</button></div>
   <div class="hTray"></div>
   ${demo?'<div class="hModes"><button>四格</button><button>九格</button><button>看演出</button></div>':''}
   <div class="hEnd" hidden>${postcard(id)}<button class="primary">获取明信片</button></div>
  </section>`
  const desk=q('.house'),tray=q('.hTray'),board=q('.hBoard'),slots=[...board.querySelectorAll('button')],msg=q('.hTools span'),hint=q('.hHint')
  let selected,drag,count=0,done=false,timer
  function motion(el,frames,duration=300,delay=0){
   if(!reduced)el.animate(frames,{duration,delay,easing:'ease-out',fill:'backwards'})
  }
  function reset(){
   if(done||drag)return
   count=0;selected=null
   for(const s of slots){s.disabled=false;s.innerHTML=''}
   update();show(false)
   tray.innerHTML=shuffle(keys.slice()).map(k=>`<button data-piece="${k}" aria-label="图块 ${k+1}"><div style="left:-${k%n*100}%;top:-${Math.floor(k/n)*100}%">${pic}</div></button>`).join('')
   for(const p of tray.children){
    p.onclick=()=>{if(!p.disabled&&!done&&!drag)pick(p)}
    p.onpointerdown=e=>{
     if(drag||done||!e.isPrimary||e.button!==0)return
     pick(p);p.setPointerCapture(e.pointerId)
     drag={p,x:e.clientX,y:e.clientY,id:e.pointerId}
    }
    p.onpointermove=move
    p.onpointerup=e=>{
     if(drag?.id!==e.pointerId)return
     move(e)
     const {target,ghost}=drag,from=ghost?.getBoundingClientRect()
     clear()
     if(target)place(target,from)
     else if(from)fly(p,from)
    }
    p.onlostpointercapture=p.onpointercancel=e=>{if(drag?.id===e.pointerId)clear()}
   }
  }
  function update(){q('.captionSlip b').textContent=count+' / '+keys.length}
  function pick(p){
   selected?.classList.remove('chosen');selected=p;p.classList.add('chosen')
   msg.textContent='对照画面，找到它的位置'
  }
  function clear(){
   drag?.ghost?.remove();drag?.target?.classList.remove('over');drag?.p.classList.remove('held');drag=null
  }
  function move(e){
   if(drag?.id!==e.pointerId)return
   const x=e.clientX,y=e.clientY,r=board.getBoundingClientRect(),size=r.width/n
   if(!drag.ghost){
    if(Math.hypot(x-drag.x,y-drag.y)<5)return
    const g=drag.ghost=drag.p.cloneNode(true)
    g.className='hGhost';g.removeAttribute('data-piece');g.style.width=size+'px';g.inert=true
    desk.append(g);drag.p.classList.add('held')
   }
   const lift=e.pointerType==='touch'?Math.min(46,size*.42):0
   drag.ghost.style.transform='translate('+(x-size/2)+'px,'+(y-size/2-lift)+'px)'
   drag.target?.classList.remove('over')
   const col=Math.max(0,Math.min(n-1,Math.floor((x-r.left)/size))),row=Math.max(0,Math.min(n-1,Math.floor((y-r.top)/size)))
   drag.target=x>=r.left-10&&x<=r.right+10&&y>=r.top-10&&y<=r.bottom+10?slots[row*n+col]:null
   drag.target?.classList.add('over')
  }
  function fly(el,from){
   const r=el.getBoundingClientRect()
   motion(el,[{transform:'translate('+(from.left-r.left)+'px,'+(from.top-r.top)+'px) scale('+from.width/r.width+')',transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],210)
  }
  function place(s,from){
   if(done||drag)return
   if(!selected){msg.textContent='先选下方的图块';return}
   if(s.dataset.slot!==selected.dataset.piece){
    msg.textContent='再对一对边缘的线条'
    motion(s,[{boxShadow:'inset 0 0 0 5px #b3452e',translate:'-4px'},{translate:'4px'},{translate:'0px',boxShadow:'none'}])
    if(from)fly(selected,from)
    return
   }
   const start=from||selected.getBoundingClientRect()
   s.innerHTML=selected.innerHTML;s.disabled=true
   selected.disabled=true;selected=null
   fly(s,start);motion(s,[{filter:'brightness(1.5)'},{filter:'none'}],360,190)
   msg.textContent='严丝合缝';count++;update()
   if(count===keys.length){
    done=true;show(false);msg.textContent='古厝重现'
    timer=setTimeout(reveal,reduced?0:620)
   }
  }
  function reveal(){
   const end=q('.hEnd'),from=board.getBoundingClientRect()
   desk.classList.add('finished');end.hidden=false
   const center=q('.housePrint div:nth-child(2)')
   flyCenter(center,from)
   motion(q('.letter'),[{backgroundColor:'transparent',boxShadow:'none'},{backgroundColor:'#fff8e6'}],450,500)
   for(const el of [q('.number'),q('footer'),q('.hEnd button')])motion(el,[{opacity:0},{opacity:1}],380,1120)
   motion(q('.mark'),[{transform:'scale(2) rotate(-15deg)',opacity:0},{transform:'scale(.9)'},{transform:'none',opacity:1}],360,1420)
   q('.hEnd button').onclick=finish
  }
  function flyCenter(center,from){
   const r=center.getBoundingClientRect()
   motion(center,[{transform:'translate('+(from.left-r.left)+'px,'+(from.top-r.top)+'px) scale('+from.width/r.width+')',transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],620)
   for(const el of [center.previousElementSibling,center.nextElementSibling]){
    motion(el,[{clipPath:el===center.previousElementSibling?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],520,600)
   }
  }
  function show(on){
   board.classList.toggle('hint',on);hint.textContent=on?'收原图':'看原图';hint.setAttribute('aria-pressed',on)
   msg.textContent=on?'对照原图也能继续拼':'拖动拼图，或点选后放入'
  }
  hint.onclick=()=>{if(!done)show(!board.classList.contains('hint'))}
  q('.hReset').onclick=reset
  slots.forEach(s=>s.onclick=()=>place(s))
  reset()
  if(demo){
   const [a,b,c]=q('.hModes').children
   a.onclick=()=>demo(8);b.onclick=()=>demo(10)
   c.onclick=()=>{
    if(drag||done)return
    for(const p of tray.children)if(!p.disabled){pick(p);place(slots[p.dataset.piece])}
   }
  }
  return ()=>{clearTimeout(timer);clear()}
 }
 return {mount,print}
})()

