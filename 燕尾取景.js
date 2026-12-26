// 统一使用原画坐标。取景器的亮框与明信片取同一个 940 × 490 窗口。
const ridgeKit=(()=>{
 const scene='<image width="1536" height="1024" href="印象大嶝.jpg"/>'
 const matrix=(x,y,z)=>'translate('+x+' '+y+') scale('+z+') translate(-722 -202)'
 const print=(x=470,y=198,z=1)=>'<svg viewBox="0 85 940 490" aria-label="燕尾脊取景"><g transform="'+matrix(x,y,z)+'">'+scene+'</g></svg>'
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 function mount(root,id,reduced,postcard,finish,demo){
  const q=s=>root.querySelector(s)
  const target=x=>`<g class="aim" transform="translate(${x} 198)"><circle r="36"/><path d="M-50 0h22M28 0h22M0 -50v22M0 28v22"/></g>`
  root.innerHTML=`<section class="ridge">
   <div class="captionSlip"><h2>寻找燕尾脊</h2>拖动画面，调节远近，让两端翘尖入圈</div>
   <div class="camera">
    <div class="camTop"><span>大 嶝　/　取 景</span><span class="camState">比对中</span></div>
    <div class="scope" tabindex="0" aria-label="拖动或按方向键移动，双指或滚轮缩放">
     <svg viewBox="0 0 940 660" aria-hidden="true">
      <g class="land">${scene}</g>
      <path fill="#102c2eb0" d="M0 0H940V85H0ZM0 575H940V660H0Z"/>
      <path stroke="#fffbe694" stroke-width="2" d="M313 85V575M627 85V575M0 248H940M0 412H940"/>
      <path stroke="#fff9d5" stroke-width="6" fill="none" d="M12 142V85H78M862 85H928V142M928 518V575H862M78 575H12V518"/>
      <g fill="none" stroke="currentColor" stroke-width="5" class="guide">
       <path stroke-dasharray="11 11" d="M168 198Q225 296 470 298Q715 296 772 198"/>
       ${target(168)}${target(772)}
      </g>
     </svg>
     <div class="exposure"></div>
    </div>
    <div class="camZoom"><button aria-label="拉远">−</button><input type="range" min="80" max="140" step="1" aria-label="取景倍率"><button aria-label="拉近">＋</button><output></output></div>
    <div class="camHelp" role="status"></div>
    <div class="camBar"><button class="camReset">复位</button><button id="snap" aria-label="按下快门"><svg viewBox="0 0 40 40"><g fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12H12L15 8H25L28 12H35V32H5Z"/><circle cx="20" cy="21" r="7"/></g></svg></button><button class="camRef" aria-pressed="false">参考图</button></div>
   </div>
   <div class="camNote">模拟取景 · 未开启相机${demo?'<button>看演出</button>':''}</div>
   <div class="camResult" hidden></div>
  </section>`
  const desk=q('.ridge'),lens=q('.scope'),land=q('.land'),slider=q('.camZoom input'),help=q('.camHelp'),ref=q('.camRef'),snap=q('#snap'),result=q('.camResult')
  const fingers=new Map(),targets=root.querySelectorAll('.aim')
  let x,y,z,base,locked=false,ready=false,preview=false,timer,warning,live=true
  function motion(el,frames,duration,delay=0){
   if(!reduced)el.animate(frames,{duration,delay,fill:'backwards',easing:'ease-out'})
  }
  function draw(){
   x=clamp(x,940-814*z,722*z);y=clamp(y,660-822*z,202*z)
   const dx=x-470,dy=y-198,dz=302*(z-1)
   const hits=[-1,1].map(sign=>Math.hypot(dx+sign*dz,dy)<=36)
   ready=hits.every(Boolean)
   targets.forEach((t,k)=>t.classList.toggle('hit',hits[k]||preview))
   land.setAttribute('transform',preview?matrix(470,198,1):matrix(x,y,z))
   slider.value=Math.round(z*100);q('output').textContent=z.toFixed(2)+'×'
   desk.classList.toggle('aligned',ready||preview)
   q('.camState').textContent=preview?'参考构图':ready?'✓ 已对准':hits.includes(true)?'已对准一端':'比对中'
   const dir=Math.abs(dx)>Math.abs(dy)?dx>0?'左':'右':dy>0?'上':'下'
   help.textContent=preview?'再点一次，回到你的构图':ready?'双尖入圈，按下快门':Math.abs(dz)>Math.max(Math.abs(dx),Math.abs(dy))?(z<1?'轻推 ＋，拉近一点':'轻推 −，拉远一点'):'向'+dir+'拖动画面'
   snap.disabled=slider.disabled=preview;minus.disabled=plus.disabled=preview
  }
  function reset(){
   const index=[14,16,19,22,24].indexOf(id)
   x=470+[97,-88,70,-125,84][index];y=[108,132,247,121,106][index];z=[.84,.88,1.25,1.16,.92][index]
   preview=false;ref.setAttribute('aria-pressed','false');ref.textContent='参考图';draw()
  }
  q('.camReset').onclick=()=>{if(!locked)reset()}
  ref.onclick=()=>{
   if(locked)return
   preview=!preview;ref.setAttribute('aria-pressed',preview);ref.textContent=preview?'回取景':'参考图';draw()
  }
  function zoom(v){
   if(locked||preview)return
   z=clamp(v,.8,1.4);draw()
  }
  slider.oninput=()=>zoom(slider.value/100)
  const [minus,plus]=root.querySelectorAll('.camZoom button')
  reset();minus.onclick=()=>zoom(z-.02);plus.onclick=()=>zoom(z+.02)
  lens.onwheel=e=>{e.preventDefault();zoom(z-Math.sign(e.deltaY)*.02)}
  lens.onkeydown=e=>{
   if(locked||preview)return
   const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
   if(v){e.preventDefault();x+=v[0]*10;y+=v[1]*10;draw()}
  }
  function pose(){
   const [a,b=a]=fingers.values(),r=lens.getBoundingClientRect(),k=940/r.width
   return {cx:((a.clientX+b.clientX)/2-r.left)*k,cy:((a.clientY+b.clientY)/2-r.top)*k,d:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)),x,y,z}
  }
  lens.onpointerdown=e=>{
   if(locked||preview||e.button!==0||fingers.size>=2)return
   lens.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);base=pose()
  }
  lens.onpointermove=e=>{
   if(!fingers.has(e.pointerId)||locked||preview)return
   fingers.set(e.pointerId,e)
   const p=pose()
   z=clamp(base.z*p.d/base.d,.8,1.4)
   x=p.cx+(base.x-base.cx)*z/base.z;y=p.cy+(base.y-base.cy)*z/base.z
   draw();base=pose()
  }
  lens.onpointerup=lens.onpointercancel=lens.onlostpointercapture=e=>{
   if(fingers.delete(e.pointerId)&&fingers.size)base=pose()
  }
  function shoot(){
   if(locked||preview)return
   clearTimeout(warning);desk.classList.remove('miss')
   if(!ready){
    draw();desk.classList.add('miss');q('.camState').textContent='未对准'
    motion(lens,[{translate:'0'},{translate:'-5px'},{translate:'4px'},{translate:'-2px'},{translate:'0'}],330)
    motion(q('.guide'),[{opacity:.3},{opacity:1},{opacity:.4},{opacity:1}],410)
    warning=setTimeout(()=>{desk.classList.remove('miss');if(!locked)draw()},750)
    return
   }
   locked=true;desk.classList.add('captured');q('.camera').inert=true
   help.textContent='已拍下 · 燕尾双翘'
   motion(q('.exposure'),[{opacity:0},{opacity:1,offset:.18},{opacity:0}],400)
   motion(q('.guide'),[{scale:'1.08'},{scale:'1'}],280)
   const photo=print(x,y,z)
   timer=setTimeout(()=>{
    if(!live)return
    const r=lens.getBoundingClientRect()
    result.innerHTML=postcard(id,photo)+'<button class="primary">获取明信片</button>'
    desk.classList.add('develop');result.hidden=false
    const view=q('.views'),t=view.getBoundingClientRect()
    motion(view,[{transform:'translate('+(r.left-t.left)+'px,'+(r.top+r.width*85/940-t.top)+'px) scale('+r.width/t.width+')',transformOrigin:'0 0',filter:'sepia(1) brightness(1.5)'},{transform:'none',transformOrigin:'0 0',filter:'none'}],950)
    motion(q('.letter'),[{backgroundColor:'transparent',boxShadow:'none'},{backgroundColor:'#fff8e6'}],560,380)
    for(const el of [q('.number'),q('footer')])motion(el,[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0'}],400,850)
    motion(q('.mark'),[{opacity:0,scale:2.3,rotate:'16deg'},{opacity:1,scale:.85},{scale:1}],380,1230)
    motion(q('.camResult button'),[{opacity:0},{opacity:1}],350,1530)
    q('.camResult button').onclick=()=>finish(photo)
   },reduced?0:520)
  }
  snap.onclick=shoot
  if(demo)q('.camNote button').onclick=()=>{
   if(locked)return
   x=470;y=198;z=1;preview=false;draw();shoot()
  }
  return ()=>{live=false;clearTimeout(timer);clearTimeout(warning);fingers.clear()}
 }
 return {mount,print}
})()

