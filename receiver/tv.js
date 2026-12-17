'use strict';
const info=document.getElementById('info');
const film=document.querySelector('video'), screenCat=document.querySelector('canvas');
let cat,receiver,issue='';
function reply(id,seq){
  if(!receiver)return;
  receiver.sendCustomMessage(channel,id,{seq,scene:film.hidden?'cat':'film',issue,stats:cat?cat.stats:null});
}
function back(problem){
  film.pause();
  film.hidden=true;
  screenCat.hidden=false;
  issue=problem||'';
  info.textContent=cat?'':'No se pudo dibujar a Platón';
}
film.onended=()=>back();
film.onerror=()=>back('Error de vídeo');
function receive(event){
  const m=event.data;
  if(!m || typeof m.seq!=='number')return;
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
try{
  cat=portrait(screenCat,true);
  info.textContent='';
}catch(e){issue='Error 3D · '+e.message;info.textContent=issue}
