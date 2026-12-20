// Pozycja w dokumencie wyznacza kadr. Bez przechwytywania kółka ani dotyku.
function sekwencja(){
 const journey=$('#wybor'),stage=$('.presentation'),frame=$('.buildingFrame'),canvas=$('#lift'),
   hits=$('#hits'),caption=$('#stepText'),jump=$('#jumpScene'),meter=$('#scrubLine'),
   regions=[...hits.querySelectorAll('.band')],ctx=canvas.getContext('2d');
 const intro=$('.projectIntro'),narration=$('#narration');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mobile=matchMedia('(max-width: 700px)').matches;
 const root=mobile?'media/male/':'media/pietra/';
 const parts=Array.from({length:36},(_,i)=>{
   if(i<16)return ['o',i];
   if(i<30)return [(i%2?'m':'f'),Math.floor((i-16)/2)];
   return ['f',i-23]
 }).map(([s,i])=>s+String(i).padStart(2,'0'));
 const frames=[],ready=new Set(),pending=new Set(),order=new Set();
 const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
 let gone=false,raf=0,painted=-1,target=0,progress=0,stageTop=0,span=1,hot=false;
 const size=mobile?900:1500;
 canvas.width=size;canvas.height=size*.76;
 ctx.setTransform(size/1500,0,0,size/1500,0,0);
 const wersjaKlatek='473caee1c09f';
 const src=i=>root+parts[i]+'.webp?v='+wersjaKlatek;
 function load(i){
  if(gone||i<0||i>35||pending.has(i)||ready.has(i))return;
  pending.add(i);
  const im=frames[i]=new Image();
  im.decoding='async';
  im.onload=()=>{
   pending.delete(i);ready.add(i);
   if(!gone)queue();
   pump()
  };
  im.onerror=()=>{
   if(!im.dataset.retried){im.dataset.retried='1';im.src=(mobile?'media/pietra/':'media/male/')+parts[i]+'.webp?v='+wersjaKlatek;}
   else{pending.delete(i);pump()}
  };
  im.src=src(i)
 }
 function pump(){
   if(gone)return;
   while(pending.size<4&&order.size){
    const id=order.values().next().value;order.delete(id);load(id)
   }
 }
 function warm(){
  for(const id of [0,35,16,...parts.keys()])order.add(id);
  pump()
 }
 function nearest(id){
   if(ready.has(id))return id;
   let b=-1;
   for(const i of ready)if(b<0||Math.abs(i-id)<Math.abs(b-id))b=i;
   return b
 }
 function levelFor(i){return i<16?0:i<30?(i-16)/2:i-23}
 function paint(pos){
   target=Math.round(pos);
   load(target);
   const id=nearest(target);
   if(id<0)return;
   const s=levelFor(id);
   // Po rozdzieleniu warstw można prowadzić je płynnie między kolejnymi projekcjami.
   const fraction=id>=30&&id===target?pos-id:0;
   const level=s+fraction;
   const repr=id+fraction;
   if(painted===repr&&hot===(level>=7&&pos>=30))return;
   painted=repr;
   const im=frames[id], shift=-285*(1-level/12);
   ctx.clearRect(0,0,1500,1140);
   if(id<30){
     ctx.drawImage(im,0,shift,1500,1140)
   }else{
     const z1=Math.round(573-(s-7)*39.85), z2=Math.round(806-(s-7)*13.28);
     const cuts=[0,z1,z2,1140],a=im.naturalWidth/1500;
     for(let k=0;k<3;k++){
       const y=cuts[k],h=cuts[k+1]-y;
       ctx.drawImage(im,0,y*a,im.naturalWidth,h*a,0,y+shift-fraction*(2-k)*26.55,1500,h)
     }
   }
   canvas.dataset.frame=parts[id];
   hot=level>=7&&pos>=30;
   hits.hidden=!hot;
   if(hot){
     const top=37+(12-level)*53.1+shift,mid=445+(12-level)*26.55+shift,bottom=812+shift;
     const a=(top+267+mid)/2,b=(mid+224+bottom)/2;
     const zones=[[0,a],[a,b],[b,1140]];
     regions.forEach((link,i)=>{
       const [lo,hi]=zones[i];
       link.style.top=(100*lo/1140)+'%'; link.style.height=(100*(hi-lo)/1140)+'%';
     })
   }
   frame.classList.toggle('open',hot)
 }
 function update(){
  raf=0;if(gone)return;
  const offset=stageTop-journey.getBoundingClientRect().top;
  progress=clamp(offset/span,0,1);
  // Przy przewijaniu wstecz te same wartości odsłaniają pierwszy napis.
  const ease=f=>{const x=clamp(f,0,1);return x*x*(3-2*x)};
  const entry=reduced?1:window.innerWidth<=880?ease((offset/window.innerHeight+.92)/.52):ease((offset/window.innerHeight+.57)/.57);
  const reveal=reduced?(progress>=.4?1:0):ease((progress-.29)/.22);
  intro.style.setProperty('--intro',entry.toFixed(4));
  intro.style.setProperty('--swap',reveal.toFixed(4));
  intro.style.setProperty('--line1',(reduced?entry:ease(entry*1.35)).toFixed(4));
  intro.style.setProperty('--line2',(reduced?entry:ease((entry-.21)*1.3)).toFixed(4));
  if(narration.dataset.show!==String(reveal>=.5)){
    narration.dataset.show=String(reveal>=.5);
    narration.textContent=reveal>=.5?'Wybierz piętro na wizualizacji lub z listy, żeby zobaczyć układ mieszkań.':'Przewiń w dół, żeby obejrzeć budynek i rozsunąć piętra.';
  }
  // Początek i koniec mają krótki odcinek postoju.
  const u=clamp((progress-.02)/.89,0,1);
  const pos=reduced?(u<.44?0:35):(u<=.44?16*u/.44:16+19*(u-.44)/.56);
  paint(pos);
  meter.style.transform='scaleX('+u+')';
  const state=u>=.997?2:u<.44?0:1;
  if(caption.dataset.step!==String(state)){
    caption.dataset.step=state;
    caption.textContent=['01  /  Widok budynku','02  /  Rozsuwanie pięter','03  /  Wybierz poziom'][state];
    jump.innerHTML=state===2?icon('reset')+'Od początku':'Pokaż piętra'+icon('down')
  }
 }
 function queue(){if(!gone&&!raf)raf=requestAnimationFrame(update)}
 function resize(){
  stageTop=Math.min($('#head').offsetHeight,window.innerHeight-stage.offsetHeight);
  stage.style.top=stageTop+'px';
  span=Math.max(1,journey.offsetHeight-stage.offsetHeight);
  queue()
 }
 function seek(to,smooth=true){
  resize();
  const top=window.scrollY+journey.getBoundingClientRect().top-stageTop+span*to;
  window.scrollTo({top,behavior:smooth&&!reduced?'smooth':'instant'});
  queue()
 }
 jump.onclick=()=>seek(progress>=.907?0:.93);
 function highlight(k){
   for(const a of $$('[data-lvl]'))a.classList.toggle('selected',a.dataset.lvl===k)
 }
 for(const a of $$('[data-lvl]')){
   a.onmouseenter=a.onfocus=()=>highlight(a.dataset.lvl);
   a.onmouseleave=a.onblur=()=>highlight(null)
 }
 const obs=new IntersectionObserver(events=>{if(events.some(e=>e.isIntersecting)){warm();obs.disconnect()}},{rootMargin:'500px'});
 obs.observe(journey);
 const ro=new ResizeObserver(resize);ro.observe(stage);ro.observe(journey);
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',resize,{passive:true});
 addEventListener('pageshow',resize);resize();load(0);
 return {seek,dispose(){
  gone=true;obs.disconnect();ro.disconnect();cancelAnimationFrame(raf);
  removeEventListener('scroll',queue);removeEventListener('resize',resize);removeEventListener('pageshow',resize);
  for(const im of frames)if(im)im.onload=im.onerror=null;
  frames.length=0;ready.clear();order.clear()
 }}
}
