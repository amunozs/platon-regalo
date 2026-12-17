'use strict';

// Esta página nunca inicia el juego ni abre su partida.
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
log('R7 · '+appId);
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
    lastScene=msg.scene;
    log('Tele · '+lastScene);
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
  session=s;lastScene=previousStats=null;
  start=last=performance.now();
  buttons(false);
  $('state').textContent='Esperando';
  scene('sky','Conectando…','Esperando la primera respuesta de Platón.');
  session.addMessageListener(channel,receive);
  awake();
  send('ping');
}
setInterval(()=>{
  if(!session)return;
  if(performance.now()-last>9000){
    $('state').textContent='Sin respuesta';
    $('message').textContent='Comprueba que el Ultra está registrado y reiniciado. Desconecta y vuelve a probar.';
  }
  send('ping');
},2000);
$('nose').onclick=()=>{cat?.tap();log('Nariz');send('tap')};
$('film').onclick=()=>send('film');
$('k').onclick=()=>send('cat');
$('end').onclick=()=>ctx.endCurrentSession(true);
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
