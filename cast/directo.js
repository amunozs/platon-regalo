'use strict';

const cuadros=new URLSearchParams(location.search).has('cuadros');
const casa=!cuadros&&new URLSearchParams(location.search).has('casa');
const $ = id => document.getElementById(id);
for (let i=1; i<=114; i++) {
  const star = document.createElement('i');
  star.style.cssText = 'left:'+(i*.618034%1)*100+'%;top:'+(i*i*.33107%1)*99+'%;animation-delay:-'+i%43/10+'s';
  $('stars').append(star);
}

const appId='B1A2DE0A', pending=new Map(), history=[];
let ctx,session,cat,seq=0,last=0,start=0,lock,lastScene,previousStats;
function log(s){
  history.unshift(new Date().toTimeString().slice(0,8)+'  '+s);
  history.length=Math.min(100,history.length);
  $('log').textContent=history.join('\n');
}
let room,busy;
if(casa){
  document.title='Platón · Casa R8';
  $('eyebrow').textContent='Cast · Casa R8';
  $('title').textContent='La casa en directo';
  document.querySelector('.clips').hidden=true;
  document.querySelector('ol').innerHTML='<li>Conecta con el Ultra y espera a que cargue la casa.</li><li>Muévete con el joystick, salta y prueba a maullar. Las pruebas del juego están desactivadas.</li><li>Arriba verás los FPS de la tele y la ida y vuelta de mensajes. Pulsa Salir para ver el diagnóstico.</li>';
}
function move(p){
  if(!session||busy===session)return;
  const s=busy=session;
  s.sendMessage(channel,{seq:++seq,action:'pose',p}).catch(()=>{}).finally(()=>{if(busy===s)busy=null});
}
function closeRoom(){
  if(room)room.remove();
  room=busy=null;
  document.body.classList.remove('playing');
  $('monitor').hidden=true;
}
if(cuadros){
  document.title='Platón · Cuadros R10';
  $('eyebrow').textContent='Cast · Cuadros R10';
  $('title').textContent='Los cuadros cobran vida';
  $('k').textContent='Robot juzgón';
  $('film').textContent='Mask of Fear';
  $('react').onclick=()=>send('react');
  document.querySelector('ol').innerHTML='<li>Elige tu Chromecast. Verás al robot en la tele.</li><li>Enciende sus ojos, cambia a Mask of Fear y hazle bailar.</li><li>Los FPS los mide la tele. Los milisegundos indican la ida y vuelta del mensaje.</li>';
}
log((cuadros?'R10':casa?'R8':'R7')+' · '+appId);
$('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('log').textContent);
    $('copy').textContent='Copiado';
  }catch{getSelection().selectAllChildren($('log'))}
};
function scene(art,title,message){
  $('scene').dataset.art=art;
  $('title').textContent=title;
  $('message').textContent=message;
}
function buttons(enable){
  $('seal').disabled=$('connect').disabled=!enable;
  $('connect').hidden=!!session;
  $('remote').hidden=!session;
}
function send(action){
  if(!session)return;
  const n=++seq;
  pending.set(n,{time:performance.now(),action});
  if(pending.size>10)pending.delete(pending.keys().next().value);
  session.sendMessage(channel,{seq:n,action}).catch(e=>log('Error de envío · '+(e.code||e)));
}
function receive(ns,raw){
  let msg;
  try{msg=typeof raw==='string'?JSON.parse(raw):raw}catch{return}
  const ping=pending.get(msg?.seq);
  if(!ping || !session)return;
  pending.delete(msg.seq);
  const ms=Math.round(performance.now()-ping.time);
  last=performance.now();
  const elapsed=Math.floor((last-start)/1000);
  $('state').textContent='Conectado';
  if(msg.scene!==lastScene){
    previousStats=null;
    lastScene=msg.scene;
    log('Tele · '+lastScene);
  }
  if(cuadros){
    const robot=msg.scene==='robot',m=msg.stats;
    if(msg.issue||(!robot&&msg.scene!=='mask')){
      const aviso=msg.issue||'La tele sigue con la versión anterior. Desconecta, espera un minuto y vuelve a conectar.';
      scene('sky','Sin cuadro',aviso);
      $('react').hidden=true;
      if(!previousStats){log(aviso);previousStats={time:elapsed}}
      return;
    }
    const nombre=robot?'El robot juzgón':'Mask of Fear';
    if(m.firstMs===undefined){
      scene('sky','La tele sigue en R9','Desconecta, espera un minuto y vuelve a conectar para cargar R10.');
      $('react').hidden=true;
      return;
    }
    const parado=elapsed-previousStats?.time>=3&&m.frames===previousStats?.frames&&previousStats?.nombre===nombre;
    const aviso=parado?'La animación se ha detenido. Prueba el otro cuadro.':!m.frames?'Esperando el primer fotograma…':robot?'Mira sus ojos en la tele.':'Mira cómo se mueve en la tele.';
    scene('sky',nombre,aviso);
    $('k').classList.toggle('next',!robot);
    $('film').classList.toggle('next',robot);
    $('react').hidden=false;
    $('react').textContent=robot?'Encender los ojos':'Hacerle bailar';
    $('meter').textContent=(m.fps||'…')+' FPS · '+ms+' ms · '+m.frames+' fotogramas';
    if(m.secondMs!=null&&previousStats?.secondMs==null){
      log(nombre+' · TV · primer fotograma '+m.firstMs+' ms · segundo '+m.secondMs+' ms');
    }
    if(!previousStats||m.secondMs!=null&&previousStats.secondMs==null||previousStats.nombre!==nombre||elapsed-previousStats.time>=10||ping.action==='react'||(!previousStats.fps&&m.fps)||parado){
      log(nombre+' · '+$('meter').textContent+(parado?' · detenido':''));
      previousStats={nombre,secondMs:m.secondMs,time:elapsed,fps:m.fps,frames:m.frames};
    }
    return;
  }
  if(casa){
    const m=msg.stats;
    if(msg.scene!=='house'||!m){
      scene('sky','Preparando la casa…',elapsed<20?'Esperando al Chromecast.':'Desconecta y vuelve a conectar. Si sigue apareciendo la cara, reinicia el Ultra.');
      return;
    }
    if(!room){
      room=abrirCasa(false,move);
      document.body.classList.add('playing');
      $('monitor').hidden=false;
    }
    $('monitor').textContent='TV · '+(m.fps||'…')+' FPS · '+ms+' ms　|　Salir ×';
    if(!previousStats||elapsed-previousStats.time>=10||(!previousStats.fps&&m.fps)){
      previousStats={time:elapsed,fps:m.fps};
      log(m.mode+' · '+m.side+' px · '+m.fps+' FPS · '+ms+' ms · '+elapsed+' s');
    }
    return;
  }
  if(msg.scene==='film'){
    scene('sky','Mira la tele','Al terminar el vídeo volverá Platón.');
    $('meter').textContent='Reyes · '+ms+' ms de ida y vuelta';
  }else{
    if(!cat)cat=portrait($('cat').querySelector('canvas'),false);
    scene('cat','Platón en directo','Tócale la nariz y mira cómo reacciona en la tele.');
    const m=msg.stats;
    const metrics=m?m.mode+' · '+m.side+' px · '+(m.fps||'…')+' FPS':'Sin datos 3D';
    $('meter').textContent=metrics+' · '+ms+' ms · '+elapsed+' s';
    if(!previousStats || elapsed-previousStats.time>=30 || ping.action==='tap' || (!previousStats.fps && m?.fps)){
      previousStats={time:elapsed,fps:m?.fps};
      log($('meter').textContent);
    }
  }
  if(msg.issue){$('message').textContent=msg.issue;log(msg.issue)}
}
async function awake(){
  if(!session||lock||document.hidden||!navigator.wakeLock)return;
  try{
    const token=await navigator.wakeLock.request('screen');
    if(!session || lock){token.release();return}
    lock=token;token.onrelease=()=>{if(token===lock)lock=null};
  }catch{log('Mantén encendida la pantalla')}
}
document.addEventListener('visibilitychange',awake);
function attach(s){
  if(!s||session===s)return;
  $('react').hidden=true;
  session=s;lastScene=previousStats=null;
  start=last=performance.now();
  buttons(false);
  $('state').textContent='Esperando';
  scene('sky','Conectando…','Esperando la primera respuesta de Platón.');
  session.addMessageListener(channel,receive);
  awake();
  send(cuadros?'robot':casa?'house':'cat');
}
setInterval(()=>{
  if(!session)return;
  if(performance.now()-last>9000){
    $('monitor').textContent='Sin respuesta · Salir ×';
    $('state').textContent='Sin respuesta';
    $('message').textContent='Comprueba que el Ultra está registrado y reiniciado. Desconecta y vuelve a probar.';
  }
  send(cuadros&&!lastScene?'robot':casa&&lastScene!=='house'?'house':'ping');
},2000);
$('nose').onclick=()=>{cat?.tap();log('Nariz');send('tap')};
$('film').onclick=()=>send(cuadros?'mask':'film');
$('k').onclick=()=>send(cuadros?'robot':'cat');
$('monitor').onclick=$('end').onclick=()=>ctx.endCurrentSession(true);
$('connect').onclick=$('seal').onclick=async()=>{
  if(!ctx)return location.reload();
  buttons(false);
  try{
    await ctx.requestSession();
    attach(ctx.getCurrentSession());
  }catch(e){
    log('Selector · '+(e?.code||e));
    buttons(true);
    $('message').textContent='Vuelve a elegir el Chromecast registrado. Si no aparece, comprueba el estado Ready for Testing.';
  }
};
function unavailable(){
  if(ctx)return;
  $('state').textContent='Sin Cast';
  $('connect').textContent='Volver a cargar';
  $('message').textContent='Abre el enlace directamente en Chrome para Android.';
  buttons(true);
}
window.__onGCastApiAvailable=ok=>{
  if(!ok)return unavailable();
  const fw=cast.framework;
  ctx=fw.CastContext.getInstance();
  ctx.addEventListener(fw.CastContextEventType.SESSION_STATE_CHANGED,e=>{
    log(e.sessionState);
    if(['SESSION_STARTED','SESSION_RESUMED'].includes(e.sessionState))attach(e.session);
    if(e.sessionState==='SESSION_ENDED'){
      session?.removeMessageListener(channel,receive);
      closeRoom();
      session=null;pending.clear();lock?.release();lock=null;
      $('meter').textContent='';
      $('state').textContent='Sin conectar';
      scene('letter','Sesión cerrada','Puedes repetir la prueba o copiar el diagnóstico.');
      buttons(true);
    }
  });
  ctx.setOptions({receiverApplicationId:appId,autoJoinPolicy:chrome.cast.AutoJoinPolicy.PAGE_SCOPED,resumeSavedSession:false});
  $('state').textContent='Sin conectar';
  $('message').textContent='Toca el sello y elige tu Chromecast Ultra registrado para probar la conexión.';
  buttons(true);
};
const sdk=document.createElement('script');
sdk.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
sdk.onerror=unavailable;
document.head.append(sdk);
setTimeout(unavailable,15000);
