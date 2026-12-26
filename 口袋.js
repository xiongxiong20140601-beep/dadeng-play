const pocketStyles={
 A:'<path fill="#793c2b" d="M4 19h56v34H4z"/><g transform="rotate(-11 30 25)"><rect x="9" y="7" width="43" height="33" rx="2" fill="#fff0cd" stroke="#cd9253" stroke-width="2"/><path fill="#76a5a1" d="M13 11h35v20H13z"/><circle cx="39" cy="17" r="4" fill="#ffdb94"/><path d="M13 29l12-12 8 8 5-3 10 8" fill="#345b53"/></g><path d="M4 20q28 12 56 0v27q0 12-28 15Q4 59 4 47Z" fill="#af5039" stroke="#ffcf88" stroke-width="2"/><path d="M9 28q23 9 46 0v18q0 7-23 11Q9 53 9 46Z" stroke="#ffd291" stroke-dasharray="3 3" stroke-width="2" fill="none"/><circle cx="32" cy="36" r="5" fill="#ffda8b"/>',
 B:'<path d="M3 23L29 5Q32 3 35 5L61 23V56H3Z" fill="#b77940" stroke="#ffe0a2" stroke-width="2"/><path d="M11 14H53V43H11Z" fill="#fff6d9"/><path d="M16 20h21M16 25h15" stroke="#609085" stroke-width="2"/><path d="M41 17h8v9h-8z" fill="#b84930"/><path d="M3 23L32 42 61 23V56H3Z" fill="#e8b575" stroke="#9c6334" stroke-width="1.5"/><path d="M3 56L32 35 61 56Z" fill="#ffdf9d" stroke="#b2763f"/><circle cx="32" cy="38" r="10" fill="#a53e2c" stroke="#ffe6b2" stroke-width="2"/><path d="M32 31l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#ffe4a4"/>',
 C:'<rect x="9" y="4" width="46" height="55" rx="6" fill="#ebbc75" stroke="#825532"/><path d="M14 9H51V56H14Z" fill="#fff1c9"/><rect x="7" y="12" width="45" height="49" rx="5" fill="#245950" stroke="#f1c17b" stroke-width="2"/><path d="M15 13V60M5 23h9M5 35h9M5 47h9" stroke="#e6b66e" stroke-width="3"/><path d="M39 12V27l5-4 5 4V12" fill="#d46b4a"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+45*i+' 33 39)" d="M33 36Q26 30 33 25Q40 30 33 36" fill="#ffdb96"/>').join('')+'<circle cx="33" cy="39" r="4" fill="#dc714c"/>'
}
function drawPocket(el,n,style){
 if(!Object.hasOwn(pocketStyles,style)){el.textContent='口袋 '+n+'/30';return}
 el.classList.add('pocket')
 el.setAttribute('aria-label','花砖集册，已收藏 '+n+' 张，共 30 张')
 el.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true">'+pocketStyles[style]+'</svg><span>'+n+'<small>/30</small></span>'
}
async function collectLetter(card,bag,count,reduced){
 if(reduced)return
 const r=card.getBoundingClientRect(),t=bag.querySelector('svg').getBoundingClientRect()
 const w=Math.min(innerWidth*.415,innerHeight*.36,193)
 const x=innerWidth/2+w*.5,y=innerHeight*.47
 const icon='translate('+(t.x+t.width/2-x)+'px,'+(t.y+t.height/2-y)+'px) scale('+(36/w)+')'
 const overlay=document.createElement('div')
 overlay.className='binding'
 overlay.setAttribute('aria-hidden','true')
 overlay.innerHTML=`<div class="shade"></div><div class="folio">
 <div class="paperPage"><span>大 嶝 岛</span><b>✦　${String(count).padStart(2,'0')}　✦</b></div>
 <div class="bookCover"><div class="outer"><svg viewBox="0 0 64 64">${pocketStyles.C}</svg></div>
 <div class="inside"><svg viewBox="0 0 64 64">${pocketStyles.C.slice(pocketStyles.C.indexOf('<path transform='))}</svg><strong>花砖集册</strong><small>岛 屿 来 信</small></div></div>
 </div>`
 const book=overlay.querySelector('.folio'),cover=overlay.querySelector('.bookCover')
 Object.assign(book.style,{width:w+'px',height:w*1.18+'px',top:y-w*.59+'px',left:x-w/2+'px'})
 const copy=card.cloneNode(true)
 Object.assign(copy.style,{position:'absolute',width:r.width+'px',maxWidth:'none',margin:'0',left:r.left+'px',top:r.top+'px',zIndex:2})
 overlay.append(copy)
 document.body.append(overlay)
 card.style.visibility='hidden'
 const animate=(el,frames,duration)=>el.animate(frames,{duration,easing:'ease-in-out',fill:'forwards'}).finished
 const lift='translate('+(innerWidth/2-r.left-r.width/2)+'px,'+(y+w*.78-r.top-r.height/2)+'px) scale('+(w*1.24/r.width)+') rotate(-7deg)'
 const inset='translate('+(x-r.left-r.width/2)+'px,'+(y-r.top-r.height/2)+'px) scale('+(w*.81/r.width)+')'
 try{
  await Promise.all([
   animate(overlay.firstChild,[{opacity:0},{opacity:1}],310),
   animate(book,[{transform:icon},{transform:'none'}],430),
   animate(copy,[{transform:'none'},{transform:lift}],490)
  ])
  await animate(cover,[{transform:'rotateY(0)'},{transform:'rotateY(-176deg)'}],420)
  book.style.zIndex=1
  await animate(copy,[{transform:lift},{transform:inset+' rotate(4deg)',offset:.74},{transform:inset}],540)
  await animate(copy,[{boxShadow:'0 0 22px #ffbf51'},{boxShadow:'0 2px 5px #65331955'}],320)
  // 卡片在封面下方，与整本集册一起缩回
  copy.remove()
  const tucked=card.cloneNode(true)
  Object.assign(tucked.style,{visibility:'visible',width:'81%',position:'absolute',left:'9.5%',top:'50%',transform:'translateY(-50%)',margin:'0',boxShadow:'0 2px 5px #65331955'})
  book.insertBefore(tucked,cover)
  await animate(cover,[{transform:'rotateY(-176deg)'},{transform:'rotateY(0)'}],430)
  await Promise.all([animate(book,[{transform:'none'},{transform:icon}],430),animate(overlay.firstChild,[{opacity:1},{opacity:0}],430)])
 }finally{overlay.remove();card.style.visibility=''}
}

