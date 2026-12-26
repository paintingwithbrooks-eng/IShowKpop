(() => {
'use strict'
const $ = (s,el=document)=>el.querySelector(s), $$ = (s,el=document)=>Array.from(el.querySelectorAll(s))
const esc = s=>String(s||'').replace(/[<>&"']/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]))
const glyphs={
 search:'M16.5 16.5l5 5 M18.5 10.5a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 heart:'M12 21S2 15 2 8.5C2 3 9 1 12 6.5 15 1 22 3 22 8.5 22 15 12 21 12 21Z',
 menu:'M3 5h18M3 12h18M3 19h18',play:'M6 4q0-2 2-1l13 8q1.6 1 0 2L8 21q-2 1-2-1Z',
 cards:'M8 6h10q2 0 2 2v12q0 2-2 2H9q-2 0-2-2V8q0-2 1-2ZM4 17 2 5q0-1 1-1l10-2q2-.2 2 1M13.5 10l1 2.8 2.7 1.1-2.7 1.2-1 2.9-1.2-2.9L10 14l2.3-1.2Z',
 faders:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 close:'M5 5l14 14M19 5 5 19',photo:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM4 18l5-6 3 3 3-4 6 6M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 video:'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM16 10l6-4v12l-6-4Z',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',download:'M12 2v14m-5-5 5 5 5-5M3 16v5h18v-5', flip:'M4 9a8.5 8.5 0 0 1 16 0M20 3v6h-6M20 15a8.5 8.5 0 0 1-16 0M4 21v-6h6',link:'M10 14a5 5 0 0 0 7 0l3.5-3.5a5 5 0 0 0-7-7L11 6M14 10a5 5 0 0 0-7 0l-3.5 3.5a5 5 0 0 0 7 7L13 18',spark:'M10 4C10 10 8 13 2 13c6 0 8 3 8 9 0-6 2-9 8-9-6 0-8-3-8-9ZM19 2v6m-3-3h6'
}
function icon(n,filled=false){return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${filled||n==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[n]}"/></svg>`}
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const byId = new Map(MOMENTS.map(m=>[m.id,m])), categories=[...new Set(MOMENTS.map(m=>m.category))].sort(), groups=Object.keys(GROUPS), members=Object.values(GROUPS).flat()
const groupOf = a=>groups.find(g=>GROUPS[g].includes(a))
const aliases={'Minnie':'민니 Nicha','i-dle':'아이들 (G)I-DLE GIDLE','Hearts2Hearts':'하츠투하츠 H2H Carmen Stella','KISS OF LIFE':'KIOF KIOFL 키스오브라이프','MEOVV':'미야오 MEOW','LNGSHOT':'Longshot','Jay Park':'박재범','Lee Young Ji':'이영지 Youngji','BTS':'방탄소년단 Bangtan','Jimin':'지민 Park Jimin','IShowSpeed':'Darren Watkins','KiiiKiii':'키키','Jackson Wang':'왕잭슨','Giselle':'지젤 에스파'}
const fold = x=>String(x).normalize('NFKC').toLowerCase().replace(/[^a-z0-9\u3131-\u318e\uac00-\ud7af]/g,'')
const date=m=>new Date(m.date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',year:'numeric',day:'numeric',timeZone:'UTC'})
function featured(m,a){
 if(!a||a==='IShowSpeed')return true
 if(a==='Solo artists')return GROUPS[a].some(t=>m.tags.includes(t))
 if(m.tags.includes(a)||m.artist===a)return true
 if(!members.includes(a))return false
 return m.tags.includes(groupOf(a)) && (['V','RM','Jin'].includes(a)?(m.title+' '+m.caption).split(/[^a-zA-Z]+/).includes(a):fold(m.title+' '+m.caption).includes(fold(a)))
}
function matches(m,a){
 if(featured(m,a))return true
 const g=groupOf(a)
 if(!g||g==='Solo artists'||!m.tags.includes(g))return false
 if(g==='BTS')return /^(bts|b-meet|concert[034]|b-black|b-dance|b-chat|jm[156]|jm12|wc0|history21|history-2-1)$/.test(m.id)
 return m.artist===g || m.artist.includes(g)
}
const catalog=MOMENTS.map(m=>{
 const body=[m.title,m.caption,m.postCaption,m.handle,m.category,m.type,m.artist,m.place,m.date,date(m),m.credit,...m.tags,...m.tags.map(t=>aliases[t]),'IShowSpeed K-pop'].join(' ')
 const people=members.filter(a=>matches(m,a))
 return {m,body:fold(body),names:fold(people.join(' ')),people}
})
let saved=new Set(),persistent=true
try{saved=new Set(JSON.parse(localStorage.getItem('ishowkpop:saved')||'[]').filter(id=>byId.has(id)))}catch{persistent=false}
const viewer=$('#viewer'), sheet=$('#sheet'), grid=$('#grid'), q=$('#q'), search=$('#search'), heading=$('#heading'),toast=$('#toast')
let page='home',type='',artist='',category='',sort='',limit=16,items=[],deck=[],current=null,asCard=false,side='front',timer,observer,flipToken=0
function note(msg){
 clearTimeout(timer)
 ;(viewer.open?viewer:document.body).append(toast)
 toast.textContent=msg;toast.classList.add('active')
 timer=setTimeout(()=>toast.classList.remove('active'),2300)
}
function syncSaves(){
 $('#savedNum').hidden=!saved.size;$('#savedNum').textContent=saved.size
 $$('[data-save]').forEach(b=>{
 const m=byId.get(b.dataset.save),on=saved.has(m.id)
 b.classList.toggle('checked',on);b.setAttribute('aria-pressed',String(on))
 b.setAttribute('aria-label',(on?'Unsave ':'Save ')+m.title)
 b.innerHTML=icon('heart',on)+(b.classList.contains('save')?'':on?'Saved':'Save')
 })
}
function toggleSave(b){
 const id=b.dataset.save,adding=!saved.has(id)
 if(adding)saved.add(id);else saved.delete(id)
 try{localStorage.setItem('ishowkpop:saved',JSON.stringify([...saved]))}catch{persistent=false}
 if(adding&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const r=b.getBoundingClientRect()
 for(let j=-1;j<2;j++){
 const e=document.createElement('span');e.className='scatter';e.textContent=j?'✦':'♥';e.setAttribute('aria-hidden','true')
 e.style.cssText=`top:${r.top+5}px;left:${r.left+r.width/2-5}px;--offset:${j*25}px`
 ;(viewer.open?viewer:document.body).append(e);setTimeout(()=>e.remove(),750)
 }}
 syncSaves()
 if(page==='saved'||type==='mine')render(false)
 note((adding?'Saved to your binder':'Removed from your binder')+(persistent?'':' · This session only'))
}
function thumb(m,alt='',lazy=true){
 const image=new Image();image.alt=alt;image.decoding='async';if(lazy)image.loading='lazy';image.src=m.thumb
 return image
}
$$('.snap').forEach(b=>$('.print',b).append(thumb(byId.get(b.dataset.open),'',false)))
function directory(){
 grid.innerHTML='<div class="artistList"></div>'
 for(const g of groups){
 const entries=MOMENTS.filter(m=>featured(m,g)),first=entries.find(m=>m.type==='photo')||entries[0]
 if(!first)continue
 const block=document.createElement('article');block.className='artistBlock';block.style.setProperty('--tint',first.theme+'65')
 block.innerHTML=`<button class="lead" data-artist="${esc(g)}"><span>${esc(g)}<small>${entries.length} moments</small></span></button><div class="filters">${GROUPS[g].map(t=>`<button class="chipsBtn" data-artist="${esc(t)}">${esc(t)}</button>`).join('')}</div>`
 $('.lead',block).prepend(thumb(first));$('.artistList').append(block)
 }
}
function displayTime(n){const mm=Math.floor(n/60),ss=String(Math.floor(n%60)).padStart(2,'0');return (mm>=60?Math.floor(mm/60)+':'+String(mm%60).padStart(2,'0'):mm)+':'+ss}
// One preview at a time. Keep the original poster in place during load or failure.
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)')
const previewsEnabled=()=>!lessMotion.matches&&!navigator.connection?.saveData
let activePeek=null,playerScript=null
function endPeek(){
 const p=activePeek
 if(!p)return
 activePeek=null
 for(const t of p.timers)clearTimeout(t)
 if(p.layer)p.layer.remove()
 p.tile.classList.remove('previewing')
 p.control?.setAttribute('aria-pressed','false')
 p.adapter?.destroy()
 if(p.movie){
  p.movie.pause()
  p.movie.removeAttribute('src')
  p.movie.load()
 }
}
function hlsLibrary(){
 if(window.Hls)return Promise.resolve(window.Hls)
 if(playerScript)return playerScript
 playerScript=new Promise((resolve,reject)=>{
  const lib=document.createElement('script')
  lib.src='preview/hls.light.min.js'
  lib.async=true
  lib.onload=()=>window.Hls?resolve(window.Hls):reject(Error('Player unavailable'))
  lib.onerror=()=>reject(Error('Player unavailable'))
  document.head.append(lib)
 }).catch(e=>{playerScript=null;throw e})
 return playerScript
}
function armPeek(el,m,explicit=false){
 if(activePeek?.el===el){if(explicit)endPeek();return}
 endPeek()
 if(document.hidden||viewer.open||sheet.open)return
 const tile=$('.tile',el),control=$('.previewToggle',el)
 const p=activePeek={el,tile,control,timers:[]}
 const alive=()=>activePeek===p&&el.isConnected
 const wait=(fn,ms)=>{const id=setTimeout(()=>{if(alive())fn()},ms);p.timers.push(id);return id}
 const begin=()=>{
  const box=tile.getBoundingClientRect()
  if(box.bottom<=0||box.top>=innerHeight)return endPeek()
  const layer=p.layer=document.createElement('span')
  layer.className='peek'
  layer.setAttribute('aria-hidden','true')
  const src=m.handle||m.credit||platform(m)
  layer.innerHTML=`<span class="peekShade"></span><span class="peekType"></span><span class="peekText"><span class="peekBy">${esc(src)}</span><span class="peekCaption">${esc(m.postCaption||m.caption||m.title)}</span></span><span class="peekMeter"></span>`
  tile.append(layer);tile.classList.add('previewing')
  control?.setAttribute('aria-pressed','true')
  const badge=$('.peekType',layer)
  badge.textContent=m.type==='photo'?'Photo':platform(m)
  let showing=false
  const deadline=wait(endPeek,5400)
  function ready(media,label,duration){
   if(!alive()||showing)return
   showing=true;clearTimeout(deadline)
   const w=media.videoWidth||media.width,h=media.videoHeight||media.height
   if(w/h<.68&&box.width>=245)layer.classList.add('portrait')
   layer.prepend(media)
   layer.style.setProperty('--time',duration+'ms')
   layer.classList.add('running')
   badge.textContent=label
   wait(endPeek,duration)
  }
  // Public, source-specific storyboard stills. Never substitute an unrelated photo.
  function strip(){
   const [cols,start,count,w,h]=m.strip
   const image=new Image()
   image.onload=()=>{
    if(!alive()||image.naturalWidth<cols*w||image.naturalHeight<Math.ceil((start+count)/cols)*h)return
    const c=document.createElement('canvas')
    c.className='peekMedia'
    c.width=w;c.height=h
    const ctx=c.getContext('2d')
    if(!ctx)return
    const draw=n=>ctx.drawImage(image,((start+n)%cols)*w,Math.floor((start+n)/cols)*h,w,h,0,0,w,h)
    draw(0)
    ready(c,'Video stills',count*560)
    for(let n=1;n<count;n++)wait(()=>draw(n),560*n)
   }
   image.src='preview/'+encodeURIComponent(m.id)+'.jpg'
  }
  // Only the stand-alone AVC visual rendition. Never load a master or audio playlist.
  async function silentClip(){
   const stream=new URL(m.silentStream)
   if(stream.origin!=='https://video.twimg.com'||!stream.pathname.includes('/pl/avc1/'))return
   const video=p.movie=document.createElement('video')
   video.className='peekMedia'
   video.muted=true;video.defaultMuted=true;video.playsInline=true
   video.setAttribute('playsinline','')
   video.setAttribute('muted','')
   video.disablePictureInPicture=true
   video.preload='none'
   video.onplaying=()=>ready(video,'Muted preview',3200)
   video.onended=()=>{if(alive())endPeek()}
   const failure=()=>{
    if(!alive())return
    if(showing)return endPeek()
    p.adapter?.destroy();p.adapter=null
    video.onplaying=video.onerror=video.onended=null
    video.pause();video.removeAttribute('src');video.load()
   }
   video.onerror=failure
   const play=()=>{if(alive())video.play().catch(failure)}
   // Desktop Chrome may advertise native HLS but fail to demux a video-only playlist.
   const H=window.MediaSource?await hlsLibrary().catch(()=>null):null
   if(!alive())return
   if(H?.isSupported()){
    const h=p.adapter=new H({enableWorker:false,enableSoftwareAES:false,lowLatencyMode:false,
     maxBufferLength:3,maxMaxBufferLength:4,backBufferLength:0,startPosition:0,
     maxBufferSize:2000000,capLevelToPlayerSize:true,
     xhrSetup(xhr,url){
      const resource=new URL(url)
      if(resource.origin!==stream.origin||!/^\/.+\/(?:pl|vid)\/avc1\//.test(resource.pathname))throw Error('Unsupported preview resource')
      xhr.withCredentials=false
     }})
    h.on(H.Events.ERROR,(_,data)=>{if(data.fatal)failure()})
    h.on(H.Events.MANIFEST_PARSED,play)
    h.on(H.Events.MEDIA_ATTACHED,()=>{if(alive()&&!h.url)h.loadSource(stream.href)})
    h.attachMedia(video)
   }else if(video.canPlayType('application/vnd.apple.mpegurl')){
    video.src=stream.href;play()
   }
  }
  if(!previewsEnabled())return
  if(m.strip)strip()
  else if(m.silentStream)silentClip().catch(()=>{})
 }
 wait(begin,explicit?0:370)
}
function wirePreview(el,m){
 const button=$('.open',el)
 if(m.type==='video'&&(m.strip||m.silentStream)&&!navigator.connection?.saveData){
  const ctl=document.createElement('button')
  ctl.type='button';ctl.className='previewToggle';ctl.setAttribute('aria-label','Preview '+m.title)
  ctl.setAttribute('aria-pressed','false');ctl.innerHTML=icon('play')+'<span>Preview</span>'
  ctl.onclick=e=>{e.stopPropagation();armPeek(el,m,true)}
  el.append(ctl)
 }
 button.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&matchMedia('(any-hover:hover)').matches)armPeek(el,m)
 })
 button.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&activePeek?.el===el)endPeek()})
 button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))armPeek(el,m)})
 button.addEventListener('blur',()=>{if(activePeek?.el===el)endPeek()})
}
document.addEventListener('visibilitychange',endPeek)
document.addEventListener('keydown',e=>{if(e.key==='Escape')endPeek()})
window.addEventListener('blur',endPeek)
window.addEventListener('pagehide',endPeek)
window.addEventListener('scroll',endPeek,{passive:true})
document.addEventListener('pointerdown',e=>{if(activePeek&&!activePeek.el.contains(e.target))endPeek()},{passive:true})

function tile(m,card){
 const el=document.createElement('article');el.className='moment';el.style.setProperty('--tint',m.theme)
 const badge=card?'':m.type==='video'?`<span class="vid">${icon('play')} ${m.duration?displayTime(m.duration):'Video'}</span>`:`<span class="phototype">${icon('photo')} Photo</span>`
 el.innerHTML=`<button class="open" data-open="${esc(m.id)}"><span class="tile">${badge}</span><span class="name">${esc(m.title)}</span><span class="smallline"><b>${esc(m.artist)}</b><span class="dot">·</span>${esc(m.category)}</span></button><button class="save" data-save="${esc(m.id)}"></button>`
 const box=$('.tile',el)
 if(card){
 const canvas=document.createElement('canvas');canvas.dataset.id=m.id;box.prepend(canvas)
 if(observer)observer.observe(canvas);else paint(canvas)
 }else{
 const photo=thumb(m)
 if(m.width<m.height)photo.style.objectPosition='50% 33%'
 box.prepend(photo);wirePreview(el,m)
 }
 grid.append(el)
}
function paint(c){
 const m=byId.get(c.dataset.id)
 Binder.render(c,m).catch(()=>{if(c.isConnected)c.replaceWith(thumb(m,m.title))})
}
if('IntersectionObserver' in window)observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){observer.unobserve(e.target);paint(e.target)}}),{rootMargin:'300px'})

function render(reset=true){
 endPeek()
 if(reset)limit=page==='cards'?15:16
 const cards=page==='cards',mine=type==='mine'||page==='saved',directoryPage=page==='idols'
 heading.textContent=({home:'The gallery',gallery:'Gallery',cards:'Photocards',saved:'Saved',idols:'Idols'})[page]
 $('.hero').hidden=page!=='home'
 $$('nav a,#drawer a').forEach(a=>{
 const active=a.hash==='#'+page;a.classList.toggle('selected',active)
 if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 })
 $('.controls').hidden=directoryPage
 const modes=cards?[['','All cards',''],['mine','My binder','heart']]:[['','All',''],['photo','Photos','photo'],['video','Videos','video']]
 $('.tabs').innerHTML=modes.map(([key,t,i])=>`<button type="button" data-type="${key}" class="${type===key?'on':''}" aria-pressed="${type===key}">${i?icon(i):''}${t}</button>`).join('')
 const filtered=!!(artist||category||sort)
 $('#filter').classList.toggle('on',filtered)
 $('#chips').innerHTML=Object.entries({artist,category,sort}).filter(([,v])=>v).map(([k,v])=>`<button data-remove="${k}">${esc(v)} ${icon('close')}</button>`).join('')
 $('#bottom').innerHTML='';$('#result').textContent='';$('#under').innerHTML='';grid.replaceChildren();observer?.disconnect();grid.classList.toggle('binder',cards)
 if(directoryPage){
 $('#under').innerHTML='<p class="info">Choose a group or a member to see their moments, including group appearances.</p>'
 directory();syncSaves();return
 }
 const query=q.value.trim().toLowerCase(),words=query.split(/\s+/).map(fold).filter(Boolean)
 const exact=members.find(a=>fold(a)===fold(query))
 const filteredItems=catalog.filter(({m,body,names,people})=>{
 if(cards&&!mine&&!m.card||mine&&!saved.has(m.id)||!cards&&type&&m.type!==type||category&&m.category!==category||!matches(m,artist))return false
 if(exact)return people.includes(exact)
 return words.every(word=>word==='v'?people.includes('V'):body.includes(word)||names.includes(word))
 })
 const focus=artist||exact
 items=filteredItems.map(e=>e.m)
 if(sort)items.sort((a,b)=>(sort==='Newest first'?-1:1)*a.date.localeCompare(b.date))
 else if(focus)items.sort((a,b)=>Number(featured(b,focus))-Number(featured(a,focus)))
 else if(mine)items=[...saved].reverse().map(id=>byId.get(id)).filter(m=>items.includes(m))
 if(cards||page==='saved'){
 const intro=page==='saved'?'Your favorite moments, saved on this device.':mine?'Flip a card, save either side as a PNG or print a sheet of up to nine.':'Heart a moment to collect its card. Tap any card to flip it or download a copy.'
 const cta=page==='saved'?'':items.length?`<button class="btn glass" id="random">${icon('spark')}Random pull</button>`:''
 const extra=page==='saved'?`<a class="btn dark" href="#binder">${icon('cards')}My binder</a>`:mine&&items.length?`<button class="btn dark" id="print">Print ${items.length>9?'first 9':'sheet'}</button>`:''
 $('#under').innerHTML=`<div class="board"><p>${intro}</p><div class="actions">${cta}${extra}</div></div>`
 }
 if(filtered||query||type||page!=='home'){
 const groupNote=members.includes(focus)&&items.some(m=>!featured(m,focus))?' · Includes group appearances':''
 $('#result').textContent=items.length+' '+(cards?'card':type||'moment')+(items.length===1?'':'s')+groupNote
 }
 if(!items.length){
 const empty=mine&&!saved.size
 grid.innerHTML=`<div class="empty"><img alt="" src="heart.svg"><h2>${empty?'Your collection starts here':'No matches yet'}</h2><p>${empty?'Tap a heart on a moment or card to keep it here.':'Try a different artist, caption or media type.'}</p>${empty?'<a class="btn dark" style="width:max-content" href="#gallery">Explore gallery</a>':'<button class="btn dark" id="reset">Clear filters</button>'}</div>`
 }else more(0)
 syncSaves()
}
function more(from){
 items.slice(from,limit).forEach(m=>tile(m,page==='cards'))
 $('#bottom').innerHTML=limit<items.length?`<button class="pill" id="loadMore">Show more ${icon('down')}</button><span class="meta">${limit} of ${items.length}</span>`:''
}
function closeMenu(){$('#drawer').hidden=true;$('#menu').setAttribute('aria-expanded','false')}
function clear(){q.value='';search.hidden=true;artist=category=type=sort=''}
function route(){
 const [hash,id]=location.hash.slice(1).split('/')
 if(hash==='collection'){$('#collection').scrollIntoView();return}
 closeMenu();clear()
 if(viewer.open)viewer.close()
 if(sheet.open)sheet.close()
 page=['gallery','saved','cards','idols'].includes(hash)?hash:hash==='binder'?'cards':'home'
 if(hash==='binder')type='mine'
 if(hash==='artist'){page='gallery';try{artist=decodeURIComponent(id)}catch{}if(![...groups,...members].includes(artist))artist=''}
 if(hash==='moment'||hash==='card')page=hash==='card'?'cards':'gallery'
 render();window.scrollTo(0,0)
 if((hash==='moment'||hash==='card')&&byId.has(id))openMoment(byId.get(id),page==='cards',MOMENTS)
}
function showSheet(title,contents){
 endPeek()
 sheet.innerHTML=`<div class="topline"><h2 id="sheetLabel">${title}</h2><button aria-label="Close" class="iconBtn" data-close>${icon('close')}</button></div>${contents}`
 sheet.showModal();sheet.scrollTop=0
}
function options(values,selected){return values.map(v=>`<option ${selected===v?'selected':''}>${esc(v)}</option>`).join('')}
function filters(){
 const all=groups.map(g=>`<optgroup label="${esc(g)}">${options([g,...GROUPS[g]],artist)}</optgroup>`).join('')
 showSheet('Filters',`<form id="choices"><h3><label for="choose">Group or idol</label></h3><select id="choose"><option value="">All artists</option>${all}</select>
 <h3>Moment</h3><div class="filters" id="cats">${['',...categories].map(c=>`<button type="button" class="chipsBtn ${category===c?'on':''}" data-cat="${esc(c)}" aria-pressed="${category===c}">${esc(c)||'All'}</button>`).join('')}</div>
 <h3><label for="order">Order</label></h3><select id="order"><option value="">Featured first</option>${options(['Newest first','Oldest first'],sort)}</select>
 <div class="actions"><button type="button" class="btn" id="clearFilters">Reset</button><button class="btn dark">Apply filters</button></div></form>`)
 $('#choices').onsubmit=e=>{e.preventDefault();artist=$('#choose').value;category=$('#cats .on').dataset.cat;sort=$('#order').value;sheet.close();render()}
}
// Keep the recipient unset until the owner approves publishing it.
const contactAddress=''
function contactSheet(){
 const available=Boolean(contactAddress)
 showSheet('Contact Me',`<form id="contactForm">
  <p class="contactIntro">Have a clip to share, a credit to fix or a question about the archive?</p>
  <div class="contactRow">
   <label>Your name <small>(optional)</small><input id="sender" autocomplete="name" maxlength="70" placeholder="Name"></label>
   <label>Email <small>(optional)</small><input id="replyEmail" type="email" inputmode="email" autocomplete="email" maxlength="140" placeholder="Email for replies"></label>
  </div>
  <label>Subject<input id="subject" required maxlength="100" placeholder="What’s this about?"></label>
  <label>Message<textarea id="message" required rows="5" maxlength="1200" placeholder="Include the original link for a submission or correction."></textarea></label>
  <div class="msgSize" id="messageSize">0 / 1,200</div>
  <div class="delivery" id="delivery" role="status">${available?'Opens your email app. Review the draft there before sending.':'Email delivery isn’t connected yet. You can copy your draft here. Nothing is sent.'}</div>
  <div class="actions"><button class="btn ${available?'':'dark'}" type="submit" value="copy">Copy message</button>${available?'<button class="btn dark" type="submit" value="email">Open email app</button>':''}</div>
 </form>`)
 const form=$('#contactForm'),msg=$('#message'),subject=$('#subject'),status=$('#delivery')
 msg.oninput=()=>{$('#messageSize').textContent=msg.value.length+' / 1,200';msg.setCustomValidity('')}
 subject.oninput=()=>subject.setCustomValidity('')
 form.onsubmit=async e=>{
  e.preventDefault()
  subject.setCustomValidity(subject.value.trim()?'':'Enter a subject.')
  msg.setCustomValidity(msg.value.trim()?'':'Write a message.')
  if(!form.reportValidity())return
  const title='[IShowKpop] '+subject.value.trim()
  const signature=[$('#sender').value.trim(),$('#replyEmail').value.trim()].filter(Boolean).join(' · ')
  const body=[msg.value.trim(),signature].filter(Boolean).join('\n\n')
  if(available&&e.submitter?.value==='email'){
   const link='mailto:'+contactAddress+'?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(body)
   status.textContent='Send the draft in your email app. If it didn’t open, use Copy message.'
   window.location.href=link
   return
  }
  const text=title+'\n\n'+body
  try{await navigator.clipboard.writeText(text);status.textContent='Message copied. Nothing was sent.'}
  catch{
   let field=$('#copyDraft')
   if(!field){field=document.createElement('textarea');field.id='copyDraft';field.setAttribute('aria-label','Draft for copying');field.readOnly=true;status.after(field)}
   field.value=text;field.focus();field.select()
   status.textContent='Copy the selected text. Nothing was sent.'
  }
 }
}

function creditSheet(){
 showSheet('Credits & sources',`<p>IShowKpop is an independent fan archive for Speed Gang. It isn’t affiliated with IShowSpeed, the artists or their labels.</p>
 <p>Inspired by <a href="https://x.com/get_a_mf_life/status/2136876654341263722" target="_blank" rel="noopener">@get_a_mf_life’s post</a>. The floral vest portraits come from <a href="${esc(byId.get('fan1').url)}" target="_blank" rel="noopener">@myong_haum</a>.</p>
 <p>Each moment links to its source. Video entries open the original platform and include clips, alternate angles, full streams and chapters. Availability can change. Dates refer to the event or post. X captions summarize the matched post and link to its author. Other descriptions come from the archive. Hover previews use silent video when available, YouTube storyboard stills or the credited poster. A preview may contact the original video host.</p>
 <p>All photography and footage belong to their creators. The fan-made cards are for personal use. Hearts save your binder in this browser.</p><div class="actions"><button class="btn dark" data-close>Back to the archive</button></div>`)
}
function platform(m){
 const host=new URL(m.url).hostname
 return (host.includes('youtu')?'YouTube':host.includes('instagram')?'Instagram':host.includes('tiktok')?'TikTok':/(^|\.)(x|twitter)\.com$/.test(host)?'X':host.replace(/^www\./,''))
}
function openMoment(m,card=false,list=items){
 endPeek()
 if(!m)return
 current=m;asCard=card;deck=list.includes(m)?list:MOMENTS;side='front';flipToken++
 const video=m.type==='video',href=`href="${esc(m.url)}" target="_blank" rel="noopener noreferrer"`
 const steps=deck.length>1?`<button class="step prev" aria-label="Previous" data-step="-1">${icon('prev')}</button><button class="step next" aria-label="Next" data-step="1">${icon('next')}</button>`:''
 const art=card?`<button class="flipper" data-flip aria-label="Flip photocard"><canvas width="440" height="680"></canvas></button>`:video?`<a ${href} aria-label="Open video on ${platform(m)}"><span class="go">${icon('play')}</span></a>`:''
 const imgSource=m.stillSource?`<br>Preview from <a href="${esc(m.stillSource)}" target="_blank" rel="noopener noreferrer">${esc(m.stillCredit)} ↗</a>`:''
 const paired=card&&m.pair?byId.get(m.pair):null
 const pairSource=paired&&m.width>=1.14*m.height&&paired.width>=1.14*paired.height&&paired.url!==m.url?`<br>Paired image from <a href="${esc(paired.url)}" target="_blank" rel="noopener noreferrer">${esc(paired.credit)} ↗</a>`:''
 const watch=video?`<a class="btn dark" ${href}>${icon('play')}Watch on ${platform(m)}</a>`:''
 const action=card?`<button class="btn dark" data-flip>${icon('flip')}Flip card</button><button class="btn" id="download">${icon('download')}Download front</button>`:`${watch}<button class="btn ${video?'':'dark'}" id="toCard">${icon('cards')}Photocard</button>`
 document.body.append(toast);toast.classList.remove('active')
 viewer.innerHTML=`<div class="stage"><button class="closer iconBtn" aria-label="Close" data-close>${icon('close')}</button>
 <div class="frame ${card?'cardArt':''}" style="--tint:${m.theme}">${art}${steps}</div>
 <div class="caption"><div class="tagline">${esc(m.artist)} · ${esc(m.category)}</div><h2>${esc(m.title)}</h2>
 ${m.postCaption?`<p class="postContext">${esc(m.postCaption)}<a ${href}>From ${esc(m.handle)} on X ↗</a></p>`:m.caption&&m.caption!==m.title?`<p>${esc(m.caption)}</p>`:''}
 <p class="meta">${esc(m.place)} · ${date(m)}<br><a ${href}>${esc(m.credit)||platform(m)} ↗</a>${imgSource}${pairSource}</p>
 <div class="actions">${action}<button class="btn withHeart" data-save="${esc(m.id)}"></button><button class="iconBtn" id="share" aria-label="Copy link" title="Copy link">${icon('link')}</button></div>
 ${card?`<div class="meta" id="size">Front · 55 × 85 mm · 1100 × 1700 PNG</div><button class="subtle" id="toPost">View ${video?'video':'photo'} details</button>`:''}</div></div>`
 if(card){
 Binder.render($('.flipper canvas'),m,'front',true).catch(()=>note('Couldn’t load this card. Try again.'))
 }else{
 const img=thumb(m,m.title,false);img.className='mainPic';img.src=m.img;img.onerror=()=>{img.onerror=null;img.src=m.thumb}
 $(video?'.frame>a':'.frame',viewer).prepend(img)
 }
 syncSaves()
 if(!viewer.open)viewer.showModal()
 viewer.scrollTop=0
 let start
 const frame=$('.frame',viewer)
 frame.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
 frame.ontouchend=e=>{if(!start)return;const end=e.changedTouches[0],dx=end.clientX-start.clientX;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(start.clientY-end.clientY)*1.8)step(dx>0?-1:1)}
}
function step(dir){
 if(deck.length<2)return
 openMoment(deck[(deck.indexOf(current)+dir+deck.length)%deck.length],asCard,deck)
}
async function flip(){
 const b=$('.flipper')
 if(!b||b.classList.contains('flipping'))return
 const token=++flipToken,next=side==='front'?'back':'front',c=document.createElement('canvas')
 try{await Binder.render(c,current,next,true)}catch{return note('Couldn’t flip the card. Please try again.')}
 if(token!==flipToken||!b.isConnected)return
 b.classList.add('flipping')
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 setTimeout(()=>{
 if(token!==flipToken)return
 side=next;b.replaceChildren(c);$('#download').innerHTML=icon('download')+'Download '+side;$('#size').textContent=(side==='back'?'Back':'Front')+' · 55 × 85 mm · 1100 × 1700 PNG'
 },motion?180:0)
 setTimeout(()=>b.classList.remove('flipping'),motion?390:5)
}

async function copyLink(){
 const url=location.protocol==='file:'?current.url:location.href.split('#')[0]+(asCard?'#card/':'#moment/')+current.id
 try{await navigator.clipboard.writeText(url);note(location.protocol==='file:'?'Original source link copied':'Link copied')}
 catch{const input=document.createElement('input');input.value=url;input.readOnly=true;input.className='copyField';$('.caption').append(input);input.select();note('Select and copy the link')}
}
function startSearch(){
 closeMenu()
 if(page==='idols'){page='gallery';history.replaceState(null,'','#gallery');clear();render()}
 search.hidden=false;q.focus({preventScroll:true});$('#collection').scrollIntoView({block:'start'})
}
q.oninput=()=>render()
q.onkeydown=e=>{if(e.key==='Escape'){$('#searchClose').click();$('#searchBtn').focus()}}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,a')
 if(!b){if(e.target===viewer||e.target===sheet)e.target.close();if(!e.target.closest('header'))closeMenu();return}
 const d=b.dataset
 if(b.tagName==='A'){if(b.hash&&b.hash===location.hash&&b.origin===location.origin){e.preventDefault();route()}return}
 if(b.id!=='menu')closeMenu()
 if('contact' in d)return contactSheet()
 if(d.save)return toggleSave(b)
 if(d.open)return openMoment(byId.get(d.open),page==='cards',b.classList.contains('snap')?MOMENTS:items)
 if('close' in d)return b.closest('dialog').close()
 if('flip' in d)return flip()
 if(d.step)return step(Number(d.step))
 if(d.artist){location.hash='artist/'+encodeURIComponent(d.artist);return}
 if('cat' in d){$$('[data-cat]').forEach(c=>{c.classList.toggle('on',c===b);c.setAttribute('aria-pressed',String(c===b))});return}
 if('type' in d){if(page==='cards'){history.replaceState(null,'',d.type?'#binder':'#cards');type=d.type;render()}else{type=d.type;render()}return}
 if(d.remove){if(d.remove==='artist')artist='';if(d.remove==='sort')sort='';if(d.remove==='category')category='';render();return}
 switch(b.id){
 case 'menu':$('#drawer').hidden=!$('#drawer').hidden;b.setAttribute('aria-expanded',String(!$('#drawer').hidden));break
 case 'filter':filters();break
 case 'credits':creditSheet();break
 case 'searchBtn':startSearch();break
 case 'searchClose':search.hidden=true;q.value='';render();break
 case 'loadMore':{const from=limit;limit+=page==='cards'?15:16;more(from);syncSaves();if(e.detail===0)grid.children[from]?.querySelector('button')?.focus();break}
 case 'clearFilters':$('#choose').value='';$('#order').value='';$('#cats button').click();break
 case 'reset':{const wasMine=type==='mine';clear();if(wasMine)type='mine';render();break}
 case 'random':openMoment(items[Math.floor(Math.random()*items.length)],true);break
 case 'toCard':openMoment(current,true,deck);break
 case 'toPost':openMoment(current,false,deck);break
 case 'share':copyLink();break
 case 'download':
 b.disabled=true
 try{await Binder.download(current,side);note('PNG ready · Check your downloads')}catch{note('Download failed. Try opening the site in Chrome or Safari.')}
 finally{b.disabled=false}break
 case 'print':
 b.disabled=true;note('Preparing your print sheet…')
 try{await Binder.printCards(items)}catch{note('Printing is unavailable. Download the cards instead.')}
 finally{b.disabled=false}break
 }
})
window.addEventListener('keydown',e=>{
 if(viewer.open){if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}
 else if(!sheet.open&&e.key==='Escape')closeMenu()
 else if(!sheet.open&&e.key==='/'&&e.target!==q){e.preventDefault();startSearch()}
})
viewer.addEventListener('close',()=>{
 if(!viewer.open){
 flipToken++;document.body.append(toast);toast.classList.remove('active');viewer.replaceChildren()
 if(/^#(card|moment)\//.test(location.hash))history.replaceState(null,'','#'+page)
 }
})
window.addEventListener('hashchange',route)
route()
})()
