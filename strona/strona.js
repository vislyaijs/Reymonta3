'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const main=$('main'), units=Object.values(lokale).sort((a,b)=>a.id.localeCompare(b.id,'pl')),
 levels=['Parter','Piętro 1','Piętro 2'], pl=n=>Number(n).toLocaleString('pl-PL',{minimumFractionDigits:1,maximumFractionDigits:2}),
 m2=n=>pl(n)+' m²', money=n=>(n/100).toLocaleString('pl-PL',{maximumFractionDigits:2})+' zł';
const icons={
 right:'M3 12h17m-7-7 7 7-7 7',left:'M21 12H4m7-7-7 7 7 7',go:'M5 19 19 5M5 5h14v14',down:'M12 3v18m-7-7 7 7 7-7',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',up:'M5 15l7-7 7 7',lower:'M5 9l7 7 7-7',
 heart:'M20 5.3a5.4 5.4 0 0 0-7.7.1l-.3.4-.3-.4A5.4 5.4 0 0 0 4 13l8 7.6 8-7.6a5.4 5.4 0 0 0 0-7.7Z',
 pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0M9.5 10a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0',
 layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 picture:'M3 4h18v16H3zM3 16l5-5 5 5 3-3 5 5M14 9a1.5 1.5 0 1 1 3 0 1.5 1.5 0 1 1-3 0',
 pointer:'M4 3l16 9-7 1-4 7zM14 15l5 6',
 horizontal:'M2 12h20m-4-4 4 4-4 4M6 8l-4 4 4 4',
 reset:'M4 10a8.4 8.4 0 1 1 1 7M4 4v6h6',
 big:'M4 9V4h5M15 4h5v5M4 15v5h5m6 0h5v-5',list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
 play:'M7 4v16l13-8z',pause:'M8 5v14M16 5v14',close:'M5 5l14 14M5 19 19 5'
};
function icon(k){return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`}
function btn(id,k,label){return `<button type="button" class="round" id="${id}" title="${label}" aria-label="${label}">${icon(k)}</button>`}
function read(k,d){try{return JSON.parse(localStorage.getItem('rey.'+k))??d}catch{return d}}
function save(k,d){try{localStorage.setItem('rey.'+k,JSON.stringify(d))}catch{}}
let fav=new Set(read('saved',[])),demo=!Object.keys(oferta).length && read('demo',true),timer;
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('on');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('on'),1900)}
function star(key){return `<button data-save="${key}" class="star round" title="Zapisz lub usuń z zapisanych" aria-label="Zapisz mieszkanie ${key}" aria-pressed="${fav.has(key)}">${icon('heart')}</button>`}
$('#num').textContent=fav.size;
const states={free:'Dostępne',sold:'Sprzedane',book:'Zarezerwowane',off:'Wyłączone',unknown:'Status niepotwierdzony'};
const sampleSold=new Set(['M05','M19','M22','M41','M08','M12','M29','M32','M47','M15','M33','M37','M53']);
// Wyłącznie lokalny zestaw prezentacyjny. Nie zasila pliku sprzedażowego.
function info(u){
 const row=oferta[u.id],sample=demo&&!row;
 return {area:row?.powierzchnia_m2??u.m,
 status:row?({'dostępne':'free','sprzedane':'sold','zarezerwowane':'book','wyłączone':'off'}[row.status]||'unknown'):sample?(sampleSold.has(u.id)?'sold':'free'):'unknown',
 price:row?.cena_brutto_gr??(sample?(u.n===2?41000000:52700000)+u.z*1000000+Number(u.id.slice(1))%5*600000:null),
 per:row?.cena_m2_brutto_gr,date:row?.obowiazuje_od,
 sample};
}
function tag(u){const c=info(u).status;return `<span class="tag ${c}">${states[c]}</span>`}
function note(){
 if(Object.keys(oferta).length)return '<div class="notice">Dane bez zatwierdzonej oferty są oznaczone jako niepotwierdzone.</div>';
 return `<aside class="notice"><div><b>${demo?'Tryb demonstracyjny':'Dane projektu'}</b><span>${demo?'Ceny i dostępność są przykładowe.':'Brak potwierdzonych cen i dostępności.'} Powierzchnie robocze.</span></div><button id="mode">${demo?'Ukryj dane przykładowe':'Pokaż przykład sprzedaży'}</button></aside>`;
}
function keysAt(f){return units.filter(u=>u.z===f)}
function crumbs(paths,root='wybor',label='Wybór piętra'){return `<div class="crumbs"><a href="#${root}">${icon('left')} ${label}</a>${paths.map(([url,name])=>`<span>/</span><a href="#${url}">${name}</a>`).join('')}</div>`}
let clean=()=>{},mode='';
const catalogFilters={lista:{},zapisane:{}};
let presentation;
function home(){
 const compact=matchMedia('(max-width: 760px)').matches;
 const catalog=window.galeria.map(({file,mobile,label,pending})=>({
  src:'media/start/'+(compact&&mobile?mobile:file),mini:'media/start/mini/'+file.replace('.avif','.webp'),label,pending
 }));
 const shots=catalog.filter(shot=>!shot.pending);
 const number=n=>String(n).padStart(2,'0');
 main.innerHTML=`<section class="hero" id="start" aria-label="Galeria inwestycji" aria-roledescription="pokaz slajdów">
 <div id="pictures"><img class="live" fetchpriority="high" src="${shots[0].src}" alt="${shots[0].label} · Reymonta w Kępnie"></div>
 <div class="heroCopy">
  <div class="heroName">
   <div class="location">${icon('pin')} Kępno <i></i> ul. Reymonta</div>
   <h1>Reymonta<span class="period"></span></h1>
   <p>56 mieszkań <i></i> 2 i 3 pokoje <i></i> 33–72,8 m²</p>
  </div>
  <a href="#wybor" class="enter">Wybierz mieszkanie <span>${icon('go')}</span></a>
 </div>
 <div class="heroBase">
  <div class="galleryCtrl">
   ${btn('prevPic','left','Poprzednie zdjęcie')}${btn('pausePic','pause','Wstrzymaj pokaz')}${btn('nextPic','right','Następne zdjęcie')}
   <div class="counter"><b id="slideNum">01</b><span class="track"><em></em></span><span id="slideTotal"></span></div>
   <span id="caption">${shots[0].label}</span>
  </div>
  <div class="filmstrip" role="group" aria-label="Wybierz ujęcie"></div>
 </div></section>
 <section id="wybor" aria-label="Prezentacja i wybór piętra"><div class="presentation">
  <div id="building">
   <div class="buildingFrame"><canvas id="lift" role="img" aria-label="Budynek Reymonta. Przewijaj w dół, aby przybliżyć i rozsunąć piętra, lub w górę, aby je złożyć."></canvas>
    <div id="hits" hidden>${[2,1,0].map(f=>`<a href="#pietro/${f}" data-lvl="${f}" class="band b${f}"><span>${levels[f]} ${icon('go')}</span></a>`).join('')}</div>
   </div>
   <div class="stageTools"><div class="progressBar"><span id="scrubTrack"><i id="scrubLine"></i></span><b id="stepText">01  /  Widok budynku</b></div>
    <button id="jumpScene">Pokaż piętra ${icon('down')}</button>
   </div>
  </div>
  <div class="projectIntro">
   <div class="kicker">Wybór mieszkania</div>
   <h2 class="revealTitle" aria-label="Wybierz piętro">
    <span class="firstCopy" aria-hidden="true"><span>56 mieszkań</span><span>3 poziomy<i></i></span></span>
    <span class="nextCopy" aria-hidden="true"><span>Wybierz</span><span>piętro<i></i></span></span>
   </h2>
   <p class="lead" id="narration">Przewiń w dół, żeby obejrzeć budynek i rozsunąć piętra.</p>
   <div class="levelLinks">${[2,1,0].map(f=>`<a href="#pietro/${f}" data-lvl="${f}"><span class="levelIndex">0${f}</span><span>${levels[f]}</span><small>${keysAt(f).length} mieszkań</small>${icon('go')}</a>`).join('')}</div>
   <a class="textLink" href="#lista" aria-label="Wszystkie mieszkania">${icon('list')} Wszystkie mieszkania</a>
  </div>
 </div><div class="runway" aria-hidden="true"></div></section>`;
 const hero=$('.hero'),box=$('#pictures'),strip=$('.filmstrip'),pause=$('#pausePic');
 const duration=5300,track=$('.track em'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let playing=!reduce,visible=true,pic=0,stamp=0,clock=0,disposed=false,since=0,elapsed=0;
 let shown=shots[0],retry=0;
 function filmstrip(){
  strip.innerHTML=shots.map(({label,mini},i)=>`<button type="button" data-pic="${i}" aria-label="${label}" aria-pressed="${shots[i]===shown}"><img src="${mini}" alt=""></button>`).join('');
  $('#slideTotal').textContent=number(shots.length);
  $('#slideNum').textContent=number(shots.indexOf(shown)+1);
 }
 strip.onclick=event=>{
  const button=event.target.closest('[data-pic]');
  if(button)slide(Number(button.dataset.pic))
 };
 filmstrip();
 // Na ADATA gotowy plik PNG może pojawić się już po otwarciu strony.
 const parking=catalog.find(shot=>shot.pending);
 let probing=false;
 function tryParking(){
  if(disposed||probing||!parking?.pending||document.hidden)return;
  probing=true;
  const probe=new Image();
  const local=location.protocol==='file:'||location.pathname.includes('/Konfigurator/');
  const url=local?parking.pending:parking.src;
  probe.onerror=()=>{probing=false;if(!disposed)retry=setTimeout(tryParking,30000)};
  probe.onload=()=>{
   if(disposed)return;
   if(probe.naturalWidth!==3840||probe.naturalHeight!==2160)return probe.onerror();
   const target=shots[pic];
   probing=false;
   parking.src=probe.src;
   if(local)parking.mini=probe.src;
   parking.pending=null;
   shots.splice(catalog.indexOf(parking),0,parking);
   pic=shots.indexOf(target);
   filmstrip()
  };
  probe.src=url+'?v='+Date.now()
 }
 tryParking();
 function progress(time){
   if(disposed||!playing||!visible||document.hidden)return;
   if(!since)since=time;
   const f=Math.min(1,(elapsed+time-since)/duration);
   track.style.transform='scaleX('+f+')';
   if(f>=1)slide(pic+1);
   else clock=requestAnimationFrame(progress)
 }
 function updateClock(reset=false){
   cancelAnimationFrame(clock);
   if(reset){elapsed=0;track.style.transform='scaleX(0)'}
   else if(since)elapsed+=Math.max(0,performance.now()-since);
   since=0;
   if(playing&&visible&&!document.hidden)clock=requestAnimationFrame(progress);
   pause.innerHTML=icon(playing?'pause':'play');
   pause.setAttribute('aria-label',playing?'Wstrzymaj pokaz':'Wznów pokaz');
   pause.title=pause.getAttribute('aria-label');
 }
 function slide(n){
  cancelAnimationFrame(clock);since=0;
  pic=(n+shots.length)%shots.length;
  const {src,label}=shots[pic],im=new Image(),req=++stamp;
  im.alt=label+' · Reymonta w Kępnie';im.decoding='async';
  im.onload=async()=>{
   if(disposed||req!==stamp)return;
   // Przy dużych zdjęciach zdarzenie load może poprzedzać dekodowanie obrazu.
   try{await im.decode?.()}catch{if(req===stamp&&!disposed)updateClock(true);return}
   if(disposed||req!==stamp)return;
   if(reduce){
    im.classList.add('live');box.replaceChildren(im)
   }else{
    const previous=Array.from(box.children);
    box.appendChild(im);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(disposed||req!==stamp){im.remove();return}
     im.classList.add('live');
     setTimeout(()=>previous.forEach(node=>node.remove()),1100)
    }))
   }
   shown=shots[pic];
   $('#caption').textContent=label;$('#slideNum').textContent=number(pic+1);
   $$('[data-pic]').forEach((v,i)=>v.setAttribute('aria-pressed',String(i===pic)));
   updateClock(true)
  };
  im.onerror=()=>{if(!disposed&&req===stamp)updateClock(true)};
  im.src=src
 }
 const visibility=()=>{updateClock();clearTimeout(retry);tryParking()};
 const watch=new IntersectionObserver(events=>{
  const on=events[0].isIntersecting;
  if(visible!==on){visible=on;updateClock()}
 },{threshold:0});
 watch.observe(hero);document.addEventListener('visibilitychange',visibility);
 pause.onclick=()=>{playing=!playing;updateClock()};
 $('#prevPic').onclick=()=>slide(pic-1);$('#nextPic').onclick=()=>slide(pic+1);
 let start=0,dy=0;
 hero.addEventListener('touchstart',ev=>{start=ev.touches[0].clientX;dy=ev.touches[0].clientY},{passive:true});
 hero.addEventListener('touchend',ev=>{
   const dx=ev.changedTouches[0].clientX-start;
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(ev.changedTouches[0].clientY-dy))slide(pic+(dx>0?-1:1))
 },{passive:true});
 updateClock(true);
 presentation=sekwencja();
 const disposeBrochure=broszura(true);
 const header=$('#head'),story=$('.specStory'),links=$$('#nav a');
 const syncHeader=()=>{
   const photo=hero.getBoundingClientRect().bottom>header.offsetHeight+12;
   document.body.classList.toggle('landing',photo);
   const section=photo?'#start':story.getBoundingClientRect().top<=header.offsetHeight+innerHeight*.28?'#standard':'#wybor';
   links.forEach(a=>a.classList.toggle('here',a.hash===section))
 };
 addEventListener('scroll',syncHeader,{passive:true});
 addEventListener('resize',syncHeader,{passive:true});syncHeader();
 clean=()=>{
  disposed=true;stamp++;clearTimeout(retry);cancelAnimationFrame(clock);watch.disconnect();
  document.removeEventListener('visibilitychange',visibility);
  removeEventListener('scroll',syncHeader);removeEventListener('resize',syncHeader);
  disposeBrochure();presentation.dispose();presentation=null
 }
}

function pathLine(p){return 'M'+p.map(v=>v[0]+','+(-v[1])).join('L')}
function polygon(p){return pathLine(p)+'Z'}
function paths(lines){return lines.map(pathLine).join(' ')}
function planSVG(zone,key){
 const b=zone.p.concat((zone.treads||[]).flatMap(t=>t[0])),xs=b.map(p=>p[0]),ys=b.map(p=>p[1]),x=Math.min(...xs),y=Math.max(...ys);
 return `<svg class="plan" viewBox="${x-.5} ${-y-.5} ${Math.max(...xs)-x+1} ${y-Math.min(...ys)+1}" role="img" aria-label="Rzut 2D lokalu ${key}">
 <path d="${polygon(zone.p)}" fill="#fffffc" stroke="#847763" stroke-width=".046"/>
 <path d="${paths(zone.f)}" stroke="#8f8577" stroke-width=".023" fill="none"/>
 <path d="${zone.w.map(polygon).join(' ')}" fill="#2a403a"/>
 ${(zone.treads||[]).map(([p],i)=>`<path d="${polygon(p)}" fill="${i%2?'#d7c6ad':'#f6ebd6'}"/>`).join('')}
 ${['w','o','d','s'].map((t,i)=>`<path fill="none" stroke="${['#374639','#458997','#a76441','#805c35'][i]}" stroke-width=".026" d="${paths(zone.l.filter(l=>l[0]===t).map(l=>l[1]))}"/>`).join('')}</svg>`
}
function flatRow(u,caption=''){
 const inf=info(u);
 return `<div class="flatRow" data-flat="${u.id}"><a href="#lokal/${u.id}">
 <span class="code">${u.id}</span><span class="facts"><b>${m2(inf.area)}</b><small>${u.n} pokoje${u.loft?' + antresola':''} · K${u.k}</small></span>
 ${tag(u)}${icon('go')}</a>${caption}</div>`
}
function floor(f,resume){
 const last=lokale[resume?.id]?.z===f?resume.id:'';
 const ls=keysAt(f),markers=ls.map(u=>{
  const [x,y]=u.center,st=info(u).status;
  return `<a href="#lokal/${u.id}" class="zone ${st}" data-flat="${u.id}" aria-label="${u.id}, ${m2(info(u).area)}, ${states[st]}">
  <path class="base" d="${polygon(u.shape.p)}"/>
  <path class="walls" d="${u.shape.w.map(polygon).join(' ')}"/>
  <g class="flatMark" transform="translate(${x} ${-y}) scale(.1)" aria-hidden="true">
   <rect rx="4" x="-21" y="-11" width="42" height="22"/>
   <text x="0" y=".36em">${u.id}</text>
  </g></a>`
 }).join('');
 const statelist=[...new Set(ls.map(u=>info(u).status))];
 main.innerHTML=`<section class="page">
 ${crumbs([['pietro/'+f,levels[f]]])}
 <div class="pageTop"><h1>${levels[f]}</h1><div class="segment">${levels.map((l,i)=>`<a class="${i===f?'on':''}" href="#pietro/${i}">${l}</a>`).join('')}</div></div>
 ${note()}
 <div class="floorLayout">
 <div class="mapPanel"><div class="legend">${statelist.map(st=>`<span class="tag ${st}">${states[st]}</span>`).join('')}</div>
 <div id="mapBox"><svg class="floorSVG" viewBox="-35.5 -33.4 70.7 48" aria-label="Wybierz mieszkanie na planie kondygnacji">${markers}</svg>
 <div id="mapInfo"></div></div>
 <div class="bottomMap"><span>${icon('pointer')} Wybierz lokal na planie</span>
 <div>${btn('shrink','minus','Pomniejsz plan')}${btn('grow','plus','Powiększ plan')}</div></div>
 </div>
 <aside class="sideList"><div class="subHead"><h3>${f?'Na piętrze':'Na parterze'} <span>${ls.length}</span></h3><a href="#lista">Pełna lista (${units.length}) ${icon('go')}</a></div>
 <div class="rows">${ls.map(u=>flatRow(u)).join('')}</div></aside></div>
 </section>`;
 function show(id,scroll){
  $$('[data-flat]').forEach(x=>x.classList.toggle('chosen',x.dataset.flat===id));
  const u=lokale[id];
  $('#mapInfo').innerHTML=u?`<span>${u.id} · Klatka ${u.k}</span><strong>${m2(info(u).area)}</strong><small>${u.n} pokoje${u.loft?' + antresola':''}</small>${tag(u)}`:'';
  if(u&&scroll){
   let r=$('.flatRow.chosen'),box=$('.rows');
   if(r&&box.scrollHeight>box.clientHeight){
    let diff=r.getBoundingClientRect().top-box.getBoundingClientRect().top;
    if(diff<0||diff+r.offsetHeight>box.clientHeight)box.scrollTop+=diff-(box.clientHeight-r.offsetHeight)/2
   }
  }
 }
 for(const a of $$('[data-flat]')){
  const select=()=>show(a.dataset.flat,a.classList.contains('zone'));
  const restore=()=>show(last,false);
  // Po powrocie nieruchomy kursor i emulowane zdarzenia dotykowe nie zmieniają zaznaczenia.
  a.onpointermove=e=>{if(e.pointerType!=='touch'&&!a.classList.contains('chosen'))select()};
  a.onpointerleave=e=>{if(e.pointerType!=='touch')restore()};
  a.addEventListener('focusin',select);a.addEventListener('focusout',restore)
 }
 const map=$('#mapBox'),plan=$('.floorSVG');
 let zoom=1;
 function scale(v){
  // Pierwsze zbliżenie pokazuje dolne skrzydło. Kolejne zachowują przesunięcie planu.
  const dx=map.scrollWidth-map.clientWidth,dy=map.scrollHeight-map.clientHeight;
  const x=dx>0?map.scrollLeft/dx:.5,y=dy>0?map.scrollTop/dy:1;
  zoom=Math.max(1,Math.min(3,zoom+v));
  plan.style.width=100*zoom+'%';
  map.classList.toggle('magnify',zoom>1);
  map.scrollLeft=x*(map.scrollWidth-map.clientWidth);
  map.scrollTop=y*(map.scrollHeight-map.clientHeight);
  $('#shrink').disabled=zoom===1;$('#grow').disabled=zoom===3;
 }
 $('#grow').onclick=()=>scale(.5);$('#shrink').onclick=()=>scale(-.5);scale((resume?.zoom||1)-1);
 if(last){
  map.scrollLeft=resume.mapX;map.scrollTop=resume.mapY;
  $('.rows').scrollTop=resume.rows;
  show(last,true)
 }
}
function locationViews(){
 return `<aside class="locator" aria-label="Położenie mieszkania na budynku" hidden>
  ${[['dziedziniec','Od dziedzińca'],['tyl','Od strony balkonów']].map(([side,label])=>`
  <figure data-side="${side}">
   <div class="facade"><img width="1440" height="400" src="media/lokalizacja/${side}.webp" alt="Budynek ${label.toLowerCase()}" draggable="false">
    <div class="locPin" hidden><span></span></div>
   </div>
   <figcaption>${label}<span></span></figcaption>
  </figure>`).join('')}
 </aside>`
}
// Pozycje w procentach odnoszą się do widocznych szyb na obu kadrach v002.
function locator(){
 const strip=$('.locator'),views=$$('.locator figure'),rows=$('#resultsList');
 let active=null,pressed=null,single=null;
 function show(row){
  if(active===row)return;
  active?.classList.remove('located');
  active=row;
  row?.classList.add('located');
  const id=row?.dataset.unit,u=lokale[id];
  for(const view of views){
   const point=window.lokalizacja[id]?.[view.dataset.side];
   const pin=view.querySelector('.locPin');
   pin.hidden=!point;
   view.classList.toggle('marked',!!point);
   view.querySelector('figcaption span').textContent=point?levels[u.z]+' · Klatka '+u.k:'';
   if(!point)continue;
   pin.style.setProperty('--pin-x',point[0]+'%');
   pin.style.setProperty('--pin-y',point[1]+'%');
   pin.querySelector('span').textContent=id;
  }
 }
 const focused=()=>rows.querySelector('.result:focus-within');
 const restore=()=>show(pressed||focused()||single);
 rows.onpointerover=e=>{
  if(e.pointerType==='touch')return;
  const row=e.target.closest('.result');
  if(row)show(row)
 };
 rows.onpointerleave=e=>{if(e.pointerType!=='touch')restore()};
 rows.addEventListener('focusin',e=>show(e.target.closest('.result')));
 rows.addEventListener('focusout',()=>queueMicrotask(restore));
 rows.onclick=e=>{
  const button=e.target.closest('.locate');
  if(!button)return;
  const row=button.closest('.result');
  pressed?.querySelector('.locate').setAttribute('aria-pressed','false');
  pressed=pressed===row?null:row;
  button.setAttribute('aria-pressed',String(!!pressed));
  show(pressed||single);
 };
 return count=>{
  pressed=null;
  single=count===1?rows.querySelector('.result'):null;
  strip.hidden=!count;
  show(single)
 }
}
function list(only=false){
 const catalog=only?'zapisane':'lista',f=catalogFilters[catalog];
 function select(k,title,opts){
  return `<label>${title}<select id="q-${k}"><option value="">Wszystkie</option>${opts.map(([id,text])=>`<option value="${id}" ${f[k]===String(id)?'selected':''}>${text}</option>`).join('')}</select></label>`
 }
 main.innerHTML=`<section class="page catalog">${crumbs([],'start','Inwestycja')}<div class="pageTop"><h1>${only?'Zapisane mieszkania':'Lista mieszkań'}</h1><a href="#wybor" class="textLink">${icon('layers')} Widok budynku</a></div>
 ${note()}
 <div class="filters"><label>Wyszukaj lokal<input type="search" id="q-id" placeholder="np. M01" maxlength="6"></label>
 <button id="moreFilters" type="button" aria-expanded="false" aria-controls="extraFilters"><span>Filtry</span>${icon('down')}</button>
 <div id="extraFilters">
 ${select('z','Piętro',levels.map((l,i)=>[i,l]))}
 ${select('n','Pokoje',[[2,'2 pokoje'],[3,'3 pokoje'],['a','Z antresolą']])}
 ${select('area','Powierzchnia',[['s','do 45 m²'],['m','45–55 m²'],['l','powyżej 55 m²']])}
 ${select('state','Dostępność',[...new Set(units.map(u=>info(u).status))].map(id=>[id,states[id]]))}
 <button id="clear" class="textLink">Wyczyść ${icon('reset')}</button></div></div>
 <div class="subHead resultOptions"><span id="results" aria-live="polite"></span><label class="orbitOnly"><input type="checkbox" id="only360"> Tylko wizualizacje 360°</label><select id="sort" aria-label="Sortowanie"><option value="id">Numer lokalu</option><option value="small">Od najmniejszego</option><option value="large">Od największego</option><option value="cost">Cena rosnąco</option></select></div>
 ${locationViews()}
 <div id="resultsList"></div></section>`;
 const resetLocation=locator();
 const more=$('#moreFilters');
 more.onclick=()=>more.setAttribute('aria-expanded',String(more.getAttribute('aria-expanded')!=='true'));
 $('#q-id').value=f.id||'';$('#sort').value=f.sort||'id';
 $('#only360').checked=!!f.orbit;
 function search(){
  for(const name of ['id','z','n','area','state'])f[name]=$('#q-'+name).value;
  const filterCount=[f.z,f.n,f.area,f.state].filter(Boolean).length;
  more.querySelector('span').textContent=filterCount?'Filtry ('+filterCount+')':'Filtry';
  f.sort=$('#sort').value;
  f.orbit=$('#only360').checked;
  let found=units.filter(u=>{
   if(f.orbit&&!window.obroty?.[u.id])return false;
   const d=info(u);
   return (!only||fav.has(u.id))&&(!f.id||u.id.includes(f.id.trim().toUpperCase()))&&(f.z===''||String(u.z)===f.z)&&(!f.n||(f.n==='a'?u.loft:String(u.n)===f.n))&&(!f.area||({s:d.area<45,m:d.area>=45&&d.area<=55,l:d.area>55}[f.area]))&&(!f.state||d.status===f.state)
  });
  if(f.sort!=='id')found.sort((a,b)=>f.sort==='cost'?(info(a).price??Infinity)-(info(b).price??Infinity):(info(a).area-info(b).area)*(f.sort==='small'?1:-1));
  $('#results').textContent='Liczba mieszkań · '+found.length;
  $('#resultsList').innerHTML=found.length?found.map(u=>{
    const d=info(u);
    return `<div class="result" data-unit="${u.id}"><a href="#lokal/${u.id}"><b class="code">${u.id}${window.obroty?.[u.id]?'<small class="orbitMark">360°</small>':''}</b><span>${levels[u.z]} · K${u.k}</span>
    <span>${u.n} pokoje${u.loft?' + antresola':''}</span><b>${m2(d.area)}</b><span>${d.price?money(d.price):'Brak ceny'}</span>${tag(u)}${icon('go')}</a>
    <button type="button" class="locate round" aria-pressed="false" aria-label="Pokaż ${u.id} na budynku">${icon('pin')}</button>${star(u.id)}</div>`
   }).join(''):`<div class="empty"><h3>${only&&!fav.size?'Nie masz jeszcze zapisanych mieszkań.':'Brak wyników dla tych filtrów.'}</h3><a class="textLink" href="#wybor">Wróć do wyboru piętra ${icon('right')}</a></div>`;
  resetLocation(found.length);
 }
 for(const field of $$('.catalog select,.catalog input'))field.oninput=search;
 $('#clear').onclick=()=>{catalogFilters[catalog]={};route(true)};
 search()
}
function detail(u,source){
 const hasPair=!!(u.loft&&[u.id,u.id+'-A'].every(id=>window.obroty?.[id]?.liczba===48&&window.rzuty2d?.[id]?.plik));
 const d=info(u),f=u.z;
 const target=source==='lista'||source==='zapisane'?source:'pietro/'+f;
 const label=target==='lista'?'Wróć do listy mieszkań':target==='zapisane'?'Wróć do zapisanych':f?'Wróć do planu piętra '+f:'Wróć do planu parteru';
 main.innerHTML=`<section class="page detail${hasPair?' duplex':''}">
 <div class="flatNav">
  ${crumbs([],target,label)}
  <div class="viewTop">
    <div class="segment" role="group" aria-label="Rodzaj rzutu"><button id="btn3" class="on">Widok 3D</button><button id="btn2">Rzut 2D</button></div>
    ${u.loft?`<div class="segment levelChoice" role="group" aria-label="Poziom lokalu">
      ${hasPair?'<button id="bothLevels">Oba poziomy</button>':''}
      <button id="baseLevel">${hasPair?'Dół':'Mieszkanie'}</button><button id="loft">Antresola</button>
    </div>`:''}
  </div>
 </div>
 <div class="detailLayout">
  <div class="flatVisual"><div id="viewer"></div></div>
  <aside class="meta" aria-label="Dane mieszkania">
   <div class="flatCaption"><div class="kicker">${levels[u.z]} · Klatka ${u.k}</div>${star(u.id)}</div>
   <div class="flatTitle"><h1><span class="flatAlt">Mieszkanie </span>${u.id}<i></i></h1>${tag(u)}</div>
   <div class="flatSize"><h2>${m2(d.area)}</h2><p>${u.n} pokoje${u.loft?' + antresola':''}</p></div>
   <div class="price">
    <b>${d.price?money(d.price):'Brak potwierdzonej ceny'}</b>
    ${d.per?`<p>${money(d.per)} / m² · od ${d.date}</p>`:''}
    ${!Object.keys(oferta).length?`<small class="flatDemo">${demo?'Cena i dostępność są przykładowe.':'Brak danych sprzedażowych.'} <button id="mode">${demo?'Ukryj':'Pokaż przykład'}</button></small>`:''}
   </div>
   <div class="flatRooms">
    <h3>Pomieszczenia</h3><div id="rooms"></div>
    <small id="meterNote"></small>
   </div>
   <a href="#${target}" class="flatBack">${icon('left')} ${label}</a>
  </aside>
 </div></section>`;
 let level=hasPair?'bothLevels':'baseLevel',flat2=false,destroy=()=>{},angle=6;
 const rooms=list=>list.map(r=>`<div><span>${r[0]}</span><b>${m2(r[1])}</b></div>`).join('');
 const keys=u.loft?(hasPair?['bothLevels','baseLevel','loft']:['baseLevel','loft']):[];
 function display(){
  const current=$('#touch')?.dataset.frame;
  if(current)angle=Number(current)-1;
  destroy();
  const loft=level==='loft',both=level==='bothLevels';
  for(const [id,pressed] of [['btn3',!flat2],['btn2',flat2],...keys.map(id=>[id,level===id])]){
   const control=$('#'+id);
   control.setAttribute('aria-pressed',String(pressed));control.classList.toggle('on',pressed);
  }
  $('.flatRooms h3').textContent=both?'Poziom dolny':loft?'Antresola':'Pomieszczenia';
  $('#rooms').innerHTML=both?rooms(u.r)+'<h3>Antresola</h3>'+rooms(u.a):rooms(loft?u.a:u.r);
  $('#meterNote').textContent=(loft||both?'Metraż główny dotyczy dolnego poziomu. Powierzchnie antresoli wymagają potwierdzenia.':(!oferta[u.id]?'Suma bazowa z projektu do weryfikacji'+(u.loft?', bez antresoli.':'.'):'')+(['M50','M56'].includes(u.id)?' Trwa weryfikacja przynależności garderoby.':''));
  if(flat2)destroy=show2d(u,loft,both);
  else destroy=show3d(u,loft,()=>{flat2=true;display()},both,angle)
 }
 $('#btn3').onclick=()=>{if(flat2){flat2=false;display()}};
 $('#btn2').onclick=()=>{if(!flat2){flat2=true;display()}};
 for(const id of keys)$('#'+id).onclick=()=>{if(level!==id){level=id;display()}};
 display();clean=()=>destroy()
}
function closeNav(){$('#head').classList.remove('opened');$('#menu').setAttribute('aria-expanded','false')}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',String($('#head').classList.toggle('opened')));
// Zapisuj widok w konkretnej pozycji historii. Wstecz i Dalej zachowują drogę wejścia.
function openUnit(id,a){
 const u=lokale[id],origin=mode==='pietro'?'pietro/'+u.z:mode;
 const view={origin,id,top:window.scrollY};
 if(mode==='pietro'){
  const map=$('#mapBox');
  Object.assign(view,{zoom:parseFloat($('.floorSVG').style.width)/100,
   mapX:map.scrollLeft,mapY:map.scrollTop,rows:$('.rows').scrollTop,onPlan:a.classList.contains('zone')});
 }else{
  view.filters={...catalogFilters[mode]};
  view.expanded=$('#moreFilters').getAttribute('aria-expanded')==='true';
 }
 history.replaceState({view},'');
 history.pushState({origin,id},'','#lokal/'+id);
 route()
}
function restoreView(view){
 let link;
 if(view.filters){
  $('#moreFilters').setAttribute('aria-expanded',String(view.expanded));
  link=$('.result[data-unit="'+view.id+'"] a')
 }else{
  link=$(view.onPlan?'.zone.chosen':'.flatRow.chosen a')
 }
 window.scrollTo({top:view.top,behavior:'instant'});
 link?.focus({preventScroll:true})
}
function route(keep=false){
 const prevScreen=mode;
 closeNav();
 const [page,key]=location.hash.slice(1).split('/'), next=page||'start',screen=['start','wybor','standard','tresc'].includes(next)?'home':next;
 const state=history.state;
 const resume=!keep&&state?.view?.origin===location.hash.slice(1)?state.view:null;
 const source=screen==='lokal'&&state?.id===key?state.origin:'';
 if(!keep&&(screen==='lista'||screen==='zapisane'))catalogFilters[screen]={...resume?.filters};
 document.body.classList.toggle('homePage',screen==='home');
 document.body.classList.toggle('landing',screen==='home'&&next!=='wybor'&&next!=='standard');
 document.body.classList.toggle('flatMode',screen==='lokal');
 const tab=screen==='lokal'?(source==='lista'||source==='zapisane'?source:'wybor'):screen==='pietro'?'wybor':next;
 $$('#nav a').forEach(a=>a.classList.toggle('here',a.hash==='#'+tab));
 if(mode!=='home'||screen!=='home'){
  clean();clean=()=>{};
  if(screen==='home')home();
  else if(screen==='pietro'&&/^[012]$/.test(key))floor(+key,resume);
  else if(screen==='lokal'&&Object.hasOwn(lokale,key))detail(lokale[key],source);
  else if(screen==='lista'||screen==='zapisane')list(screen==='zapisane');
  else {location.replace('#start');mode='';return}
 }
 mode=screen;
 document.title=(screen==='home'?'Reymonta — mieszkania w Kępnie':$('h1').textContent+' · Reymonta');
 if($('#mode'))$('#mode').onclick=()=>{demo=!demo;save('demo',demo);for(const f of Object.values(catalogFilters))f.state='';route(true)};
 if(!keep){
  if(resume)restoreView(resume);
  else if(next==='standard'){
   const top=window.scrollY+$('.specStory').getBoundingClientRect().top-$('#head').offsetHeight;
   window.scrollTo({top,behavior:'instant'});
  }else if(next==='wybor'){
   const fromBelow=prevScreen==='home'&&$('.specStory').getBoundingClientRect().top<=innerHeight*.45;
   const open=fromBelow||['pietro','lokal'].includes(prevScreen);
   presentation.seek(open ? .93 : 0,prevScreen==='home'&&!fromBelow);
  }else window.scrollTo(0,0);
 }
}
document.addEventListener('click',e=>{
 const s=e.target.closest('[data-save]');if(s){
  const k=s.dataset.save;if(fav.has(k))fav.delete(k);else fav.add(k);
  save('saved',[...fav]);$('#num').textContent=fav.size;s.setAttribute('aria-pressed',String(fav.has(k)));
  toast(fav.has(k)?'Zapisano '+k:'Usunięto '+k+' z zapisanych');
  if(mode==='zapisane')route(true);
 }
 const a=e.target.closest('a');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const href=a.getAttribute('href')||'';
 if(href.startsWith('#lokal/')&&['lista','zapisane','pietro'].includes(mode)&&Object.hasOwn(lokale,href.slice(7))){
  e.preventDefault();openUnit(href.slice(7),a);return
 }
 if(mode==='lokal'&&a.matches('.flatBack,.flatNav .crumbs a')&&history.state?.origin===href.slice(1)){
  e.preventDefault();history.back();return
 }
 if(['#start','#wybor','#standard','#lista','#zapisane'].includes(href)){
  e.preventDefault();
  if(location.hash!==href)history.pushState(null,'',href);
  else history.replaceState(null,'');
  route();return
 }
 if(a.hash&&a.hash===location.hash){e.preventDefault();route()}
});
addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()});
addEventListener('hashchange',()=>route());
history.scrollRestoration='manual';route();
