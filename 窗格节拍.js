const beatKit=(()=>{
 const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const colors=['#bb4e39','#397978','#b46332','#a64242','#416d82']
 function pane(k,id){
  const tint=colors[(k+[1,5,18,21,26].indexOf(id)+5)%5],n=[6,8,4,8][k]
  const lattice=[
   'M12 36L50 9L88 36L50 65Z M12 12L83 64M88 12L17 64',
   'M14 22H72V45H28V32H58M86 53H14V29M38 9V19M62 55V68',
   'M50 9L86 42L50 73L14 42Z M14 21L50 53L86 21M50 10V64',
   'M12 42Q50 -15 88 42Q50 98 12 42ZM12 15Q72 30 50 68Q28 30 88 15'
  ][k]
  return `<svg viewBox="0 0 100 184" aria-hidden="true" class="carving">
  <rect x="1" y="1" width="98" height="182" rx="4" fill="#733623" stroke="#edc582" stroke-width="2"/>
  <rect x="6" y="6" width="88" height="172" fill="#e39a52" stroke="#432920" stroke-width="2"/>
  <rect x="10" y="10" width="80" height="164" fill="var(--glass,#285557)" stroke="#94432b" stroke-width="3"/>
  ${times(2,j=>`<g transform="${j?'translate(0 184) scale(1 -1)':''}">
  <path d="${lattice}" fill="none" stroke="#663624" stroke-width="7"/>
  <path d="${lattice}" fill="none" stroke="#e9b973" stroke-width="3"/>
  <path d="M9 9H29V17H17V29H9ZM91 9H71V17H83V29H91Z" fill="#ffd797" stroke="#8f492a" stroke-width="2"/>
  <path d="M50 61Q16 56 16 34Q40 34 50 61Q60 34 84 34Q84 56 50 61" fill="#84ad8c" stroke="#f7d993" stroke-width="2"/>
  <path d="M50 19L59 31L50 43L41 31Z" fill="${tint}" stroke="#ffda91" stroke-width="2"/></g>`)}
  <g transform="translate(50 92)">
   <circle r="40" fill="#643521" stroke="#f7c67a" stroke-width="2"/>
   <circle r="35" fill="var(--center,#fff0c8)" stroke="#b56735" stroke-width="3"/>
   ${times(n,j=>`<g transform="rotate(${j*360/n})"><path d="${k===2?'M0 -4Q-23 -23 -8 -30L0 -27L8 -30Q23 -23 0 -4':'M0 -4Q-18 -17 0 -33Q18 -17 0 -4'}" fill="${tint}" stroke="#fff4cf" stroke-width="1.4"/><path d="M0 -9Q-8 -18 0 -25Q8 -18 0 -9" fill="#f3b454"/></g>`)}
   <circle r="9" fill="#1d5350" stroke="#ffdb8c" stroke-width="2"/><circle r="4" fill="#ffd976"/>
  </g></svg>`
 }
 const print=id=>'<div class="beatPrint">'+times(4,k=>pane(k,id))+'</div>'
 // 短促敲击音效。把四拍预排到音频时钟，按下时撤销尚未播放的拍点。
 function soundBank(){
  let ctx,out,custom,url,off=false
  const nodes=new Set()
  function enable(){
   if(!window.AudioContext)return false
   try{
    if(!ctx){ctx=new AudioContext({latencyHint:'interactive'});out=ctx.createGain();out.connect(ctx.destination)}
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    return true
   }catch{return false}
  }
  function pulse(type,delay=0){
   if(!ctx||off)return
   const t=ctx.currentTime+delay
   if(custom&&type<4){custom.currentTime=0;custom.play().catch(()=>{});return}
   const body=[420,420,420,740,960,155,600][type]
   const length=[.1,.1,.1,.28,.42,.13,.18][type]
   for(const [m,v] of [[1,.16],[1.66,.062],[2.47,.033]]){
    const osc=ctx.createOscillator(),g=ctx.createGain()
    osc.frequency.setValueAtTime(body*m*1.18,t)
    osc.frequency.exponentialRampToValueAtTime(body*m,t+.019)
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.003)
    g.gain.exponentialRampToValueAtTime(.0001,t+length)
    osc.connect(g).connect(out);osc.start(t);osc.stop(t+length+.01)
    nodes.add(osc);osc.onended=()=>nodes.delete(osc)
   }
  }
  function cancel(){custom?.pause();for(const node of nodes)node.stop();nodes.clear()}
  return {enable,pulse,cancel,
   schedule(ms){if(!custom)for(let i=0;i<4;i++)pulse(i,(100+ms*i)/1000)},
   tick(k){if(custom)pulse(k)},
   toggle(){off=!off;if(out)out.gain.value=off?0:1;if(off)custom?.pause();return off},
   load(file){custom?.pause();if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(file);custom=new Audio(url)},
   close(){cancel();if(url)URL.revokeObjectURL(url);ctx?.close()}
  }
 }
 function mount(root,id,reduced,postcard,finish,demo,session=null){
  const q=s=>root.querySelector(s),bank=soundBank()
  root.innerHTML=`<section class="bStudio">
   <div class="captionSlip"><h2>窗格有节拍</h2>跟着窗花数，第四拍敲一下</div>
   <div class="bStage">
    <div class="bTabs"><span>听示范</span><span>跟拍练习</span><span>正式挑战</span></div>
    <div class="bRow">${times(4,k=>'<div><div class="bWindow"><span>'+pane(k,id)+'</span><span>'+pane(k,id)+'</span><i></i></div><b>'+'一二三四'[k]+'</b></div>')}</div>
    <div class="bTrack"><i></i></div>
    <div class="bTip" role="status"></div>
   </div>
   <button id="beat" class="drum"></button>
   <div class="bTools"><button class="bMute">声音 · 开</button><button class="bRestart">重新示范</button>${demo?'<button class="bShow">看演出</button>':''}</div>
   <details class="soundOptions"><summary>自选单拍音效</summary><input type="file" accept="audio/*" aria-label="载入已授权单拍音效"></details>
   <section class="bEnd" hidden></section>
  </section>`
  const desk=q('.bStudio'),row=q('.bRow'),drum=q('.drum'),tip=q('.bTip'),end=q('.bEnd'),track=q('.bTrack i')
  let phase=0,state='idle',start,period,raf,lit=-1,alive=true
  const timers=[]
  function later(ms,fn){timers.push(setTimeout(()=>{if(alive)fn()},ms))}
  function anim(el,frames,duration,delay=0){
   if(!reduced)el.animate(frames,{duration,delay,easing:'ease-out',fill:'backwards'})
  }

  const beatMs=650,litMs=650
  const panorama='印象大嶝.jpg'
  row.style.setProperty('--panorama','url("'+panorama+'")')
  const windows=[...row.querySelectorAll('.bWindow')]
  function resetWindows(){
   for(const win of windows)win.getAnimations({subtree:true}).forEach(a=>a.cancel())
  }
  function scheduleWindows(){
   resetWindows()
   windows.forEach((win,k)=>{
    const delay=start+k*period-performance.now()
    const fade=150/litMs
    win.lastElementChild.animate([{opacity:0},{opacity:1,offset:fade},{opacity:1,offset:1-fade},{opacity:0}],{duration:litMs,delay})
    for(const leaf of win.querySelectorAll('span')){
     leaf.animate([{transform:leaf===win.firstElementChild?'rotateY(-70deg)':'rotateY(70deg)'},{transform:'rotateY(0deg)'}],
      {delay:delay+(litMs-300)/2,duration:reduced?0:300,easing:'ease-in-out',fill:'forwards'})
    }
   })
  }
  function light(k){
   lit=k
   Array.from(row.children).forEach((el,j)=>el.className=j===k?'bright':j<k?'past':'')
  }
  function rest(message){
   resetWindows();state='idle';desk.dataset.mode='idle';light(-1);track.style.width='0%'
   Array.from(q('.bTabs').children).forEach((el,j)=>el.classList.toggle('current',j===phase))
   drum.textContent=['开始示范','开始练习','开始挑战'][phase]
   tip.textContent=message
  }
  function halt(){cancelAnimationFrame(raf);bank.cancel()}
  function miss(text){
   halt();resetWindows();state='wait';desk.dataset.mode='miss';tip.textContent=text;drum.textContent='再试一次'
   bank.pulse(5)
   anim(row,[{translate:'0'},{translate:'-6px'},{translate:'5px'},{translate:'-3px'},{translate:'0'}],320)
   later(650,()=>rest(text))
  }
  function tick(){
   const t=performance.now()-start,k=Math.min(3,Math.floor(t/period))
   if(t>=0&&k!==lit){
    light(k);bank.tick(k)
    tip.textContent=k===3?(phase?'现在敲！':'第四拍 · 在这里敲'):(phase===2?'稳住节拍':'听好前三拍')
    if(k===3&&phase)drum.textContent='敲'
   }
   track.style.width=clampPercent(t/(3*period))+'%'
   if(t>=period*3+litMs){
    if(!phase){phase=1;rest('示范结束，轮到你了')}
    else miss('错过了第四拍，跟着亮窗再试')
    return
   }
   raf=requestAnimationFrame(tick)
  }
  function clampPercent(t){return Math.max(0,Math.min(100,t*100))}
  function begin(){
   halt();state='play';desk.dataset.mode='play'
   period=beatMs;start=performance.now()+100
   scheduleWindows();bank.schedule(period)
   drum.textContent=phase?'等第四拍':'示范中';tip.textContent='准备';tick()
  }
  function press(e){
   if(state==='wait'||state==='done')return
   if(!bank.enable())q('.bMute').textContent='仅画面'
   if(state==='idle'){begin();return}
   if(!phase)return
   const t=(e.timeStamp||performance.now())-start-period*3
   if(t<0||t>=litMs)return miss(t<0?'早了一点，等第四扇亮起':'晚了一点，亮起就敲')
   halt();state='wait';light(3);track.style.width='100%';desk.dataset.mode='win'
   tip.textContent=Math.abs(t-litMs/2)<=100?'正中拍点！':'合拍！';drum.textContent='✓'
   bank.pulse(4)
   anim(drum,[{scale:.88},{scale:1.12},{scale:1}],400)
   if(phase===1){phase=2;later(800,()=>rest('练习完成，保持相同节拍'))}
   else later(Math.max(580,litMs-t+30),assemble)
  }
  drum.onpointerdown=e=>{if(e.button===0&&e.isPrimary)press(e)}
  drum.onclick=e=>{if(!e.detail)press(e)}
  function assemble(){
   halt();resetWindows();state='done';desk.dataset.mode='win'
   const before=Array.from(windows,el=>el.getBoundingClientRect())
   end.innerHTML=postcard(id)+'<button class="primary">获取明信片</button>'
   desk.classList.add('assembled');end.hidden=false
   const pieces=end.querySelectorAll('.carving')
   pieces.forEach((el,k)=>{
    const a=before[k],b=el.getBoundingClientRect(),dx=a.left-b.left,dy=a.top-b.top
    anim(el,[{transform:'translate('+dx+'px,'+dy+'px) scale('+a.width/b.width+')'},
     {transform:'translate('+dx/2+'px,'+(dy/2-48)+'px) rotate('+(k-1.5)*6+'deg)',offset:.45},
     {transform:'translateY(4px)'},{transform:'none'}],660,210*k)
    if(!reduced)bank.pulse(6,.61+.21*k)
   })
   anim(q('.letter'),[{backgroundColor:'transparent',boxShadow:'none'},{backgroundColor:'#fff8e6'}],550,900)
   for(const el of [q('.beatPrint'),q('.views')])anim(el,[{backgroundColor:'transparent'},{backgroundColor:'#214f49'}],430,980)
   for(const el of [q('.number'),q('footer')])anim(el,[{opacity:0},{opacity:1}],380,1320)
   anim(q('.mark'),[{opacity:0,scale:2.4},{opacity:1,scale:.85},{scale:1}],370,1680)
   bank.pulse(4,reduced?0:1.75)
   anim(q('.bEnd button'),[{opacity:0},{opacity:1}],340,1860)
   q('.bEnd button').onclick=finish
  }
  q('.bMute').onclick=e=>{e.target.textContent=bank.toggle()?'声音 · 关':'声音 · 开'}
  q('.bRestart').onclick=()=>{if(state==='wait'||state==='done')return;halt();phase=0;rest('第四扇亮起时，跟着敲一下')}
  q('input').onchange=e=>{if(e.target.files[0])bank.load(e.target.files[0])}
  if(demo)q('.bShow').onclick=()=>{if(state==='wait'||state==='done')return;bank.enable();assemble()}
  if(session){
   if(session.muted){q('.bMute').click();q('.bMute').disabled=true}
   session.suspend=()=>{if(state==='play'){halt();rest('已暂停，重新开始这一段')}else bank.cancel()}
  }
  function hide(){if(document.hidden&&state==='play'){halt();rest('已暂停，重新开始这一段')}}
  document.addEventListener('visibilitychange',hide)
  rest('先听一遍，留意第四扇窗')
  return ()=>{alive=false;cancelAnimationFrame(raf);timers.forEach(clearTimeout);bank.close();document.removeEventListener('visibilitychange',hide)}
 }
 return {mount,print}
})()

