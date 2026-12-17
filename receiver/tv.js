'use strict';
const info=document.getElementById('info');
const film=document.querySelector('video');
let screenCat=document.querySelector('canvas'),cuadro;
let house,cat,receiver,issue='';
function reply(id,seq){
  if(!receiver)return;
  receiver.sendCustomMessage(channel,id,{seq,scene:cuadro?cuadro.nombre:house?'house':film.hidden?'cat':'film',issue,stats:cuadro?cuadro.stats:house?house.platon.stats:cat?cat.stats:null});
}
function back(problem){
  film.pause();
  film.hidden=true;
  if(!cat){
    try{cat=portrait(screenCat,true);screenCat=document.querySelector('main canvas')}
    catch(e){problem='Error 3D · '+e.message}
  }
  screenCat.hidden=false;
  issue=problem||'';
  info.textContent=cat?'':'No se pudo dibujar a Platón';
}
film.onended=()=>!film.hidden&&back();
film.onerror=()=>!film.hidden&&back('Error de vídeo');
function receive(event){
  const m=event.data;
  if(!m || typeof m.seq!=='number')return;
  if(m.action==='pose'){
    if(house)house.platon.pose(m.p);
    return;
  }
  const cambio=['robot','mask','cat','house','film'].includes(m.action);
  if(cambio&&cuadro&&cuadro.nombre!==m.action){cuadro.cerrar();cuadro=null}
  if(cambio&&house&&m.action!=='house'){house.remove();house=null}
  if((m.action==='robot'||m.action==='mask')&&!cuadro){
    film.pause();film.hidden=screenCat.hidden=true;
    info.textContent=issue='';
    const error=texto=>{info.textContent=issue=texto};
    try{cuadro=mostrarRetrato(m.action,error)}catch(e){error('Error de cuadro · '+e.message)}
  }
  if(m.action==='react'&&cuadro)cuadro.reaccion();
  if(m.action==='house'&&!house){
    film.pause();film.hidden=screenCat.hidden=true;info.textContent=issue='';
    house=abrirCasa(true);
  }
  if(m.action==='film'){
    issue='';
    info.textContent='';
    screenCat.hidden=true;
    film.hidden=false;
    film.currentTime=0;
    film.play().catch(()=>{if(!film.hidden)back('No arrancó el vídeo')});
  }
  if(m.action==='cat')back();
  if(m.action==='tap' && cat && film.hidden)cat.tap();
  reply(event.senderId,m.seq);
}
try{
  receiver=cast.framework.CastReceiverContext.getInstance();
  receiver.addCustomMessageListener(channel,receive);
  const options=new cast.framework.CastReceiverOptions();
  options.disableIdleTimeout=true;
  options.customNamespaces={[channel]:cast.framework.system.MessageType.JSON};
  receiver.start(options);
}catch(e){info.textContent='Error de Cast · '+e.message}
