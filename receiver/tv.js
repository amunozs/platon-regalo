'use strict';
const info=document.getElementById('info');
const film=document.querySelector('video');
let screenCat=document.querySelector('canvas'),cuadro;
let house,cat,receiver,esperaDesde,issue='';
const cielo=document.getElementById('noche');
let tapiz;
const arranque=performance.now();
const puntos=document.createElement('span');
puntos.style.cssText='position:absolute;top:0;left:0;width:2px;height:2px;border-radius:50%;box-shadow:'+Array.from({length:105},(_,i)=>
  (i*61.803%100)+'vw '+(i*i*31.17%85)+'vh #fff0c988').join(',');
cielo.appendChild(puntos);
function reply(id,seq){
  if(!receiver)return;
  const now=performance.now();
  receiver.sendCustomMessage(channel,id,{
    seq,issue,phone:document.body.classList.contains('miraMovil'),uptime:Math.floor((now-arranque)/1000),
    waitSeconds:cielo.hidden?null:Math.floor((now-esperaDesde)/1000),
    skySize:tapiz&&tapiz.activo?tapiz.lado:null,
    scene:tapiz&&tapiz.activo?'sky':!cielo.hidden?'wait':cuadro?cuadro.nombre:house?'house':film.hidden?'cat':'film',
    stats:cuadro?cuadro.stats:house?house.platon.stats:cat?cat.stats:null
  });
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
  const cambio=['wait','sky','star','robot','mask','cat','house','film'].includes(m.action);
  if(m.action==='phone'&&!document.body.classList.contains('miraMovil')&&cat&&film.hidden&&cielo.hidden&&!cuadro&&!house){
    document.body.classList.add('miraMovil');
    cat.gesto('abajo')
  }
  if(cambio){
    if(document.body.classList.contains('miraMovil')){
      document.body.classList.remove('miraMovil');
      cat.gesto('')
    }
    const mapa=m.action==='sky';
    const espera=mapa||m.action==='wait'||m.action==='star';
    if(!mapa&&tapiz)tapiz.ocultar();
    cielo.classList.toggle('cartaCeleste',mapa);
    if(espera&&cielo.hidden)esperaDesde=performance.now();
    cielo.hidden=!espera;
  }
  if(!cielo.hidden&&cambio){
    film.hidden=screenCat.hidden=true;film.pause();
    info.textContent=issue='';
    if(m.action==='sky'){
      try{
        if(!tapiz)tapiz=crearCieloTV(document.getElementById('tapiz'));
        tapiz.mostrar(m);
      }catch(e){issue='No se pudo dibujar el cielo. Desconecta y vuelve a elegir la tele.'}
    }
    if(m.action==='star'){
      const luz=document.createElement('i');
      luz.style.animation='fugaz 2.4s ease-in-out both';
      cielo.appendChild(luz);
      setTimeout(()=>luz.remove(),2600)
    }
  }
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
