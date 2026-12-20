'use strict';
// Dokumentacja i zakres w STANDARD.md. Współrzędne punktów z narzędzia standard.py.
function broszura(inline=false){
 const cards=[
  {file:'sciana',tab:'Ściana',label:'Ściana zewnętrzna',code:'Sz1a',title:['Ciepło zostaje','w domu'],qty:'20',unit:'cm',metric:'styropianu na 18 cm muru',
   body:'Pod ciemną płytką klinkierową projekt przewiduje ocieplenie o 2 cm grubsze od muru. Zimą ogranicza ono ucieczkę ciepła przez ścianę mieszkania.',
   alt:'Rozsunięte warstwy ściany. Za płytką widać jasną izolację, bloczki silikatowe i tynk.',
   pins:[[719,549,1,285,'Styropian'],[194,669,0,842,'Klinkier']],
   group:'Od wnętrza do elewacji',ref:'PT.17 · Sz1a  /  PT.08 · przekroje A–A i B–B',
   list:[['Tynk gipsowy','1,5 cm'],['Bloczki silikatowe','18 cm'],['Płyty styropianowe','20 cm',1],['Ciemna płytka klinkierowa','1 cm']],
   note:'Pokazany przekrój dotyczy ściany Sz1a. W innych częściach elewacji projekt przewiduje również ocieplenie wełną mineralną.'},
  {file:'dach',tab:'Dach',label:'Dach skośny',code:'D1',title:['Zimą cieplej.','Latem chłodniej'],qty:'27',unit:'cm',metric:'wełny w dwóch warstwach',
   body:'Między krokwiami zaprojektowano 22 cm miękkiej wełny, a nad nimi 5 cm twardej. Zimą taki układ ogranicza ucieczkę ciepła, a latem spowalnia nagrzewanie poddasza.',
   alt:'Przekrój dachu skośnego z grafitową blachą na rąbek stojący. Miękka wełna wypełnia przestrzeń między krokwiami, nad nimi leży twarda warstwa.',
   pins:[[355,761,0,950,'22 cm wełny'],[919,446,1,290,'5 cm wełny']],
   group:'Od poddasza do pokrycia',ref:'PT.17 · D1  /  PT.20 · detal 2  /  PT.07 · dach',
   list:[['Gładź i płyta gipsowo-kartonowa','0,5 + 1,5 cm'],['Przestrzeń na podkonstrukcję','4 cm'],['Membrana paroszczelna','0,2 cm'],['Miękka wełna między krokwiami','22 cm',1],['Twarda wełna nad krokwiami','5 cm',1],['Wiatroizolacja','0,2 cm'],['Przestrzeń na podkonstrukcję','4 + 4 cm'],['Pokrycie w wizualizacji','Blacha na rąbek stojący']],
   note:'Suma 27 cm dotyczy dwóch warstw wełny w połaci D1. Projekt przewiduje też inne przekroje dachu.'},
  {file:'balkon',tab:'Balkon',label:'Połączenie balkonu',code:'1b',title:['Mniej strat','przy balkonie'],qty:'80',unit:'mm',metric:'przekładki termicznej',
   body:'Betonowa płyta balkonu może odprowadzać ciepło z mieszkania. W miejscu połączenia ze stropem projekt przewiduje łącznik z izolacją, który ogranicza ten efekt.',
   alt:'Rozsunięte płyty balkonu i stropu. Pomarańczowa przekładka znajduje się między balkonem a wnętrzem.',
   pins:[[742,612,1,790,'Przekładka'],[149,677,0,870,'Balkon']],
   group:'Na styku z elewacją',ref:'PT.19 · detal 1b  /  PT.08, PT.09 i PT.10 · przekroje',
   list:[['Grubość przekładki','80 mm',1],['Wysokość łącznika','160 mm'],['Płyta balkonowa','Prefabrykowana'],['Wykończenie płyty','Gres 30 × 30 cm']],
   note:'Pomarańczowy kolor wskazuje miejsce izolacji. Położenie prętów jest schematyczne. Docelową geometrię płyty projektant uzależnia od wybranego łącznika.'},
  {file:'strop',tab:'Strop',label:'Strop nad garażem',code:'P2b',title:['Cieplej','pod stopami'],qty:'13',unit:'cm',metric:'wełny nad garażem',
   body:'Pod posadzką mieszkania i na suficie garażu zaprojektowano wełnę mineralną. Gdy w garażu jest chłodniej, obie warstwy ograniczają wychładzanie podłogi.',
   alt:'Warstwy stropu nad garażem. Wełna jest widoczna poniżej i powyżej żelbetowej płyty.',
   pins:[[182,777,0,940,'8 cm wełny'],[905,507,1,327,'5 cm wełny']],
   group:'Od garażu do mieszkania',ref:'PT.17 · P2b  /  PT.21 · detal 3  /  PT.09 · przekrój C–C',
   list:[['Tynk wewnętrzny','0,5 cm'],['Twarda wełna od strony garażu','8 cm',1],['Płyta żelbetowa','25 cm'],['Membrana przeciwwilgociowa','0,2 cm'],['Twarda wełna pod posadzką','5 cm',1],['Folia PE','0,2 cm'],['Wylewka cementowa','5 cm'],['Wykończenie','2 cm']],
   note:'Ilustracja pokazuje przekrój P2b. Drewniana posadzka jest przykładowym wykończeniem.'},
  {file:'okno',tab:'Okna',label:'Akustyka okien',code:'O1–O7',title:['Mniej ulicy.','Więcej ciszy'],qty:'≥30',unit:'dB',metric:'izolacyjność okna R<sub>A2</sub>',
   body:'Wskaźnik R<sub>A2</sub> pozwala porównać, jak okna tłumią m.in. dźwięki ruchu ulicznego. Dla typów O1–O7 projekt wymaga przynajmniej 30 dB.',
   alt:'Okno O2 z antracytową ramą w przekroju ściany z klinkierem. Widok od strony elewacji.',
   pins:[[758,450,0,435,'Szkło'],[313,543,1,595,'Rama PVC']],
   group:'Okna elewacyjne',ref:'PT.15 · zestawienie stolarki okiennej O1–O7',
   list:[['Wskaźnik R<sub>A2</sub> okna','min. 30 dB',1],['Profile','PVC'],['Kolor od zewnątrz','Antracyt'],['Kolor od wnętrza','Biały'],['Funkcja skrzydeł','Mikrowentylacja']],
   note:'30 dB to wymaganie dla okna. Poziom dźwięku w pokoju zależy również od montażu, pozostałych części elewacji i otoczenia budynku.'}
 ];
 const fmt=i=>String(i+1).padStart(2,'0');
 const manifest=window.detale3D||{};
 const fileAt=(i,n)=>{
   const id=cards[i].file;
   const rev=id==='dach'?'?v=rabek1':(id==='sciana'||id==='balkon')?'?v=warstwy2':'';
   return 'media/standard/'+id+(manifest[id]?'/'+String(n).padStart(2,'0'):'')+'.webp'+rev
 };
 function plate(c,i){
  const pair=manifest[c.file];
  if(pair)c.pins.forEach((v,n)=>{v[0]=pair[n][0];v[1]=pair[n][1]});
  const marks=c.pins.map(([x,y,r,d,text])=>{
    const stop=r?1510:50, elbow=r?1320:240;
    return `<svg aria-hidden="true" class="specWire" viewBox="0 0 1560 1080">
      <path pathLength="1" d="M${x+180} ${y+40} L${elbow} ${d} H${stop}"/>
      <circle cx="${x+180}" cy="${y+40}" r="13"/>
     </svg><span aria-hidden="true" class="specPin ${r?'toRight':'toLeft'}" style="top:${d/10.8}%">${text}</span>`
  }).join('');
  return `<figure class="specPlate">
   <img src="${fileAt(i,0)}" width="1440" height="1200" alt="${c.alt}" draggable="false" loading="${inline?'lazy':'eager'}" fetchpriority="${!inline&&i===0?'high':'auto'}">
   ${marks}
  </figure>`;
 }
 function card(c,i){
  return `<article class="specCard" data-part="${i}" aria-labelledby="specTitle${i}" style="visibility:${i?'hidden':'visible'}">
   <div class="specWords">
    <div class="specKind">${c.label}<span></span>${c.code}</div>
    <h2 id="specTitle${i}">${c.title[0]} <br><span class="specEnd">${c.title[1]}<i></i></span></h2>
    <div class="specStat"><strong>${c.qty} <small>${c.unit}</small></strong><span>${c.metric}</span></div>
    <button class="specRead" aria-haspopup="dialog" data-fact="${i}"><span>${icon('plus')}</span>Sprawdź szczegóły</button>
   </div>
   ${plate(c,i)}
  </article>`
 }
 const markup=`<section id="standard" class="specStory" aria-label="Broszura inwestycji">
  <div class="specStage">
   <div class="specTop">
    ${inline?'<h2 class="specH">Standard inwestycji</h2>':'<h1 class="specH">Standard inwestycji</h1>'}
    <span class="specCounter"><b id="specNo">01</b> / 05</span>
    <button class="specStartOver" aria-label="Wróć do początku prezentacji standardu" title="Od początku">${icon('reset')} <span>Od początku</span></button>
    <a href="#wybor">Wybierz mieszkanie ${icon('go')}</a>
   </div>
   <div class="specDeck">${cards.map(card).join('')}</div>
   <div class="specRail">
    <div class="specSteps" role="group" aria-label="Przejdź do rozdziału">
     ${cards.map((c,i)=>`<button data-index="${i}" aria-label="${fmt(i)}. ${c.label}" aria-current="${i===0?'step':'false'}"><span>${fmt(i)}</span>${c.tab}</button>`).join('')}
    </div>
    <button class="specMore"><span>Przewiń w dół</span>${icon('down')}</button>
   </div>
  </div>
  <div class="specSpace" aria-hidden="true"></div>
 </section>
 <dialog id="specFacts" aria-labelledby="specName"><form method="dialog"><button class="specClose round" aria-label="Zamknij szczegóły" autofocus>${icon('close')}</button></form><div class="specSheet"></div></dialog>`;
 if(inline)main.insertAdjacentHTML('beforeend',markup);else main.innerHTML=markup;
 const story=$('.specStory'),stage=$('.specStage'),space=$('.specSpace'),leaf=$$('.specCard'),
       steps=$$('.specSteps button'),more=$('.specMore'),dlg=$('#specFacts'),head=$('#head'),
       reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const limit=x=>Math.min(1,Math.max(0,x));
 let current=-1,raf=0,ended=false,unit=1,top=0,opened=false,low=false;
 function facts(i){
   const c=cards[i];
   $('.specSheet').innerHTML=`<p class="specKind">Karta ${fmt(i)} <span></span> ${c.code}</p>
    <h2 id="specName">${c.label}</h2>
    <p class="specReason">${c.body}</p>
    <p class="specGroup">${c.group}</p>
    <dl>${c.list.map(([label,val,focus])=>`<div class="${focus?'isKey':''}"><dt>${label}</dt><dd>${val}</dd></div>`).join('')}</dl>
    <p>${c.note}</p>
    <div class="specSource"><b>Źródło w dokumentacji inwestycji</b>${c.ref}</div>
    <small>Ilustracja poglądowa. Parametry projektowe. Rzeczywiste koszty ogrzewania zależą m.in. od użytkowania mieszkania i cen energii.</small>`;
   dlg.showModal();dlg.scrollTop=0
 }
 $$('.specRead').forEach((a,i)=>a.onclick=()=>facts(i));
 dlg.onclick=e=>{
  if(e.target!==dlg)return;
  const r=dlg.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
 };
 // Płynna zmiana pozycji kamery i geometrii jest zapisana w 20 ujęciach 3D.
 // Trzymamy w pamięci przede wszystkim bieżący rozdział.
 const imageNodes=leaf.map(el=>el.querySelector('img')),cache=new Map(),pending=new Map(),broken=new Set();
 let want=[],keyframe=-1,flight=0,visual=null,lastTime=0;
 const ease=x=>{x=limit(x);return x*x*(3-2*x)};
 function pump(){
   if(ended)return;
   while(want.length&&pending.size<4){
     const n=want.shift();
     if(cache.has(n)||pending.has(n)||broken.has(n))continue;
     const img=new Image();
     pending.set(n,img);img.decoding='async';
     const ready=()=>{
       pending.delete(n);if(ended)return;
       cache.set(n,img);
       if(cache.size>27){
         for(const id of cache.keys())if(Math.floor(id/20)!==current){cache.delete(id);break}
       }
       if(Math.floor(n/20)===current)schedule();
       pump()
     };
     // Poczekaj na dekodowanie obrazu, zanim zastąpi bieżącą klatkę.
     img.onload=()=>img.decode?img.decode().then(ready,ready):ready();
     img.onerror=()=>{pending.delete(n);broken.add(n);pump()};
     img.src=fileAt(Math.floor(n/20),n%20)
   }
 }
 function paint(i,n){
   const el=imageNodes[i],base=20*i;
   if(!manifest[cards[i].file])return;
   if(keyframe!==base+n){
     keyframe=base+n;
     const ids=Array.from({length:20},(_,j)=>j).sort((a,b)=>Math.abs(a-n)-Math.abs(b-n));
     want=(reduce.matches?[n]:ids).map(j=>base+j);
     if(!reduce.matches&&i<4&&n>13&&manifest[cards[i+1].file])want.push(base+20,base+21,base+22);
     if(!reduce.matches&&i>0&&n<6&&manifest[cards[i-1].file])want.push(base-1,base-2,base-3);
     pump()
   }
   let pick=-1;
   for(let j=0;j<20;j++){
     if(cache.has(base+j)&&(pick<0||Math.abs(j-n)<Math.abs(pick-n)))pick=j
   }
   if(pick>=0&&el.dataset.pose!==String(pick)){
     el.src=cache.get(base+pick).src;el.dataset.pose=String(pick)
   }
 }
 function update(time){
   raf=0;if(ended)return;
   const box=story.getBoundingClientRect(),offset=top-box.top;
   // Górna krawędź broszury jest wspólnym zerem na stronie głównej i w zakładce.
   const aim=Math.min(5,Math.max(0,offset/unit));
   if(inline&&offset<-1.35*innerHeight){visual=0;lastTime=0;return}
   const stamp=time||performance.now();
   const dt=lastTime?Math.min(60,Math.max(9,stamp-lastTime)):16;
   lastTime=stamp;
   if(visual===null||reduce.matches||low||flight||Math.abs(aim-visual)>1.1)visual=aim;
   const delta=aim-visual;
   if(Math.abs(delta)>.00025){
     const dist=Math.min(Math.abs(delta)*(1-Math.exp(-dt/128)),dt/1240);
     visual+=Math.sign(delta)*dist;
     schedule()
   }else visual=aim;
   let q=visual;
   if(low){
     const mid=(innerHeight+top)/2;
     let dist=Infinity;
     leaf.forEach((card,i)=>{
       const r=card.getBoundingClientRect(),delta=Math.abs(.5*(r.top+r.bottom)-mid);
       if(delta<dist){dist=delta;q=i+limit((mid-r.top)/r.height)*.99}
     })
   }
   const index=Math.min(4,Math.floor(q)),local=q-index;
   const t=limit((local-.105)/.59),f=reduce.matches?(t>=.48?1:0):.55*t+.45*ease(t);
   const reveal=reduce.matches?f:ease((local-.68)/.115);
   const intro=inline?ease((offset/innerHeight+.72)/.70):1;
   const alpha=reduce.matches?1:intro;
   const isOpen=f>=.5;
   if(current!==index){
    current=index;
    $('#specNo').textContent=fmt(current);
    steps.forEach((step,i)=>step.setAttribute('aria-current',i===current?'step':'false'));
    leaf.forEach((card,i)=>{
      const show=i===current;
      card.inert=!low&&!show;
      card.style.visibility=low||show?'visible':'hidden';
      card.classList.toggle('specOn',show)
    });
   }
   if(more.dataset.at!==String(index)||opened!==isOpen){
    opened=isOpen;more.dataset.at=String(index);
    const label=opened?'Złóż model':'Rozłóż model';
    more.innerHTML='<span>'+label+'</span>'+icon(opened?'up':'down');
    more.setAttribute('aria-label',label);
    more.setAttribute('aria-pressed',String(opened))
   }
   paint(index,Math.round(19*f));
   const active=leaf[index];
   const aligned=!manifest[cards[index].file]||imageNodes[index].dataset.pose==='19';
   active.style.setProperty('--pin',aligned?reveal.toFixed(4):'0');
   stage.style.setProperty('--intro-view',alpha.toFixed(4));
   active.style.setProperty('--burn',f.toFixed(4));
   story.style.setProperty('--step',String(index));
   story.style.setProperty('--through',(.05+.95*local).toFixed(4))
 }
 function schedule(){if(!ended&&!raf)raf=requestAnimationFrame(update)}
 function resize(){
   if(ended)return;
   top=head.offsetHeight;
   story.style.setProperty('--sh',top+'px');
   story.classList.remove('inFlow');
   low=stage.offsetHeight>innerHeight-top+4;
   story.classList.toggle('inFlow',low);
   unit=Math.max(1,space.offsetHeight/5);
   current=-1;keyframe=-1;visual=null;schedule()
 }
 function cancelFlight(){
   if(flight)cancelAnimationFrame(flight);
   flight=0
 }
 function go(i,part=i===0?0:.085){
   cancelFlight();
   const el=low?leaf[i]:story,from=window.scrollY;
   const y=Math.max(0,from+el.getBoundingClientRect().top-top+(low?part*el.offsetHeight-(innerHeight-top)/2:(i+part)*unit));
   if(reduce.matches||low||i!==current||Math.abs(y-from)<3){
     visual=null;window.scrollTo({top:y,behavior:'instant'});schedule();return
   }
   // Ruch na przyciskach można przerwać w dowolnym miejscu kółkiem lub dotykiem.
   const duration=Math.max(480,Math.min(1680,Math.abs(y-from)/unit*2010));
   let start=null;
   function travel(now){
     if(ended)return;
     if(start===null)start=now;
     const p=limit((now-start)/duration);
     window.scrollTo({top:from+(y-from)*ease(p),behavior:'instant'});
     flight=p<1?requestAnimationFrame(travel):0;
     if(!flight)visual=null;
     schedule()
   }
   flight=requestAnimationFrame(travel)
 }
 steps.forEach((s,i)=>s.onclick=()=>go(i));
 more.onclick=()=>go(current,opened?(current===0?0:.075):.85);
 $('.specStartOver').onclick=()=>go(0,0);
 const keys=e=>{
   if(dlg.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   const rect=story.getBoundingClientRect();
   if(rect.top>innerHeight*.35||rect.bottom<innerHeight*.35)return;
   if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))cancelFlight();
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    const idx=Math.max(0,Math.min(4,current+(e.key==='ArrowRight'?1:-1)));
    e.preventDefault();steps[idx].focus({preventScroll:true});go(idx)
   }
 };
 const observer=new ResizeObserver(resize);observer.observe(head);
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',resize,{passive:true});
 addEventListener('wheel',cancelFlight,{passive:true});addEventListener('touchstart',cancelFlight,{passive:true});
 addEventListener('pointerdown',cancelFlight,{passive:true});addEventListener('keydown',keys);
 reduce.addEventListener('change',resize);
 resize();update();document.fonts?.ready.then(resize);
 return ()=>{
   ended=true;observer.disconnect();cancelAnimationFrame(raf);cancelFlight();
   removeEventListener('scroll',schedule);removeEventListener('resize',resize);
   removeEventListener('wheel',cancelFlight);removeEventListener('touchstart',cancelFlight);
   removeEventListener('pointerdown',cancelFlight);removeEventListener('keydown',keys);reduce.removeEventListener('change',resize);
   for(const im of pending.values())im.onload=im.onerror=null;
   pending.clear();cache.clear();want=[];
   if(dlg.open)dlg.close()
 }
}
