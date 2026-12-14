'use strict';
const $=q=>document.querySelector(q), play=$('#play'), dialog=$('#dialog'), tools=$('#tools');
const T=Noche,test=location.hash==='#ensayo'||new URLSearchParams(location.search).has('ensayo');
const rehearsal=new URLSearchParams(location.search).get('escena');
const ensayos={
 mascara:{x:-1.07,y:0,z:-3.86,yaw:Math.PI/2,angle:-Math.PI/2,pitch:.16},
 plano:T.estudio,coches:T.coches,
 entrada:{x:3.16,y:0,z:-2.42,yaw:3.26,angle:.118,pitch:.18},
 puerta:{x:2.44,y:0,z:-3.84,yaw:-Math.PI/2,angle:Math.PI/2,pitch:.155},
 libros:{x:.24,y:0,z:-1.19,yaw:-.31,angle:2.86,pitch:.42},
 cuadros:{x:.85,y:0,z:-.12,yaw:-1.38,angle:1.75,pitch:.16},
 balcon:Palomar.punto,disco:T.disco,estudio:T.estudio,pasillo:T.pasillo,
 espejos:{x:1.08,y:.905,z:-2.18,yaw:-1.19,angle:1.51,pitch:.47},
 redondo:{x:-.924,y:0,z:-3.32,yaw:.053,angle:Math.PI,pitch:.166}
};
const ensayoCarta=test&&rehearsal==='carta';
const scenePreview=test&&(ensayoCarta||rehearsal==='mirada'||Object.hasOwn(ensayos,rehearsal));
const clave='platon-reyes-v6'+(test?'-ensayo':'');

const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const fresh=()=>({page:'intro',completed:false,roam:false,stage:'ribbon'});
let g=fresh(),hasSave=false,scene='cover',timer,resizeWorld,cleanup,delay,advancing=false;
if(!scenePreview)try{const old=JSON.parse(localStorage.getItem(clave));if(old&&old.page){g=old;hasSave=true}}catch(e){}
// El ensayo del balcón recuerda la victoria sin alterar la partida real.
const claveBalcon=clave+'-balcon';
function save(){
  if(scenePreview){
    if(rehearsal==='balcon'&&g.mensajera)try{localStorage.setItem(claveBalcon,'1')}catch{}
    return
  }
  hasSave=true;try{localStorage.setItem(clave,JSON.stringify(g))}catch{}
}
const svgs={
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 disc:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><path d="M5 12a7 7 0 0 1 7-7m7 7a7 7 0 0 1-7 7"/>',
 play:'<path fill="currentColor" stroke="none" d="M6 4Q6 2 8 3L22 11Q23 12 22 13L8 21Q6 22 6 20Z"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
 paw:'<g fill="currentColor" stroke="none"><ellipse cx="4.3" cy="10" rx="2.35" ry="3.1" transform="rotate(-23 4 10)"/><ellipse cx="9.3" cy="5.8" rx="2.4" ry="3.35" transform="rotate(-10 9 6)"/><ellipse cx="15.3" cy="5.9" rx="2.4" ry="3.35" transform="rotate(10 15 6)"/><ellipse cx="20" cy="10.7" rx="2.3" ry="3.2" transform="rotate(24 20 11)"/><path d="M12 10.1c-3.1 0-5.3 3.2-7.1 6-1.6 2.8-.2 5.2 2.4 5.2 2 0 2.9-1 4.8-1 1.8 0 3 1 4.8 1 2.8 0 4.1-2.8 2.5-5.2-1.9-2.8-4-6-7.4-6Z"/></g>',
 help:'<path d="M8.2 15c-.8-2.1-3.1-2.9-3.1-6.2A6.9 6.9 0 0 1 19 9c0 3.2-2.2 4.1-3.1 6zM9 18h6m-5 3h4"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>', close:'<path d="M5 5l14 14m0-14L5 19"/>',
 undo:'<path d="M8 5 3 10l5 5M3 10h11a6 6 0 0 1 0 12h-2"/>',
 reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 page:'<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6"/>',
 sparkle:'<path fill="currentColor" stroke="none" d="M12 0C11 9 10 10 0 12c10 1.5 11 3 12 12 1-9 2.5-10.5 12-12C14.5 10 13 9 12 0"/>',
 eye:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 hand:'<path d="M8 13V4a1.6 1.6 0 0 1 3.2 0v7-2a1.6 1.6 0 0 1 3.2 0v3-2a1.6 1.6 0 0 1 3.2 0v3-1a1.6 1.6 0 0 1 3.2 0v4c0 4-2 6-6 6h-3c-3 0-4-2-5-3l-4-6q1-3 3-1l2.2 2z"/>',
 down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
};
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svgs[k]}</svg>`;
const btn=(a,t,c='primary',i='')=>`<button type="button" class="${c}" data-a="${a}">${i?ico(i):''}${t}</button>`;
const circle=(a,i,t)=>`<button type="button" class="circle" aria-label="${t}" title="${t}" data-a="${a}">${ico(i)}</button>`;
const crown=`<svg class="crown" viewBox="0 0 110 50" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path d="M34 34 29 15l14 9L55 7l12 17 14-9-5 19Q55 30 34 34ZM35 40q20-3.5 40 0"/><g fill="currentColor" stroke="none"><circle cx="28" cy="13" r="3"/><circle cx="82" cy="13" r="3"/><path d="M55 0l2 5 5 2-5 2-2 6-2-6-5-2 5-2zM11 20l1.8 6L18 28l-5.2 1.8L11 36l-2-6-5-2 5-2zM99 18l1.8 6 5.2 2-5.2 1.8L99 34l-2-6-5-2 5-2zM55 18l3 5-3 5-3-5Z"/></g></svg>`;
const ribbon=`<svg viewBox="0 0 296 36" class="ornament" aria-hidden="true"><path d="M1 22C54-5 68 39 115 24S153 12 144 15C135 18 123 31 130 33S152 16 145 9 119-1 124 11 167 30 172 14 150 5 152 14 170 39 173 30 160 14 157 19C183 37 211 11 242 16S273 26 295 19" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M73 15l1.4 6 6 2-6 1-1.4 6-2-6-6-1 6-2zM226 9l2 6 5 1-5 2-2 6-2-6-6-2 6-1z" fill="currentColor"/></svg>`;

// La banda sonora se sintetiza en el propio dispositivo.
let audio,master,sound=true,tick=0;
try{sound=localStorage.getItem('platonaudio')!=='0'}catch(e){}
function init(){
  if(!sound)return;
  try{
    if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.5;master.connect(audio.destination)}
    if(audio.state==='suspended')audio.resume().catch(()=>{});
  }catch(e){sound=false}
}
function tone(note,len=.8,vol=.09,lag=0,type='sine'){
  if(!audio||!sound||document.hidden)return;
  const o=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime+lag;
  o.type=type;o.frequency.value=440*2**((note-69)/12);
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(vol,now+.017);
  gain.gain.exponentialRampToValueAtTime(.0001,now+len);o.connect(gain);gain.connect(master);o.start(now);o.stop(now+len+.02)
}
function purr(){
  if(!audio||!sound)return;
  const n=audio.sampleRate,b=audio.createBuffer(1,Math.floor(n*1.65),n),a=b.getChannelData(0);
  let u=0;
  for(let i=0;i<a.length;i++){let t=i/n;u=u*.93+(Math.random()-.5)*.07;a[i]=Math.sin(Math.PI*i/a.length)*(.45+.45*Math.sin(2*Math.PI*24*t+Math.sin(7*t)))*(.17*Math.sin(2*Math.PI*75*t)+u)}
  let s=audio.createBufferSource();s.buffer=b;s.connect(master);s.start();
}
function chord(full=false){(full?[48,55,60,64,67,72,76,79,84]:[64,69,71,76]).forEach((n,j)=>tone(n,2.4,.15,j*(full?.21:.12)))}
setInterval(()=>{
 if(!audio||!sound||document.hidden||document.body.classList.contains('mirada')||['carta','pads','found','vinyl','author','folio','vision','premio','mascara'].includes(scene)||performance.now()<quietUntil||scene==='intro')return;
 const bars=[[50,57,62,64,69,66,64,57],[47,54,59,62,66,69,62,54],[43,50,59,62,69,71,66,62],[45,52,59,61,64,69,61,52]];
 const note=bars[Math.floor(tick/8)%4][tick%8];if(tick%8!==7)tone(note,2.45,tick%8===0?.066:.044);tick++;
},630);
document.addEventListener('visibilitychange',()=>{if(document.hidden)sampler?.halt();if(audio&&document.hidden)audio.suspend().catch(()=>{});else if(audio)init()});

// Polvo dorado, destellos y respuesta táctil
const dust=$('#dust'),ctx=dust.getContext('2d');let motes=[],w,h,prev=0;
function resize(){w=innerWidth;h=innerHeight;const d=Math.min(2,devicePixelRatio||1);dust.width=w*d;dust.height=h*d;ctx.setTransform(d,0,0,d,0,0);if(resizeWorld)resizeWorld()}
addEventListener('resize',resize);resize();
const glints=Array.from({length:42},(_,i)=>[Math.random(),Math.random(),Math.random()*3+1,i*5]);
function sparks(x,y,n=15){
 if(!motion)return;
 for(let i=0;i<n;i++){let a=Math.random()*6.28,r=Math.random()*3+.6;motes.push({x,y,vx:r*Math.cos(a),vy:r*Math.sin(a)-1,l:1,r:Math.random()*2.9+1})}
}
function draw(t){
 requestAnimationFrame(draw);if(!motion||t-prev<31)return;const dt=Math.min(2,(t-prev)/32);prev=t;ctx.clearRect(0,0,w,h);
 ctx.fillStyle='#ffda91';
 if(scene!=='intro'&&scene!=='carta') for(const [x,y,s,k]of glints){
   ctx.globalAlpha=(.4+.34*Math.sin(k+t*.0015))*(scene==='cover'?1:.58);
   ctx.beginPath();ctx.arc(w*x+Math.sin(k+t*.00031)*16,(h*(1+y)-t*s*.004%h)%h,s*.44,0,6.3);ctx.fill()
 }
 motes=motes.filter(o=>o.l>0);
 for(const o of motes){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=.06*dt;o.l-=.025*dt;ctx.globalAlpha=Math.max(0,o.l);ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,6.3);ctx.fill()}
 ctx.globalAlpha=1
}
if(motion)requestAnimationFrame(draw);
function toast(t,ms=3200){let l=$('#live');clearTimeout(timer);l.textContent=t;l.className='show';timer=setTimeout(()=>l.className='',ms)}
function modal(title,content,items=btn('close','Seguir')){
  sampler?.halt();
  dialog.innerHTML=`<button class="close" data-a="close" aria-label="Cerrar">${ico('close')}</button><h2 id="modalHeading">${title}</h2>${content}<div class="actions">${items}</div>`;
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function toolBar(){
 tools.innerHTML=circle('audio',sound?'sound':'mute',sound?'Silenciar':'Activar sonido')+(scene==='cover'&&document.documentElement.requestFullscreen?circle('full','full',document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa'):scene!=='cover'&&scene!=='room'&&scene!=='carta'?circle('menu','menu','Menú de la partida'):'')
}
function go(name){
 Surco.stop();
 if(name!=='cover'&&name!=='room'&&name!=='carta')Surco.warm();
 clearTimeout(echo);clearTimeout(afterHint);
 if(g.stage==='found'&&['explore','vinyl','author','found','folio','balcon','vision'].includes(name))T.prepare(g);
 if(name==='author')g.dante=true;
 clearTimeout(delay);if(cleanup)cleanup(name);cleanup=resizeWorld=null;advancing=false;
 if(dialog.open)dialog.close();$('#live').className='';
 scene=name;
 document.title=(name==='carta'?'Una carta de Oriente':'El teorema de Platón')+' · Noche de Reyes';

 if(name!=='cover'&&name!=='room'&&name!=='carta'){g.page=['premio','mascara'].includes(name)?'explore':name;g.completed=name==='ending';save()}
 toolBar();
 const screens={carta,cover,intro,explore,premio,balcon,vision,mascara,found,vinyl,author,folio,tray,pads,ending,room};
 screens[name]();
}

// Leer la carta no crea una partida ni modifica la que se está retomando.
const claveCarta=clave+'-carta';
function primeraVisita(){
 if(test)return ensayoCarta;
 if(hasSave)return false;
 try{return !localStorage.getItem(claveCarta)}catch{return true}
}
function carta(){
 cleanup=Carta.abrir(()=>{
   if(!test)try{localStorage.setItem(claveCarta,'1')}catch{}
   go('cover')
 })
}
function cover(){
  play.innerHTML=`<section class="cover fill"><div id="immersive"></div><div class="coverShade"></div>
  ${test?`<div class="rehearse">${btn('gallery','Ver salón','mini','eye')}</div>`:''}
  <div class="heroCopy">${crown}<div class="kicker">Noche de Reyes</div>
  <h1><span>El teorema</span><span><i>de</i> Platón</span></h1>${ribbon}
  ${btn('start',scenePreview&&!ensayoCarta?'Ver la escena':hasSave?(g.completed?'Volver al final':'Continuar'):'Comenzar la aventura','primary','paw')}
  ${hasSave?btn('restart','Nueva partida','text'):''}</div>
  <button id="pet" data-a="pet" aria-label="Acariciar a Platón"></button></section>`;
  cleanup=Casa.start('menu')
}
function explore(){
 const jump='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"><path d="M5 25C8 8 19 3 26 15m-8 0h8V7M3 28h7m11-8h8"/></svg>';
 const miaow='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16 4 5 11 10Q16 8 21 10L28 5V16C32 31 0 31 4 16Z"/><path d="M9 16v2m14-2v2m-9 2 2 1 2-1M2 19l6 1m-6 4 6-2m22-3-6 1m6 4-6-2"/></svg>';
 nearbyScrap=null;nearStation=undefined;
 play.innerHTML=`<section class="motor fill"><div id="immersive"></div><div id="orbit"></div>
 <div id="quest" aria-live="polite"></div><div id="banner3"></div>
 <div id="field" role="status"></div>
 <div class="topLeft"><button class="circle" id="over" aria-label="Ver la casa desde arriba">${ico('eye')}</button><button class="circle" id="runHelp" aria-label="Controles">?</button></div>
 <div id="joy" role="application" aria-label="Mando para mover a Platón"><i></i><i></i><i></i><i></i><div id="knob">${ico('paw')}</div></div>
 <div class="moves"><button id="miaow">${miaow}<span>Miau</span></button><button id="leap">${jump}<span>Salto</span></button></div>
 <div class="kb">WASD · Mover &nbsp; / &nbsp; Espacio · Saltar &nbsp; / &nbsp; M · Maullar &nbsp; / &nbsp; Arrastra para girar</div></section>`;
 drawHUD();cleanup=Casa.start('play',0,scenePreview&&rehearsal==='plano')
}
const textbtn=(a,t)=>btn(a,t,'text');
let film=0,quietUntil=0,wrong=false,afterHint=0,echo=0;
function chime(count,lag=0){
 for(let i=0;i<count;i++){
  const t=lag+i*.39,n=83+i*5;
  tone(n,1.05,.23,t);tone(n+12,.44,.038,t+.018);tone(n+19,.31,.017,t+.005)
 }
}
function intro(){
 play.innerHTML=`<section class="film fill"><div id="immersive"></div><div class="scan"></div>
 <div class="rec"><i></i> SALÓN · 6 ENE</div>
 <div class="foot"><p id="subtitle">Dejamos la primera pista en la mesa del salón.</p>${textbtn('begin','Saltar escena')}</div></section>`;
 film=0;cleanup=Casa.start('intro')
}
function introStep(dt){
 film+=dt;
 const t=film<3?'Dejamos la primera pista en la mesa del salón.':'Le atamos dos cascabeles. Gran idea, teniendo gato.';
 if($('#subtitle').textContent!==t)$('#subtitle').textContent=t;
 if(film>6.75&&!advancing){advancing=true;queueMicrotask(()=>{if(scene==='intro')go('explore')})}
 return film
}
function drawHUD(){
 const p=g.stage,roam=g.roam;
 const data={
  ribbon:['¿Dónde está la pista?','Lleva a Platón al lazo de la mesa baja.'],
  listen:['Solo queda el lazo','Pulsa Miau y escucha el salón.'],
  search:['Busca los dos cascabeles','Acércate a donde suenan los dos.'],
  found:['','']
 };
 const [head,tip]=data[p];
 $('#quest').innerHTML=roam?(T.atRecord(g)?'':btn('resumeHunt','Volver a la historia','mini','paw')):'<b>'+head+'</b>';
 $('#field').innerHTML=roam?'':'<div>'+tip+'</div>';
 $('#miaow').classList.toggle('call',(!roam&&p==='listen')||p==='found');
 $('#joy').classList.toggle('call',!roam&&p==='ribbon');
 $('#orbit').classList.toggle('listening',!roam&&p==='listen');
 clearTimeout(afterHint);
 if(!roam&&(p==='search'||p==='ribbon')){
   afterHint=setTimeout(()=>{
    if(scene==='explore'&&!g.roam&&g.stage===p)$('#field').innerHTML=btn('assist',p==='ribbon'?'Ir al lazo con Platón':'Seguir el doble tintineo','mini','paw')
   },p==='search'?20500:13000)
 }
}
function say(t,ms=3300){
 const field=$('#field');if(!field||g.roam)return;
 clearTimeout(echo);field.innerHTML='<div>'+t+'</div>';
 echo=setTimeout(()=>{if(scene==='explore'&&!g.roam&&$('#field')===field)drawHUD()},ms)
}
function progress(event){
 if(scene!=='explore'||g.roam||advancing||dialog.open)return;
 const next=T.next(g.stage,event);
 if(next===g.stage){
  if(g.stage==='search'&&event==='R'&&!wrong){
    wrong=true;chime(1);say('Un cascabel. Es su pelota. Prueba en la mesa redonda.',4500)
  }
  return
 }
 g.stage=next;clearTimeout(echo);Casa.stash();
 if(next==='listen'){
  sparks(w*.5,h*.48,22);tone(74,.92,.1);purr()
 }
 if(next==='search'){wrong=false;quietUntil=performance.now()+4000}
 if(next==='found'){
  T.prepare(g);Casa.openRoom();save();
  chime(2);sparks(w*.5,h*.42,36)
 }
 drawHUD()
}
function controlHelp(){
 const tips={ribbon:'Acércate al lazo que brilla junto a la mesa baja. Con llegar al borde basta.',listen:'Pulsa Miau para que suenen los cascabeles.',search:'En el rascador suena uno. Acércate a la mesa redonda, donde suenan los dos de la cinta.'};
 const msg=T.atRecord(g)?'En el salón, maúlla junto al estor, la estantería o los cuadros de la tele. Para poner el disco, sigue el pasillo hasta el estudio. Pulsa el ojo para ver la casa desde arriba.':g.roam?'Puedes explorar la casa a tu aire.':tips[g.stage];
 modal('Con Platón','<p>'+msg+'</p><p>Muévelo con el mando de la izquierda y arrastra la pantalla para mirar alrededor. Puedes saltar si te apetece.</p>',btn('close','Seguir')+(T.atRecord(g)?textbtn('guideBalcony','Ir con Platón al balcón')+textbtn('guideShelf','Ir con Platón a la estantería')+textbtn('guideDisc','Ir al tocadiscos del estudio')+textbtn('guideCars','Ir a los coches de Fórmula 1')+textbtn('guideArt','Ir con Platón a los cuadros'):'')+(!g.roam&&g.stage!=='listen'&&g.stage!=='found'?textbtn('assist','Que Platón me guíe'):''))
}
const mark=`<div class="exhibit booknote"><div class="tiny">DANTE ALIGHIERI</div>
 <h3>La divina comedia</h3><div>Abada · Edición bilingüe</div>
 <hr><b>Paraíso · Canto XV</b><div>Versos 97–99</div>
 <p>El verso de en medio nombra dos horas. En italiano, sus nombres también son números.</p>
 <p>Pon cada cascabel en su sitio en la bandeja redonda.</p>
 <div class="signed">Álvaro</div></div>`;
function showNote(){
 modal('El marcapáginas',mark,scene==='folio'?btn('book','Ir a la bandeja'):btn('close','Volver a la bandeja'))
}
let galleryView=0;
function room(){
 const names=['La estantería','El comedor','El ventanal','El parqué'];
 play.innerHTML=`<section class="scene fill gallery"><div id="immersive"></div><div class="foot">
 <div class="kicker">Ensayo · El salón</div><h2>${names[galleryView]}</h2>
 <div class="actions">${btn('cycle','Cambiar vista','mini','eye')}${btn('home','Volver','mini')}</div></div></section>`;
 cleanup=Casa.start('room',galleryView)
}
function trayHelp(){
 const extra=test?`<p>Para probarlo sin el libro, el verso 98 dice <i lang="it">«ond’ella toglie ancora e terza e nona»</i>.</p>`:'';
 modal('El verso central','<p>El marcapáginas señala el <strong>Paraíso, canto XV, versos 97–99</strong>. Busca en el texto italiano las dos palabras que indican un orden en el verso 98.</p>'+extra+'<p>Usa esos dos números tal cual. Las marcas quedan en extremos opuestos de un diámetro.</p>',btn('close','Volver a la bandeja')+textbtn('hint','Ver la solución'))
}
const bellIcon=`<svg viewBox="0 0 42 46" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="21" cy="8" r="5"/><circle cx="21" cy="26" r="16" fill="currentColor"/><path d="M5 24h32M21 31v11" stroke="#67331d"/><circle cx="21" cy="33" r="3" fill="#67331d" stroke="none"/></svg>`;
function tray(){
 const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
 const hours=roman.map((r,j)=>{
  const t=j*Math.PI/6,x=50+35.5*Math.sin(t),y=50-35.5*Math.cos(t);
  return `<button style="left:${x}%;top:${y}%" data-place="${j||12}" aria-label="Marca ${r}" aria-pressed="false"><span>${r}</span>${bellIcon}</button>`
 }).join('');
 play.innerHTML=`<section class="scene fill clock"><div id="immersive"></div>
 <div class="clockIntro"><div class="kicker">En la estantería</div><h2>La divina comedia</h2>
 <p>Abre el libro de la estantería por el pasaje del marcapáginas.</p></div>
 <div class="dial"><div class="filigree"></div><div class="pair">${bellIcon}${bellIcon}</div>${hours}</div>
 <div class="clockFoot"><p id="response" role="status">Toca en la bandeja las dos posiciones que nombra el verso central en italiano.</p><div class="actions">${btn('note','Marcapáginas','mini','page')}${btn('clue','Una pista','mini','help')}</div></div></section>`;
 const els=Array.from(document.querySelectorAll('[data-place]')),pair=$('.pair'),res=$('#response');
 let first=null,failures=0;
 function set(b,on){b.setAttribute('aria-pressed',String(on))}
 function touch(b){
  if(advancing)return;
  init();const n=Number(b.dataset.place);
  if(first===b){set(b,false);first=null;pair.className='pair';res.textContent='Elige las dos marcas del verso central.';return}
  const a=b.getBoundingClientRect();sparks(a.left+a.width/2,a.top+a.height/2,10);set(b,true);
  tone(69+n,1,.19);tone(81+n,.54,.04);
  if(!first){first=b;res.textContent='¿Y el otro cascabel?';pair.className='pair one';return}
  advancing=true;pair.className='pair two';
  if(T.pair(n,Number(first.dataset.place))){
   res.textContent='Los dos cascabeles vuelven a sonar.';
   $('.dial').classList.add('solved');chime(2,.18);sparks(w*.5,h*.5,42);quietUntil=performance.now()+2400;
   delay=setTimeout(()=>go('pads'),1750);return
  }
  failures++;
  res.textContent=failures===1?'Se oye a Platón darle un manotazo. Prueba otra vez.':'Busca dos ordinales en el verso 98. Puedes pedir una pista.';
  delay=setTimeout(()=>{set(first,false);set(b,false);first=null;advancing=false;pair.className='pair'},850)
 }
 els.forEach(b=>b.onclick=()=>touch(b));cleanup=Casa.start('tray')
}

function pads(){
 play.innerHTML=`<section class="scene story fill"><div id="immersive"></div>
 <div class="foot"><div class="kicker">El teorema de Platón</div><p>Ahora leed juntos la primera palabra del terceto en italiano.</p>
 <div class="sub" role="status">Tocad una huella cada uno.</div>
 <div class="pads">${['izquierda','derecha'].map((t,i)=>`<button aria-label="Huella ${t}" class="pad" aria-pressed="false" data-n="${i}">${ico('paw')}</button>`).join('')}</div>
 </div></section>`;
 const els=[...document.querySelectorAll('.pad')];
 function press(b){
  if(advancing||b.classList.contains('pressed'))return;
  init();tone(+b.dataset.n?76:69,.86,.14);b.classList.add('pressed');b.setAttribute('aria-pressed','true');
  if(els.every(x=>x.classList.contains('pressed'))){
   advancing=true;purr();sparks(w/2,h*.6,44);$('.sub').textContent='Felices Reyes.';
   delay=setTimeout(()=>go('ending'),1550)
  }else $('.sub').textContent='Ahora la otra huella.'
 }
 els.forEach(b=>{b.onpointerdown=e=>{e.preventDefault();press(b)};b.onclick=()=>press(b)});
 cleanup=Casa.start('eyes')
}

function ending(){
 g.completed=true;save();chord(true);
 const city=`<svg viewBox="0 0 420 150" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" class="city" aria-hidden="true">
 <path d="M5 132h410M13 131v-18l15-7 12 7v7h7V99l13-8 12 8v22h5v-17l10-6 10 5V85h-3l1-6h5V43h-3v-6h4v3h4v-3h4v3h4v-3h4v6h-3v37h9v6h-3v35l15-10 13 8V93l17-10 12 7v22h7V76h4v-7h4v7h5v-7h4v7h3v34h9V76h-3l9-10V54h5v8l18 13v36h6V84l5-3v-7h2Q249 42 277 26v-7l5-3V9m-3 3h6m-4 4 5 3v7q30 16 32 48h2v7l6 3v27h5v-8l13-9 13 9v15h10V90h4V75l5-8 5 8v15h3v20h6v-8l10-5 10 5v30"/>
 <path d="M242 84h84m-80-9h73m-42-49h9m-5 1q-17 20-20 48m23-48q17 19 19 48m-21-46v46M98 86h23m-17-35v8m5-8v8m75 29h20m-20 11h20m-20 10h20M156 132v-15l27-5 32 5v15m0-14q34-30 70 0v14m0-14 40-6v20m-110-12h70M55 132v-9h8v9m40 0v-21q5-10 10 0v21m113 0q1-20 20 0m4 0q1-20 21 0M36 138h63m10 3h70m91-1h74m12-3h40"/>
 <path d="M37 67l7 3 6-5m-2 12 6 3 7-5m83-25 5 2 6-5m190 5 6 3 7-6M17 133h389"/></svg>`;
 play.innerHTML=`<section class="end"><article class="paper"><div class="kicker">Nos vamos a</div><h2>Florencia</h2><p class="date">Del 11 al 15 de febrero de 2027</p>${city}
 <p>Cinco días para los dos. Platón se queda con el lazo.</p>
 <p class="sign">Felices Reyes.<br>Álvaro</p>
 <div class="actions">${btn('home','Portada','text')}</div></article></section>`;
 for(let i=0;i<5;i++)setTimeout(()=>{if(scene==='ending')sparks(w*(.12+Math.random()*.76),h*(.15+Math.random()*.54),32)},i*380)
}
function menu(){
 if(scene==='explore')Casa.stash();
 modal(test?'Partida de ensayo':'El teorema de Platón','<p>'+(test?'En el ensayo tienes el encarte del disco y el marcapáginas en pantalla.':'La partida se guarda en este móvil.')+'</p>',
 btn('close','Seguir')+(scene==='author'?textbtn('replayDisc','Volver a escuchar el disco'):'')+(scene==='vinyl'&&test?textbtn('insert','Ver el encarte'):'')+(scene==='folio'&&!test?textbtn('lost','No encuentro el marcapáginas'):'')+(scene==='explore'&&g.stage!=='found'?(g.roam?textbtn('resumeHunt','Volver a la historia'):textbtn('room','Explorar sin objetivos')):'')+textbtn('leerCarta','Volver a leer la carta')+textbtn('home','Portada')+textbtn('restart','Empezar de nuevo'))
}
function askRestart(){modal('¿Volver al principio?','<p>Se borrará el progreso de esta partida en este dispositivo.</p>',btn('new','Empezar de nuevo')+textbtn('close','Cancelar'))}
function restart(){g=fresh();wrong=false;go('intro')}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b||advancing)return;
 const a=b.dataset.a;
 if(dialog.open&&!dialog.contains(b))return;
 if(a!=='audio'){init();if(scene!=='vinyl')tone(74,.25,.04)}
 const actions={
  leerCarta:()=>go('carta'),
  skipFilm(){if(scene==='found')shortFilm=true},
  replayDisc(){g.order=[];g.seenDante=false;go('vinyl')},
  guideBalcony(){dialog.close();Casa.guide('balcon')},
  guideShelf(){dialog.close();Casa.guide('found')},
  guideArt(){dialog.close();Casa.guide('vision')},
  guideCars(){dialog.close();Casa.guide('premio')},
  guideDisc(){dialog.close();Casa.guide('vinyl')},
  discWalk:leavePuzzle,booksHint,skipBook(){fastBook=true},
  inspectScrap,readScraps,ringSample(){Surco.stop();Surco.play('cascabeles',1.25)},insert,lpHint,lpHelp:musicTip,
  audio(){sound=!sound;init();if(scene==='mascara')$('#destello').muted=!sound;sampler?.mute();if(sound)Surco.warm();if(master)master.gain.value=sound?.5:0;if(sound)tone(72);try{localStorage.setItem('platonaudio',sound?'1':'0')}catch(e){}toolBar()},
  full(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('La pantalla completa no está disponible en este navegador.'))},
  start(){if(scenePreview&&!ensayoCarta){
    g=fresh();T.prepare(g);
    if(rehearsal==='balcon')try{g.mensajera=localStorage.getItem(claveBalcon)==='1'}catch{}
    if(rehearsal==='mirada'){
      g.avatar={...Palomar.punto};g.mensajera=true;go('balcon');return
    }
    g.avatar={...ensayos[rehearsal]};go('explore')}else go(hasSave?g.page:'intro')},
  pet(){Casa.caress();sparks(e.clientX,e.clientY);toast('Platón ronronea. El universo sigue en orden.')},
  begin:()=>go('explore'),menu,close:()=>dialog.close(),home:()=>go('cover'),restart:askRestart,new:restart,
  room(){g.returnSpot=g.avatar;g.roam=true;go('explore')},
  resumeHunt(){g.roam=false;g.avatar=g.returnSpot;go('explore')},
  assist(){if(dialog.open)dialog.close();Casa.guide()},
  note:showNote,lost:showNote,book:()=>go('tray'),clue:trayHelp,
  hint(){modal('Las dos marcas','<p>En el verso 98, <i>terza</i> y <i>nona</i> señalan la tercera y la novena. Toca <strong>III</strong> y <strong>IX</strong> en cualquier orden.</p>',btn('close','Volver a la bandeja'))},
  gallery(){galleryView=0;go('room')},cycle(){galleryView=(galleryView+1)%4;go('room')}
 };
 actions[a]?.()
});
document.addEventListener('fullscreenchange',toolBar);
go(primeraVisita()?'carta':'cover');
