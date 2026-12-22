'use strict';
const $=q=>document.querySelector(q), play=$('#play'), dialog=$('#dialog'), tools=$('#tools');
const T=Noche,test=location.hash==='#ensayo'||new URLSearchParams(location.search).has('ensayo');
const rehearsal=new URLSearchParams(location.search).get('escena');
const ensayos={
 salida:{x:-1.09,y:0,z:-1.82,yaw:0,angle:Math.PI,pitch:.23},
 recibidor:{x:T.recibidor.puerta,y:0,z:-4.04,yaw:Math.PI,angle:0,pitch:.16},
 cocina:{x:T.recibidor.puerta,y:0,z:-3.76,yaw:0,angle:Math.PI,pitch:.16},
 mascara:{x:-2.39,y:0,z:-3.86,yaw:Math.PI/2,angle:-Math.PI/2,pitch:.16},
 camara:{x:-.97,y:0,z:-2.09,yaw:.05,angle:Math.PI+.05,pitch:.23},
 plano:T.estudio,controles:true,mapa:{x:-.55,y:0,z:1.41,yaw:0,angle:Math.PI,pitch:.23},
 baltasar:T.disco,gaspar:T.disco,estrellas:T.coches,coches:T.coches,globo:T.globo,cascabeles:true,
 entrada:{x:3.16,y:0,z:-2.42,yaw:3.26,angle:.118,pitch:.18},
 puerta:{x:2.44,y:0,z:-3.84,yaw:-Math.PI/2,angle:Math.PI/2,pitch:.155},
 libros:{x:.24,y:0,z:-1.19,yaw:-.31,angle:2.86,pitch:.42},
 libre:true,compra:true,cuadros:{x:.85,y:0,z:-.12,yaw:-1.38,angle:1.75,pitch:.16},
 balcon:Palomar.punto,disco:T.disco,estudio:T.estudio,pasillo:T.pasillo,
 espejos:{x:1.08,y:.905,z:-2.18,yaw:-1.19,angle:1.51,pitch:.47},
 redondo:{x:-.924,y:0,z:-3.32,yaw:.053,angle:Math.PI,pitch:.166}
};
const ensayoCielo=test&&rehearsal==='estrellas';
const ensayoCorreo=test&&['baltasar','gaspar'].includes(rehearsal);
const ensayoCarro=test&&rehearsal==='compra';
const ensayoMapa=test&&rehearsal==='mapa';
const ensayoPostal=test&&rehearsal==='globo'&&new URLSearchParams(location.search).has('tele');
const ensayoCarta=test&&rehearsal==='carta';
const ensayoNariz=test&&rehearsal==='platon';
const scenePreview=test&&(ensayoNariz||ensayoCarta||rehearsal==='mirada'||rehearsal==='florencia'||Object.prototype.hasOwnProperty.call(ensayos,rehearsal));
// Los ensayos aislados del resto de la casa siguen siendo de acceso libre.
const esperarEnSalon=!scenePreview||ensayoNariz||ensayoCarta||rehearsal==='salida'||rehearsal==='controles';
const clave='platon-reyes-v6'+(test?'-ensayo':'');

const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function fresh(){
 const partida={page:'explore',completed:false};
 T.prepare(partida);
 return partida
}
let g=fresh(),hasSave=false,scene='cover',timer,resizeWorld,cleanup,delay,solucionTemporal,advancing=false;
if(!scenePreview)try{
 const old=JSON.parse(localStorage.getItem(clave));
 if(old?.page){
   g=old;hasSave=true;
   // Quien ya llegó al primer objeto en la versión anterior terminó la bienvenida.
   if(g.gestos?.miau||g.gestos?.vistaOfrecida)delete g.gestos;
   // La antigua búsqueda del sobre ya no limita el movimiento ni el miau.
   if(g.page==='explore'&&!g.avatar&&g.returnSpot)g.avatar=g.returnSpot;
   delete g.returnSpot;
   // En versiones anteriores se podía retirar un disco ya reconocido.
   if(T.resuelto(g,'vinyl'))g.vinilo=true;
   if(g.completed)g.page='ending';
   T.prepare(g);
 }
}catch{}
// El ensayo del balcón recuerda la victoria sin alterar la partida real.
const claveBalcon=clave+'-balcon';
function save(){
  if(Libre.activo)return;
  if(scenePreview){
    if(rehearsal==='balcon'&&g.mensajera)try{localStorage.setItem(claveBalcon,'1')}catch{}
    return
  }
  hasSave=true;try{localStorage.setItem(clave,JSON.stringify(g))}catch{}
}
const svgs={
 tv:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M7 21h10m-5-4v4"/>',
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
 seguir:'<path d="M6 9l6 6 6-6" stroke-width="2.6"/>',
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
 if(scene==='viaje'||scene==='reyes'||scene==='libre'||Tele.enMensaje||Disco.sonando||document.body.classList.contains('despertando'))return;
 if(!audio||!sound||document.hidden||document.body.classList.contains('mirada')||['carta','globo','found','vinyl','folio','vision','premio','mascara','compra','misterio'].includes(scene)||performance.now()<quietUntil)return;
 const bars=[[50,57,62,64,69,66,64,57],[47,54,59,62,66,69,62,54],[43,50,59,62,69,71,66,62],[45,52,59,61,64,69,61,52]];
 const note=bars[Math.floor(tick/8)%4][tick%8];if(tick%8!==7)tone(note,2.45,tick%8===0?.0792:.0528);tick++;
},630);
document.addEventListener('visibilitychange',()=>{Disco.visibilidad();if(audio&&document.hidden)audio.suspend().catch(()=>{});else if(audio)init()});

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
 if(scene!=='carta'&&scene!=='viaje') for(const [x,y,s,k]of glints){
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
  dialog.innerHTML=`<button class="close" data-a="close" aria-label="Cerrar">${ico('close')}</button><h2 id="modalHeading">${title}</h2>${content}<div class="actions">${items}</div>`;
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
// El sistema puede retirar el bloqueo al cambiar de pestaña o ahorrar batería.
let bloqueoPantalla=null,solicitando=false,paginaActiva=true;
const necesitaPantalla=()=>paginaActiva&&!document.hidden&&scene!=='cover'&&scene!=='ending';
async function vigilarPantalla(){
 if(!navigator.wakeLock)return;
 if(!necesitaPantalla()){
   const anterior=bloqueoPantalla;bloqueoPantalla=null;
   if(anterior)try{await anterior.release()}catch{}
   return
 }
 if(solicitando||bloqueoPantalla&&!bloqueoPantalla.released)return;
 solicitando=true;
 try{
   const permiso=await navigator.wakeLock.request('screen');
   if(!necesitaPantalla()){await permiso.release();return}
   bloqueoPantalla=permiso;
   permiso.addEventListener('release',()=>{
     if(bloqueoPantalla===permiso)bloqueoPantalla=null
   },{once:true})
 }catch{/* La partida puede continuar sin bloqueo. */}
 finally{solicitando=false}
}
document.addEventListener('visibilitychange',vigilarPantalla);
window.addEventListener('pagehide',()=>{if(scene==='explore')Casa.stash();paginaActiva=false;vigilarPantalla()});
window.addEventListener('pageshow',()=>{paginaActiva=true;vigilarPantalla()});
// Respetar una salida elegida en el menú durante el resto de esta visita.
let pantallaAutomatica=true,cambiandoPantalla=false;
const admitePantallaCompleta=()=>!!document.documentElement.requestFullscreen&&document.fullscreenEnabled!==false;
const textoPantalla=()=>document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa';
async function pantallaCompleta(manual=false){
 const salir=!!document.fullscreenElement;
 if(cambiandoPantalla||!admitePantallaCompleta())return;
 if(!manual&&(salir||!pantallaAutomatica||navigator.userActivation?.isActive===false))return;
 cambiandoPantalla=true;
 try{
   if(salir)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen({navigationUI:'hide'});
   if(manual)pantallaAutomatica=!salir
 }catch{
   // La bienvenida y la partida siguen aunque Chrome rechace el cambio.
   if(manual)toast('La pantalla completa no está disponible en este navegador.')
 }finally{cambiandoPantalla=false}
}
function toolBar(){
 if(scene==='reyes'||scene==='misterio'){tools.innerHTML='';return}
 if(scene==='explore'){tools.innerHTML=circle('menu','menu','Menú de la partida');return}
 tools.innerHTML=circle('audio',sound?'sound':'mute',sound?'Silenciar':'Activar sonido')+(scene==='cover'&&admitePantallaCompleta()?circle('full','full',textoPantalla()):scene!=='cover'&&!['room','carta','viaje','libre','ending'].includes(scene)?circle('menu','menu','Menú de la partida'):'')
}
function go(name,despertar=false){
 if(name==='libre'&&!Libre.activo&&!g.completed)return;
 name=Libre.destino(name);
 if(name==='balcon'&&g.notaRecogida)name='explore';
 if(name==='intro'){name='explore';despertar=true} // Partidas anteriores y entrada sin tele.
 if(name==='explore'&&despertar&&!hasSave)g.gestos={};
 if(name==='explore'&&!g.avatar){
   if(despertar){
     g.avatar=Despertar.posicion();
     despertar='universo'
   }else{
     const yaw=-.56;
     g.avatar={x:-1.245,y:.551,z:1.005,yaw,angle:yaw+Math.PI,pitch:.23}
   }
 }
 // Una partida interrumpida en el antiguo travelling continúa en el armario.
 if(name==='calendario')name='compra';
 // La confirmación del regalo es la única entrada al caso nuevo.
 if(name==='found'||name==='misterio')name=T.estanteria(g);
 if(name==='author')name='vinyl'; // Partidas anteriores al lector QR.
 // Las partidas guardadas en las huellas ya habían resuelto los cascabeles.
 if(name==='pads'){T.prepare(g);g.coordenadas=true;g.chosen=true;name='folio'}
 if(name==='tray'&&g.coordenadas)name='folio';
 Disco.escena(name);
 Surco.stop();
 if(name!=='reyes'&&name!=='cover'&&name!=='room'&&name!=='carta')Surco.warm();
 if(g.stage==='found'&&['explore','vinyl','found','folio','balcon','vision','compra','misterio'].includes(name))T.prepare(g);
 clearTimeout(delay);if(cleanup)cleanup(name);cleanup=resizeWorld=solucionTemporal=null;advancing=false;
 if(dialog.open)dialog.close();$('#live').className='';
 scene=name;vigilarPantalla();Tele.sincronizar();
 document.title=(name==='carta'?'Una carta de Oriente':'El teorema de Platón')+' · Noche de Reyes';

 if(name!=='reyes'&&name!=='cover'&&name!=='room'&&name!=='carta'){
   // Si se interrumpe el desenlace, volver al atlas con el acierto guardado.
   g.page=name==='viaje'?(g.completed?'ending':g.coordenadas?'globo':'viaje'):
     ['premio','mascara'].includes(name)?'explore':name;
   T.visitar(g,name,2);
   // Al volver del vuelo en modo libre, la partida ya está terminada.
   if(!Libre.activo&&!g.completed){
     g.completed=g.page==='ending';save()
   }
 }
 toolBar();
 const screens={libre:Libre.galeria,reyes:()=>{cleanup=Tele.abrir()},carta,cover,explore:()=>explore(despertar),premio,balcon,vision,mascara,compra,misterio,found,vinyl,folio,tray,globo,viaje,ending,room};
 screens[name]();
 CorreoReal.escena();
 Oriente.escena();
}

// La carta aparece al iniciar una partida por primera vez y al empezar una
// partida nueva. Una partida guardada continúa desde la portada.
const claveCarta=clave+'-carta';
let destinoCarta='cover';
function primeraVisita(){
 if(test)return ensayoCarta;
 if(hasSave)return false;
 try{return !localStorage.getItem(claveCarta)}catch{return true}
}
function carta(){
 const destino=destinoCarta;
 destinoCarta='cover';
 cleanup=Carta.abrir(()=>{
   if(!test&&!Libre.activo)try{localStorage.setItem(claveCarta,'1')}catch{}
   go(destino)
 })
}
function cover(){
  play.innerHTML=`<section class="cover fill"><div id="immersive"></div><div class="coverShade"></div>
  ${test?`<div class="rehearse">${btn('gallery','Ver salón','mini','eye')}</div>`:''}
  <div class="heroCopy">${crown}<div class="kicker">Noche de Reyes</div>
  <h1><span>El teorema</span><span><i>de</i> Platón</span></h1>${ribbon}
  ${btn('start',scenePreview&&!ensayoCarta?'Ver la escena':hasSave?(g.completed?'Volver al final':'Continuar'):'Comenzar la aventura','primary','paw')}
  ${g.completed&&!scenePreview?btn('libre','Modo libre','mini','paw'):!test&&!hasSave?btn('reyes','Los Reyes en la tele','text'):''}
  ${hasSave?btn('restart','Nueva partida','text'):''}</div>
  ${!test&&hasSave?'<button id="volverTV" class="mini" hidden></button>':''}
  <button id="pet" data-a="pet" aria-label="Acariciar a Platón"></button></section>`;
  if(!test)Tele.alVolver();
  cleanup=Casa.start('menu')
}
function explore(despertar){
 const jump='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"><path d="M5 25C8 8 19 3 26 15m-8 0h8V7M3 28h7m11-8h8"/></svg>';
 const miaow='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16 4 5 11 10Q16 8 21 10L28 5V16C32 31 0 31 4 16Z"/><path d="M9 16v2m14-2v2m-9 2 2 1 2-1M2 19l6 1m-6 4 6-2m22-3-6 1m6 4-6-2"/><path class="voces" d="M-1 6l-4-3M-1 12h-5M33 6l4-3M33 12h5"/></svg>';
 nearStation=null;
 play.innerHTML=`<section class="motor fill"><div id="immersive"></div><div id="orbit"></div>
 <div class="topLeft"><button id="centrar" class="mini" aria-label="Centrar la cámara detrás de Platón"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" aria-hidden="true"><path d="M3 8V4h5m8 0h5v4m0 8v4h-5m-8 0H3v-4"/><circle cx="12" cy="12" r="3.7"/></svg><span>Centrar</span></button>
 <button id="vistaAlta" class="mini" aria-label="Ver desde arriba">
 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 14 10 5 10-5M2 18l10 5 10-5M12 14V2m-5 5 5-5 5 5"/></svg><span>Desde arriba</span></button>
 <button id="mapaTV" class="mini" aria-label="Ver el mapa en la tele" aria-pressed="false">
 <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17"/></svg>Mapa</button></div>
 <div id="consultaTV" hidden role="status"><div>
 <svg viewBox="0 0 90 72" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><rect x="4" y="6" width="82" height="51" rx="6"/><path d="M45 57v9m-17 0h34"/><g transform="translate(29,15) scale(1.34)">${svgs.paw}</g></svg>
 <h2></h2><button class="primary" id="cerrarMapa">Volver a Platón</button></div></div>
 <div id="joy" role="application" aria-label="Mando para mover a Platón"><i></i><i></i><i></i><i></i><div id="knob">${ico('paw')}</div></div>
 <div class="moves"><button id="miaow">${miaow}<span>Miau</span><b hidden></b></button><button id="leap">${jump}<span>Salto</span></button></div>
</section>`;
 if(despertar){
   document.body.classList.add('despertando');
   $('.motor').classList.add('primeraMirada')
 }
 drawHUD();cleanup=Casa.start('play',despertar==='universo'?'universo':despertar?'despertar':0,scenePreview&&rehearsal==='plano')
}
const textbtn=(a,t)=>btn(a,t,'text');
let quietUntil=0;
function chime(count,lag=0){
 for(let i=0;i<count;i++){
  const t=lag+i*.39,n=83+i*5;
  tone(n,1.05,.23,t);tone(n+12,.44,.038,t+.018);tone(n+19,.31,.017,t+.005)
 }
}
const nombresMiau={
 found:'Estantería',balcon:'Balcón',
 vision:'Cuadros',mascara:'Mask of Fear',premio:'Coches de F1',vinyl:'Tocadiscos',globo:'Bola del mundo'
};
function objetivoMiau(){return ensayoCast?null:nearStation}
// Una sola indicación, sin bloquear los demás controles. El reloj del paseo
// se detiene al abrir el menú, consultar el mapa o salir del navegador.
const gestosIniciales=[
 ['camara','#orbit','Arrastra para mover la cámara'],
 ['pasos','#joy','Mueve a Platón con el joystick'],
 ['centrar','.topLeft','Toca para centrar la cámara']
];
let pasoActivo='',tiempoGesto=0;
function avanzarGesto(dt){
 if(pasoActivo&&(tiempoGesto+=dt)>=3.2)aprender(pasoActivo)
}
function aprender(accion){
 if(!g.gestos||g.gestos[accion])return;
 g.gestos[accion]=true;
 mostrarGesto();
 save()
}
function mostrarGesto(){
 if(!g.gestos)return;
 const anterior=$('#gesto');
 const siguiente=gestosIniciales.find(([id])=>!g.gestos[id]&&(!Casa.cenital||id==='pasos'));
 if(!siguiente){
   anterior?.remove();pasoActivo='';delete g.gestos;
   return
 }
 const [paso,destino,texto]=siguiente;
 if(anterior?.className===paso)return;
 anterior?.remove();pasoActivo=paso;tiempoGesto=0;
 const aviso=document.createElement('span');
 aviso.id='gesto';aviso.className=paso;
 aviso.setAttribute('role','status');
 aviso.innerHTML=`<span>${texto}</span>
   <svg aria-hidden="true" viewBox="0 0 52 60" fill="none">
    <circle cx="19" cy="12" r="10" stroke="#ffe6ab" stroke-width="2"/>
    <path d="M15 34V13a4 4 0 0 1 8 0v12a4 4 0 0 1 8 0v2a4 4 0 0 1 8 1v3a4 4 0 0 1 8 1v7q0 8-7 16H21L6 36c-3-5 2-9 6-5Z" fill="#fff3d4" stroke="#192337" stroke-width="2" stroke-linejoin="round"/>
   </svg>`;
 $(destino).append(aviso)
}
function drawHUD(){
 const target=objetivoMiau();
 const hecho=T.resuelto(g,target);
 const parcial=target==='vision'&&!hecho&&(T.resuelto(g,'cristo')||T.resuelto(g,'robot'));
 const nombre=nombresMiau[target]||'';
 const button=$('#miaow'),badge=button.querySelector('b');
 button.classList.toggle('call',!!target);
 button.classList.toggle('resuelto',hecho);
 const estado=hecho?' · Puzle resuelto':parcial?' · 1 de 2 resueltos':'';
 button.setAttribute('aria-label',target?'¡Miau! · '+nombre+estado:'Miau');
 button.querySelector('span').textContent=target?'¡Miau!':'Miau';
 badge.hidden=!target;
 badge.textContent=nombre+(parcial?' · 1/2':'');
}
let galleryView=0;
function room(){
 const names=['La estantería','El comedor','El ventanal','El parqué'];
 play.innerHTML=`<section class="scene fill gallery"><div id="immersive"></div><div class="foot">
 <div class="kicker">Ensayo · El salón</div><h2>${names[galleryView]}</h2>
 <div class="actions">${btn('cycle','Cambiar vista','mini','eye')}${btn('home','Volver','mini')}</div></div></section>`;
 cleanup=Casa.start('room',galleryView)
}
const bellIcon=`<svg viewBox="0 0 42 46" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="21" cy="8" r="5"/><circle cx="21" cy="26" r="16" fill="currentColor"/><path d="M5 24h32M21 31v11" stroke="#67331d"/><circle cx="21" cy="33" r="3" fill="#67331d" stroke="none"/></svg>`;
function tray(){
 const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
 const hours=roman.map((r,j)=>{
  const t=j*Math.PI/6,x=50+35.5*Math.sin(t),y=50-35.5*Math.cos(t);
  return `<button style="left:${x}%;top:${y}%" data-place="${j||12}" aria-label="Marca ${r}" aria-pressed="false"><span>${r}</span>${bellIcon}</button>`
 }).join('');
 play.innerHTML=`<section class="scene fill clock"><div id="immersive"></div>${exitNav()}
 <div class="clockIntro"><h2>La divina comedia</h2></div>
 <div class="dial"><div class="filigree"></div><div class="pair">${bellIcon}${bellIcon}</div>${hours}</div>
 <div class="clockFoot"><p id="response" role="status"></p></div></section>`;
 const els=Array.from(document.querySelectorAll('[data-place]')),pair=$('.pair'),res=$('#response');
 let first=null;
 function set(b,on){b.setAttribute('aria-pressed',String(on))}
 function touch(b){
  if(advancing)return;
  init();const n=Number(b.dataset.place);
  if(first===b){set(b,false);first=null;pair.className='pair';res.textContent='';return}
  const a=b.getBoundingClientRect();sparks(a.left+a.width/2,a.top+a.height/2,10);set(b,true);
  tone(69+n,1,.19);tone(81+n,.54,.04);
  if(!first){first=b;res.textContent='¿Y el otro cascabel?';pair.className='pair one';return}
  advancing=true;pair.className='pair two';
  if(T.pair(n,Number(first.dataset.place))){
   res.textContent='Los dos cascabeles vuelven a sonar.';
   $('.dial').classList.add('solved');chime(2,.18);sparks(w*.5,h*.5,42);quietUntil=performance.now()+2400;
   g.coordenadas=true;g.page='folio';save();
   delay=setTimeout(()=>go('folio'),1750);return
  }
  res.textContent='Se oye a Platón darle un manotazo.';
  delay=setTimeout(()=>{set(first,false);set(b,false);first=null;advancing=false;pair.className='pair'},850)
 }
 els.forEach(b=>b.onclick=()=>touch(b));
 solucionTemporal=()=>{
   if(first)touch(first);
   touch(els[3]);touch(els[9])
 };
 registerExit();const stop=Casa.start('tray');
 cleanup=target=>{stop();if(target!=='folio')unregisterExit()}
}

function viaje(){
 motes=[];ctx.clearRect(0,0,w,h);
 play.innerHTML=`<section class="fill vueloFinal" aria-label="El vuelo de Platón">
 <div id="immersive"></div>
 <div class="destinoVuelo" style="visibility:hidden"><div class="kicker">Nos vamos a</div><h1>Florencia</h1></div>
 </section>`;
 const titulo=$('.destinoVuelo');
 cleanup=Casa.start('viaje',{titulo,
   sobreElArno:()=>{if(scene==='viaje')Tele.sincronizar(true)},
   fin:()=>{if(scene==='viaje')go('ending')}})
}
function ending(){
 chord(true);
 const city=`<svg viewBox="0 0 420 150" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" class="city" aria-hidden="true">
 <path d="M5 132h410M13 131v-18l15-7 12 7v7h7V99l13-8 12 8v22h5v-17l10-6 10 5V85h-3l1-6h5V43h-3v-6h4v3h4v-3h4v3h4v-3h4v6h-3v37h9v6h-3v35l15-10 13 8V93l17-10 12 7v22h7V76h4v-7h4v7h5v-7h4v7h3v34h9V76h-3l9-10V54h5v8l18 13v36h6V84l5-3v-7h2Q249 42 277 26v-7l5-3V9m-3 3h6m-4 4 5 3v7q30 16 32 48h2v7l6 3v27h5v-8l13-9 13 9v15h10V90h4V75l5-8 5 8v15h3v20h6v-8l10-5 10 5v30"/>
 <path d="M242 84h84m-80-9h73m-42-49h9m-5 1q-17 20-20 48m23-48q17 19 19 48m-21-46v46M98 86h23m-17-35v8m5-8v8m75 29h20m-20 11h20m-20 10h20M156 132v-15l27-5 32 5v15m0-14q34-30 70 0v14m0-14 40-6v20m-110-12h70M55 132v-9h8v9m40 0v-21q5-10 10 0v21m113 0q1-20 20 0m4 0q1-20 21 0M36 138h63m10 3h70m91-1h74m12-3h40"/>
 <path d="M37 67l7 3 6-5m-2 12 6 3 7-5m83-25 5 2 6-5m190 5 6 3 7-6M17 133h389"/></svg>`;
 play.innerHTML=`<section class="end"><article class="paper"><div class="kicker">Nos vamos a</div><h2>Florencia</h2><p class="date">Del 11 al 15 de febrero de 2027</p>${city}
 <p>Cinco días para los dos. El Platón se queda en casa.</p>
 <p class="sign">Felices Reyes.<br>Álvaro</p>
 <div class="actions">${btn('libre','Modo libre','mini','paw')}${btn('repetirVuelo','Repetir vuelo','text','play')}${btn('home','Portada','text')}</div></article></section>`;
 for(let i=0;i<5;i++)setTimeout(()=>{if(scene==='ending')sparks(w*(.12+Math.random()*.76),h*(.15+Math.random()*.54),32)},i*380)
}
function opcionesPartida(){
 const camara=Casa.cenital?'arriba':Casa.automatica?'auto':'libre';
 const vistas=scene==='explore'?`<section class="vistasCasa">
   <h3 class="kicker">Cámara</h3><div role="group" aria-label="Cámara">
   ${[['auto','Automática'],['arriba','Desde arriba'],['libre','Manual']].map(([modo,nombre])=>
     `<button type="button" data-a="cam-${modo}" aria-pressed="${modo===camara}">${nombre}</button>`).join('')}
   </div><small>Desde arriba, la cámara sigue a Platón sin girar.</small></section>`:'';
 const sonido=scene==='explore'||scene==='misterio'?btn('audio',sound?'Silenciar':'Activar sonido','mini',sound?'sound':'mute'):'';
 const pantalla=admitePantallaCompleta()?btn('full',textoPantalla(),'mini','full'):'';
 const tele=Oriente.activo||test&&!ensayoCielo&&!ensayoMapa&&!ensayoCorreo&&!ensayoCarro&&!ensayoPostal?'':btn('tele','Tele del salón','mini','tv');
 return vistas+'<div class="opcionesPaseo">'+sonido+pantalla+tele+'</div>'
}
// La partida del QR nunca ofrece atajos. Los ensayos conservan sus controles.
function puedeResolver(){return (Libre.activo||test)&&typeof solucionTemporal==='function'}
function menu(){
 if(scene==='explore')Casa.stash();
 modal(Libre.activo?'Modo libre':test?'Partida de ensayo':'El teorema de Platón',opcionesPartida(),
   btn('close','Seguir')+(puedeResolver()?textbtn('resolver','Resolver al instante'):'')+
   (Libre.activo?textbtn('libre','Pruebas y vídeos'):'')+textbtn('home','Portada'))
}
function askRestart(){modal('¿Volver al principio?','<p>Se borrará el progreso de esta partida en este dispositivo.</p>',btn('new','Empezar de nuevo')+textbtn('close','Cancelar'))}
function restart(){Oriente.reiniciar();Disco.reiniciar();g=fresh();destinoCarta='intro';hasSave=false;
 if(!test)try{localStorage.removeItem(clave);localStorage.removeItem(claveCarta)}catch{}
 go(test?'carta':'reyes')}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b||advancing)return;
 const a=b.dataset.a;
 if(dialog.open&&!dialog.contains(b))return;
 if(a!=='audio'){init();if(scene!=='vinyl')tone(74,.25,.04)}
 if(a.startsWith('libre-')){Libre.elegir(a.slice(6));return}
 if(a.startsWith('cam-')&&scene==='explore'){
   dialog.close();Casa.cambiarCamara(a.slice(4));return
 }
 const actions={
  reyes:()=>go('reyes'),tele:Tele.panel,cielo:Oriente.cielo,
  libre:()=>go('libre'),
  pasear(){if(Libre.activo)go('explore')},
  casoFacil:()=>Libre.elegir('misterio','facil'),
  casoDificil:()=>Libre.elegir('misterio','dificil'),
  skipFilm(){if(scene==='found')shortFilm=true},
  discWalk:leavePuzzle,skipBook(){fastBook=true},
  resolver(){if(puedeResolver()){dialog.close();solucionTemporal()}},
  audio(){sound=!sound;init();if($('#destello'))$('#destello').muted=!sound;Disco.silenciar();if(sound)Surco.warm();if(master)master.gain.value=sound?.5:0;if(sound)tone(72);try{localStorage.setItem('platonaudio',sound?'1':'0')}catch(e){}if(scene!=='explore')toolBar();
   if((scene==='explore'||scene==='misterio')&&dialog.open){
     b.innerHTML=ico(sound?'sound':'mute')+(sound?'Silenciar':'Activar sonido')
   }
  },
  full(){pantallaCompleta(true)},
  start(){if(scenePreview&&!ensayoCarta){
    if(rehearsal==='florencia'){go('viaje');return}
    Disco.reiniciar();g=fresh();T.prepare(g);
    if(rehearsal==='controles'){
      g.avatar=Despertar.posicion();g.gestos={};go('explore');return
    }
    if(rehearsal==='libre'){g.completed=true;g.page='ending';go('libre');return}
    if(ensayoCorreo){probarCorreo();return}
    if(ensayoMapa){probarMapa();return}
    if(ensayoCielo){g.avatar={...T.coches};g.mensajera=true;go('premio');Tele.panel();return}
    if(ensayoCarro){
      g.avatar={...ensayos.cuadros};g.sellos=[true,true];g.vinilo=true;
      g.dificil=new URLSearchParams(location.search).has('dificil');
      go('compra');
      if(new URLSearchParams(location.search).has('tele'))Tele.panel();
      return
    }
    if(rehearsal==='libros'&&!new URLSearchParams(location.search).has('antes'))g.carroVisto=true;
    if(rehearsal==='globo'){
      g.chosen=true;g.coordenadas=true;
      if(ensayoPostal){
        // Dejar un solo minuto de longitud para ensayar el desenlace en la tele.
        g.atlas=[43*60+46,11*60+14];
        go('globo');Tele.panel();return
      }
    }
    if(rehearsal==='cascabeles'){g.chosen=true;g.avatar={...ensayos.libros};go('tray');return}
    if(rehearsal==='balcon')try{g.mensajera=localStorage.getItem(claveBalcon)==='1'}catch{}
    if(rehearsal==='mirada'){
      g.avatar={...Palomar.punto};g.mensajera=true;go('balcon');return
    }
    g.avatar={...ensayos[rehearsal]};go('explore')
   }else{
    pantallaCompleta();
    go(hasSave?g.page:'intro')
   }
  },
  pet(){Casa.caress();sparks(e.clientX,e.clientY);toast('Platón ronronea. El universo sigue en orden.')},
  menu,close:()=>dialog.close(),home:()=>go('cover'),restart:askRestart,new:restart,
  abrirRegalo(){
    if(scene!=='compra'||!g.carroVisto||g.misterio||g.chosen||g.coordenadas)return;
    g.misterio=Biblioteca.nueva();
    go('misterio')
  },
  book(){if(scene==='folio'&&!g.coordenadas)go('tray')},
  repetirVuelo(){if(g.completed)go('viaje')},
  gallery(){galleryView=0;go('room')},cycle(){galleryView=(galleryView+1)%4;go('room')}
 };
 actions[a]?.()
});
document.addEventListener('fullscreenchange',()=>{
 if(scene==='cover')toolBar();
 const boton=dialog.querySelector('[data-a="full"]');
 if(boton)boton.innerHTML=ico('full')+textoPantalla()
});
const ensayoAviso=ensayoCorreo&&new URLSearchParams(location.search).has('aviso');
function probarCorreo(){
 // Ver la llegada en el móvil sin mando ni tele. El toque inicial habilita el sonido.
 if(ensayoAviso){
   g.avatar={x:-.39,y:0,z:-1.06,yaw:2.75,angle:2.78,pitch:.23};
   go('explore');
   g.correo={ms:0,entrega:Date.now()+2500};
   return
 }
 // Variante del ensayo de los dos móviles, sin tocar el progreso real.
 if(new URLSearchParams(location.search).has('balcon')){
   g.avatar={...Palomar.punto};g.mensajera=true
 }else g.avatar={...T.disco};
 go('explore');Tele.panel()
}
function probarMapa(){
 // Muestra los cuatro estados sin leer ni escribir la partida.
 Object.assign(g,{avatar:{...ensayos.mapa},mensajera:true,sellos:[true,false],visitas:{found:1,vision:2,mascara:1,vinyl:2}});
 go('explore');Tele.panel()
}
const ensayoCast=scenePreview&&rehearsal==='libros'&&window.frameElement?.platon;
Oriente.iniciar();
CorreoReal.iniciar();
if(ensayoCast){
 const css=document.createElement('style');
 css.textContent='#tools,#dust,.topLeft'+(ensayoCast.tv?',.motor>:not(#immersive)':'')+'{display:none!important}';
 document.head.append(css);
 T.prepare(g);g.avatar={...ensayos.libros};
 go('explore')
}else if(ensayoCielo){
 // El ensayo entra en el mismo volante sin leer ni escribir las partidas.
 g.avatar={...T.coches};g.mensajera=true;
 go('premio');Tele.panel()
}else if(ensayoCorreo&&!ensayoAviso)probarCorreo();
else if(ensayoMapa)probarMapa();
else if(scenePreview&&rehearsal==='salida'){
 g.avatar={...ensayos.salida};go('explore')
}else if(ensayoNariz)go('reyes');
else go(primeraVisita()?(test?'carta':'reyes'):'cover');
