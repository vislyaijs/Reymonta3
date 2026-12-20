'use strict';
window.bryly={};
function loadModel(key){
 if(window.bryly[key])return Promise.resolve(window.bryly[key]);
 return new Promise((ok,fail)=>{
   const s=document.createElement('script');s.src='dane/modele/'+key+'.js';
   s.onload=()=>{s.remove();ok(window.bryly[key])};
   s.onerror=()=>{s.remove();fail(Error(key))};document.head.appendChild(s)
 })
}
// Siatki projektu są trójkątami glTF z kolorem zapisanym przy każdym wierzchołku.
function mesh(canvas,str){
 const bytes=Uint8Array.from(atob(str),ch=>ch.charCodeAt(0)), view=new DataView(bytes.buffer);
 const n=view.getUint32(12,true),h=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+n)));
 const p=h.accessors[0],arr=new Float32Array(bytes.buffer,n+28),colors=bytes.subarray(n+28);
 const center=p.min.map((v,i)=>(p.max[i]+v)/2);
 const count=p.count, xyz=new Float32Array(count*3),rgb=new Uint32Array(count);
 let radius=0;
 for(let i=0;i<count;i++){
  const m=3*i;
  const x=arr[4*i]-center[0],y=-arr[4*i+2]+center[2],z=arr[4*i+1]-center[1];
  xyz[m]=x;xyz[m+1]=y;xyz[m+2]=z;
  radius=Math.max(radius,Math.hypot(x,y,z));
  const k=16*i+12;
  rgb[i]=((255<<24)|(colors[k+2]<<16)|(colors[k+1]<<8)|colors[k])>>>0
 }
 const ctx=canvas.getContext('2d',{alpha:true}), q=new Float32Array(count*3);
 let pic,pixels,depth;
 return (col,elev)=>{
  const scale=Math.min(2.2,Math.max(1.6,window.devicePixelRatio),1550/Math.max(canvas.clientWidth,canvas.clientHeight,1));
  const w=Math.max(2,Math.round(canvas.clientWidth*scale)),hh=Math.max(2,Math.round(canvas.clientHeight*scale));
  if(!pic||w!==pic.width||hh!==pic.height){
   canvas.width=w;canvas.height=hh;pic=ctx.createImageData(w,hh);
   pixels=new Uint32Array(pic.data.buffer);depth=new Float32Array(w*hh)
  }
  pixels.fill(0);depth.fill(-Infinity);
  const a=col*Math.PI/24,b=elev*Math.PI/180,u=Math.cos(a),v=Math.sin(a),s=Math.sin(b),c=Math.cos(b);
  const k=.47*Math.min(w,hh)/radius;
  for(let m=0;m<xyz.length;m+=3){
   const x=xyz[m],y=xyz[m+1],z=xyz[m+2],yy=-x*v+y*u;
   q[m]=w/2+k*(x*u+y*v);q[m+1]=hh/2-k*(yy*s+z*c);q[m+2]=z*s-yy*c
  }
  // Rasteryzacja z buforem głębokości, również na komputerze bez WebGL.
  for(let j=0;j<count;j+=3){
   const m=3*j,ax=q[m],ay=q[m+1],az=q[m+2],bx=q[m+3],by=q[m+4],bz=q[m+5],cx=q[m+6],cy=q[m+7],cz=q[m+8];
   const xx=bx-ax,xy=by-ay,yx=cx-ax,yy=cy-ay,det=xx*yy-xy*yx;
   if(Math.abs(det)<.001)continue;
   const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
   const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(hh-1,Math.floor(Math.max(ay,by,cy)));
   const du=yy/det,dv=-xy/det,color=rgb[j];
   for(let y=y0;y<=y1;y++){
    let t=(x0-ax)*du-(y-ay)*yx/det,l=(x0-ax)*dv+(y-ay)*xx/det;
    for(let x=x0;x<=x1;x++,t+=du,l+=dv){
     if(t<-.00001||l<-.00001||l+t>1.00001)continue;
     const z=az+t*(bz-az)+l*(cz-az),idx=y*w+x;
     if(z>=depth[idx]-.000001){depth[idx]=z;pixels[idx]=color}
    }
   }
  }
  ctx.putImageData(pic,0,0)
 }
}
// Nowe rzuty mają własny indeks. Niepełna seria nie zastępuje wcześniejszego widoku.
for(const [id,rec] of Object.entries(window.wnetrza56||{})){
 if(rec.obrot?.liczba===48)(window.obroty??={})[id]=rec.obrot;
 if(rec.gora)(window.rzuty2d??={})[id]=rec.gora
}
// Obydwa kadry zachowują tę samą liczbę pikseli na metr. Szerokość i wysokość
// odnoszą się do całego obrazu ortograficznego, łącznie z zapasem na obrót.
function pairedView(u,kind,images){
 const keys=[u.id,u.id+'-A'];
 const dims=keys.map(k=>window.skale?.[k]?.[kind]||[5,4]);
 const width=dims[0][0]+dims[1][0],height=Math.max(dims[0][1],dims[1][1]);
 return `<div class="levelPair" style="--lower:${dims[0][0]}fr;--upper:${dims[1][0]}fr;--fit:${width/height}">
  ${images.join('')}
  <span class="levelLabel"><i>01</i> Poziom dolny</span>
  <span class="levelLabel"><i>02</i> Antresola</span>
 </div>`
}
function show3d(u,loft,onFail,both=false,start=6){
 const levelId=u.id+(loft?'-A':''),series=window.obroty?.[levelId];
 const seq=series?.liczba===48,box=$('#viewer'),upperId=u.id+'-A';
 const paired=both&&seq&&window.obroty?.[upperId]?.liczba===48;
 let cx=start,col=start,shown=-1,idle,loop,gesture=null,hover=false,last=null,canceled=false,paint=null,raf=0,stamp=0;
 const modelID=u.id+(loft?'-A':'');
 box.className=seq?(paired?'orbit48 paired':'orbit48'):'modelView';
 const photoTag=(id,name)=>`<img id="${id}" class="rotationImage" width="1920" height="1536" draggable="false" alt="${u.id} · ${name}">`;
 const preview=paired?pairedView(u,'obrot',[photoTag('shot','Poziom dolny'),photoTag('upperShot','Antresola')]):
  photoTag('shot',loft?'Antresola':'Mieszkanie');
 box.innerHTML=`<div class="surface" id="touch" tabindex="0" role="group" aria-label="${paired?'Wspólny obrót obu poziomów. ':''}Obrót 360 stopni. Przewijaj, przeciągaj lub użyj strzałek w lewo i w prawo.">
 ${seq?preview:'<canvas id="model" aria-label="Model mieszkania '+u.id+'"></canvas>'}</div>
 <div class="viewBadge" aria-live="polite">${seq?'360°':'Model poglądowy 3D'}</div>
 <div class="viewActions">${btn('reset','reset','Widok początkowy')}${btn('full','big','Pełny ekran')}</div>
 ${btn('prev','left','Poprzedni kąt')}${btn('next','right','Następny kąt')}
 <div class="flatPlay">${btn('auto','play','Automatyczny obrót')}${btn('hover','pointer','Obrót ruchem myszy bez klikania')}</div>
 <div class="viewHelp">${icon('horizontal')} <span>${paired?'Przeciągnij lub przewiń, aby obrócić oba poziomy':'Przewiń lub przeciągnij, aby obrócić'}</span></div>`;
 const area=$('#touch'),shot=$('#shot'),canvas=$('#model');
 const wrap=a=>((a%48)+48)%48;
 const cache=new Map();
 const channels=paired?[levelId,upperId]:[levelId];
 const images=paired?[shot,$('#upperShot')]:[shot];
 const url=(id,small,key=levelId)=>(window.obroty?.[key]?.katalog||'obroty/'+key)+'/'+key+'_'+String(id+1).padStart(3,'0')+'.avif';
 function photo(id,small=true){
   let frames=small&&cache.get(id);
   if(frames)cache.delete(id);
   else frames=channels.map(key=>{
      const im=new Image();im.decoding='async';im.src=url(id,small,key);return im
   });
   if(small){
    cache.set(id,frames);
    if(cache.size>(paired?5:7))cache.delete(cache.keys().next().value)
   }
   return frames
 }
 function repaint(){
  cancelAnimationFrame(raf);
  if(paint)raf=requestAnimationFrame(()=>{if(!canceled)paint(col,77)})
 }
 function go(x){
  cx=wrap(x);
  const id=wrap(Math.round(cx));if(id===shown)return;
  shown=id;col=id;
  area.dataset.frame=String(col+1);
  if(!seq){repaint();return}
  clearTimeout(idle);
  const token=++stamp;let sharp=false;
  // Wymień parę w jednym kroku. Spóźniona miniatura nie może cofnąć kąta.
  function show(frames,full){
   function commit(){
    if(canceled||token!==stamp||sharp||!frames.every(im=>im.complete&&im.naturalWidth))return;
    if(paired&&frames.some(im=>im.decode)){
     Promise.all(frames.map(im=>im.decode?.())).then(apply,()=>{})
    }else apply()
   }
   function apply(){
    if(canceled||token!==stamp||sharp)return;
    for(let i=0;i<frames.length;i++)images[i].src=frames[i].src;
    sharp=full
   }
   for(const im of frames)if(!im.complete)im.onload=commit;
   commit()
  }
  show(photo(id),true);
  for(const dx of [-1,1,-2,2]){
    const adjacent=photo(wrap(col+dx));
    if(Math.abs(dx)===1)for(const im of adjacent)im.decode?.().catch(()=>{});
  }
 }
 const ro=new ResizeObserver(()=>repaint());ro.observe(box);
 if(!seq)loadModel(modelID).then(str=>{if(!canceled){paint=mesh(canvas,str);repaint()}}).catch(()=>{if(!canceled){toast('Otwieram plan 2D');onFail()}});
 function stop(){clearInterval(loop);loop=0;$('#auto').innerHTML=icon('play');$('#auto').setAttribute('aria-pressed','false');$('#auto').setAttribute('aria-label','Automatyczny obrót');$('#auto').title='Automatyczny obrót'}
 function step(dx){stop();go(col+dx)}
 function setHover(value){
  hover=value;last=null;cx=col;
  $('#hover').setAttribute('aria-pressed',String(hover));area.classList.toggle('free',hover);
  $('.viewHelp span').textContent=hover?'Poruszaj myszą w poziomie':'Przewiń lub przeciągnij, aby obrócić'
 }
 function drag(e,x,y){
   // Pionowy gest na ekranie dotykowym zmienia wyłącznie azymut.
   const step=Math.max(9,Math.min(24,area.clientWidth/62));
   const dx=e.clientX-x,dy=e.clientY-y;
   const move=e.pointerType==='mouse'?-2*dx:Math.abs(dy)>Math.abs(dx)?-dy:dx;
   go(cx+move/step)
 }
 area.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||gesture)return;
  stop();last=null;cx=col;gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
  area.setPointerCapture(e.pointerId);area.classList.add('grabbing');area.focus({preventScroll:true});e.preventDefault()
 };
 area.onpointermove=e=>{
   if(gesture&&e.pointerId===gesture.id){
    drag(e,gesture.x,gesture.y);
    gesture.x=e.clientX;gesture.y=e.clientY
   }
   else if(!gesture&&hover&&!loop&&e.pointerType==='mouse'){
    if(last)drag(e,last.x,last.y);last={x:e.clientX,y:e.clientY}
   }
 };
 area.onpointerup=area.onpointercancel=area.onlostpointercapture=e=>{
   if(!gesture||gesture.id!==e.pointerId)return;
   gesture=last=null;area.classList.remove('grabbing');
 };
 area.onpointerleave=()=>last=null;
 $('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
 $('#reset').onclick=()=>{stop();setHover(false);go(6)};
 $('#hover').onclick=()=>{stop();setHover(!hover)};
 $('#auto').onclick=()=>{
  if(loop){stop();return}setHover(false);$('#auto').innerHTML=icon('pause');$('#auto').setAttribute('aria-pressed','true');$('#auto').setAttribute('aria-label','Zatrzymaj obrót');$('#auto').title='Zatrzymaj obrót';
  loop=setInterval(()=>go(col+1),145)
 };
 // Przy wystarczającej wysokości całe tło służy do obrotu. Na niższych
 // ekranach przewijanie poza modelem pozostaje dostępne dla danych lokalu.
 function wheel(e){
   if(canceled||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;
   if(e.target?.closest?.('header,dialog,input,select,textarea'))return;
   const over=box.contains(e.target);
   if(!over&&!box.classList.contains('full')&&document.documentElement.scrollHeight>window.innerHeight+2)return;
   const raw=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
   if(!raw)return;
   e.preventDefault();
   if(loop)stop();
   if(hover)setHover(false);
   last=null;
   const pixels=raw*(e.deltaMode===1?16:e.deltaMode===2?window.innerHeight:1);
   go(cx+Math.max(-3,Math.min(3,pixels/48)))
 }
 document.addEventListener('wheel',wheel,{passive:false});
 $('#hover').setAttribute('aria-pressed','false');
 function fullscreen(){
  const next=box.classList.toggle('full');
  document.body.classList.toggle('noScroll',next);
  $('#full').innerHTML=icon(next?'close':'big');$('#full').setAttribute('aria-label',next?'Zamknij pełny ekran':'Pełny ekran');
  $('#full').title=$('#full').getAttribute('aria-label');area.focus({preventScroll:true})
 }
 $('#full').onclick=fullscreen;
 function key(e){
  if(e.key==='Escape'){setHover(false);stop();if(box.classList.contains('full'))fullscreen();return}
  if(e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.('header,dialog,input,select,textarea'))return;
  const d=({ArrowLeft:-1,ArrowRight:1})[e.key];
  if(d){e.preventDefault();step(d)}
 }
 document.addEventListener('keydown',key);go(start);
 return ()=>{canceled=true;
   clearTimeout(idle);clearInterval(loop);cancelAnimationFrame(raf);document.removeEventListener('keydown',key);document.removeEventListener('wheel',wheel);document.body.classList.remove('noScroll');ro.disconnect();cache.clear();paint=null}
}

// Zdjęcie z tej samej sceny co obrót. Plan wektorowy pozostaje dostępny bez fotografii.
function show2d(u,loft,both=false){
 const box=$('#viewer'),item=window.rzuty2d?.[u.id+(loft?'-A':'')],upper=window.rzuty2d?.[u.id+'-A'];
 const paired=both&&upper?.plik?.startsWith(u.id+'-A-');
 function plan(){
  box.className='twoD';
  box.innerHTML=planSVG(loft?u.loft:u.shape,u.id)
 }
 if(!item||!item.plik.startsWith(u.id+'-')){plan();return ()=>{}}
 box.className='twoD furnishedPlan'+(paired?' paired':'');
 box.style.setProperty('--planAspect',String(item.w/item.h));
 if(paired&&window.skale){
  const [a,b]=[u.id,u.id+'-A'].map(id=>window.skale[id]?.gora);
  if(a&&b)box.style.setProperty('--pairAspect',String((a[0]+b[0])/Math.max(a[1],b[1])))
 }
 const topTag=(id,rec,title)=>`<img id="${id}" class="planImage" width="${rec.w}" height="${rec.h}" alt="${u.id} · ${title}, widok z góry" draggable="false">`;
 const plans=paired?pairedView(u,'gora',[topTag('topPlan',item,'Poziom dolny'),topTag('upperPlan',upper,'Antresola')]):
    topTag('topPlan',item,loft?'Antresola':'Mieszkanie');
 box.innerHTML=`<div class="topFrame">${plans}</div>
  <div class="viewActions">${btn('full','big','Pełny ekran')}</div>`;
 const img=$('#topPlan'),second=paired?$('#upperPlan'):null,button=$('#full');
 let alive=true;
 function toggle(){
  const big=box.classList.toggle('full');
  document.body.classList.toggle('noScroll',big);
  button.innerHTML=icon(big?'close':'big');
  button.title=big?'Zamknij pełny ekran':'Pełny ekran';
  button.setAttribute('aria-label',button.title);
  if(big)button.focus({preventScroll:true})
 }
 function escape(e){if(e.key==='Escape'&&box.classList.contains('full'))toggle()}
 function clear(){
  alive=false;img.onerror=null;img.onclick=null;button.onclick=null;
  if(second)second.onerror=second.onclick=null;
  document.removeEventListener('keydown',escape);
  document.body.classList.remove('noScroll');box.classList.remove('full')
 }
 button.onclick=img.onclick=toggle;
 document.addEventListener('keydown',escape);
 img.onerror=()=>{if(alive){clear();plan()}};
 if(second){
  second.onclick=toggle;
  second.onerror=()=>{if(alive){clear();plan()}};
  second.src='media/rzuty_2d/'+upper.plik
 }
 img.src='media/rzuty_2d/'+item.plik;
 return clear
}
