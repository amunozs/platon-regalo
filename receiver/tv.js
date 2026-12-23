'use strict';
const info=document.getElementById('info');
const film=document.querySelector('main video');
let screenCat=document.querySelector('canvas'),cuadro;
let house,cat,receiver,esperaDesde,issue='';
const cielo=document.getElementById('noche');
const postal=document.getElementById('postal');
let tapiz,ambiente,planoCasa;
const arranque=performance.now();
// Preparar la casa y sus fuentes en un rato libre. Si llega antes la
// primera orden, se utiliza la misma ruta sin esperar al temporizador.
function prepararPlano(){
  if(planoCasa||typeof crearPlanoTV!=='function')return;
  planoCasa=crearPlanoTV();
  const capa=document.getElementById('cartaCasa');
  const izquierda=document.createElement('div'),derecha=document.createElement('div');
  derecha.append(capa.firstElementChild);
  izquierda.append(derecha);
  capa.append(izquierda)
}
function reply(id,seq){
  if(!receiver)return;
  const now=performance.now();
  receiver.sendCustomMessage(channel,id,{
    seq,issue,letterActive:CorreoTV.visible,letterState:CorreoTV.estado,mapActive:!!planoCasa?.visible,phone:document.body.classList.contains('miraMovil'),uptime:Math.floor((now-arranque)/1000),
    waitSeconds:cielo.hidden?null:Math.floor((now-esperaDesde)/1000),
    skySize:tapiz&&tapiz.activo?tapiz.lado:null,
    vuelo:VueloTV.consultar(),
    scene:VueloTV.activo()?'flight':!postal.hidden?'postcard':tapiz&&tapiz.activo?'sky':!cielo.hidden?'wait':cuadro?cuadro.nombre:house?'house':film.hidden?'cat':'film',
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
  if(m?.correo){CorreoTV.recibir(event.senderId,m);return}
  if(!m || typeof m.seq!=='number')return;
  if(m.buzon===true)CorreoTV.registrar(event.senderId);
  if(m.action==='prepareFlight'){
    if(!cielo.hidden&&!CorreoTV.visible)VueloTV.preparar();
    reply(event.senderId,m.seq);return
  }
  if(m.action==='flight'||m.action==='flightTime'){
    if(m.action==='flight'&&!cielo.hidden){
      CorreoTV.ocultar();planoCasa?.ocultar();tapiz?.ocultar();
      cielo.classList.remove('cartaCeleste');
      VueloTV.comenzar(m)
    }else VueloTV.sonido(m);
    reply(event.senderId,m.seq);return
  }
  // Ignorar consultas retrasadas del paseo mientras se ve el destino.
  if((!postal.hidden||VueloTV.activo())&&['map','prepareLetter','letter'].includes(m.action)){
    reply(event.senderId,m.seq);return
  }
  // Acompañamiento del fondo en espera. Nunca abre ni tapa el mapa o la postal.
  if(m.action==='palace'){
    if(!VueloTV.activo()&&postal.hidden&&!cielo.hidden&&!tapiz?.activo&&!planoCasa?.visible&&!CorreoTV.visible)
      ambiente?.palacio?.(m.seconds,m.paused===true);
    reply(event.senderId,m.seq);return
  }
  if(m.action==='prepareLetter'){
    if(!cielo.hidden&&!planoCasa?.visible)CorreoTV.preparar();
    reply(event.senderId,m.seq);return
  }
  if(m.action==='letter'||m.action==='letterOff'){
    if(m.action==='letter'&&!cielo.hidden&&!planoCasa?.visible)CorreoTV.mostrar(m.apertura);
    else CorreoTV.ocultar();
    reply(event.senderId,m.seq);return
  }
  // El plano se superpone al cielo. No se toca su escala ni se vuelve a
  // lanzar la animación de las constelaciones al retirar el pergamino.
  if(m.action==='map'||m.action==='mapOff'){
    if(m.action==='map')CorreoTV.ocultar();
    if(m.action==='map'&&!cielo.hidden&&typeof crearPlanoTV==='function'){
      try{
        prepararPlano();
        planoCasa.mostrar(m.mapa)
      }catch{planoCasa?.ocultar()}
    }else planoCasa?.ocultar();
    reply(event.senderId,m.seq);return
  }
  if(m.action==='pose'){
    if(house)house.platon.pose(m.p);
    return;
  }
  const cambio=['wait','sky','star','robot','mask','cat','house','film','postcard'].includes(m.action);
  if(m.action==='phone'&&!document.body.classList.contains('miraMovil')&&cat&&film.hidden&&cielo.hidden&&!cuadro&&!house){
    document.body.classList.add('miraMovil');
    cat.gesto('abajo')
  }
  if(cambio){
    VueloTV.cancelar();
    CorreoTV.ocultar();
    planoCasa?.ocultar();
    if(document.body.classList.contains('miraMovil')){
      document.body.classList.remove('miraMovil');
      cat.gesto('')
    }
    const mapa=m.action==='sky';
    // Reponer también la dedicatoria al reconectar después del vídeo.
    postal.hidden=m.action!=='postcard';
    const espera=!postal.hidden||mapa||m.action==='wait'||m.action==='star';
    if(!mapa&&tapiz)tapiz.ocultar();
    cielo.classList.toggle('cartaCeleste',mapa);
    if(espera&&cielo.hidden)esperaDesde=performance.now();
    cielo.hidden=!espera;
    if(!espera||!postal.hidden)ambiente?.ocultar();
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
    // El receptor y el puzle funcionan aunque no se cargue la animación.
    if(postal.hidden){
      if(!ambiente&&typeof crearAmbienteTV==='function')ambiente=crearAmbienteTV(()=>planoCasa?.visible);
      ambiente?.mostrar(tapiz?.activo?tapiz.lado:0)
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
  if(window.requestIdleCallback)requestIdleCallback(prepararPlano,{timeout:2500});
  else setTimeout(prepararPlano,600);
}catch(e){info.textContent='Error de Cast · '+e.message}
