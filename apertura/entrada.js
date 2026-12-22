'use strict';
// Mismo plano en el vídeo y en la escena 3D. La posición que se guarda
// antes de reproducirlo es la que recibe el jugador al terminar.
const Despertar=(()=>{
 const duracion=19.5;
 const formatos=['apertura/vertical.mp4?v=63755eb5c669','apertura/horizontal.mp4?v=47985da82ef6'];
 let reserva;
 function posicion(){
   const x=-.55,z=.386,angle=Math.atan2(1.954-x,.513-z);
   return {x,y:.548,z,yaw:angle-Math.PI,angle,pitch:.23}
 }
 function soltar(medio){
   if(!medio)return;
   medio.pause();medio.removeAttribute('src');medio.load();medio.remove()
 }
 // Se descarga un solo montaje a la vez, mientras Ana habla con Platón.
 function precargar(){
   if(!motion)return;
   const src=formatos[innerWidth/innerHeight>.83?1:0];
   if(reserva?.getAttribute('src')===src)return;
   soltar(reserva);
   const v=reserva=document.createElement('video');
   v.playsInline=true;v.disablePictureInPicture=true;v.preload='auto';
   v.muted=!sound;v.src=src;v.load()
 }
 function reproducir(ev){
   precargar();
   const video=reserva;reserva=null;
   const capa=document.createElement('div');capa.id='despertarPlaton';
   const aviso=document.createElement('div');
   aviso.className='preparando';aviso.textContent='Despertando a Platón…';
   capa.append(video,aviso);document.body.append(capa);
   const eventos=new AbortController();
   const on=(obj,evento,cb)=>obj.addEventListener(evento,cb,{signal:eventos.signal});
   let activo=true,pausa=false,plano=null,medio=video,mudo=false,boton,voz;
   let t=0,anterior=0,limite=0,ancho=0,alto=0;
   function continuar(){
     if(!activo||boton||document.hidden)return;
     boton=document.createElement('button');boton.className='primary';boton.textContent='Continuar';
     boton.onclick=()=>{init();reanudar()};
     capa.append(boton)
   }
   function reanudar(){
     if(!activo)return;
     pausa=false;anterior=performance.now();limite=anterior+9000;
     boton?.remove();boton=null;
     if(mudo||medio.ended)return;
     const pista=medio;
     pista.muted=!sound;
     pista.play().catch(e=>{
       if(!activo||pausa||pista!==medio||e.name==='AbortError')return;
       if(e.name==='NotAllowedError')continuar();
       else alternativa()
     })
   }
   function suspender(){
     pausa=true;medio.pause()
   }
   function vigilar(pista){
     on(pista,'playing',()=>{if(pista===medio)aviso.remove()});
     on(pista,'pause',()=>{
       if(activo&&pista===medio&&!pausa&&!mudo&&!pista.ended&&t<duracion-.05)continuar()
     });
     on(pista,'error',()=>{if(activo&&pista===medio)alternativa()})
   }
   function sinSonido(){
     mudo=true;anterior=performance.now();medio.pause();aviso.remove()
   }
   function alternativa(){
     if(!activo||mudo)return;
     if(plano){sinSonido();return}
     if(!ev.gpu){activo=false;return}
     // Si no se puede decodificar el vídeo, seguir en 3D desde el mismo
     // instante. Incluso sin el audio el reloj del juego puede terminar.
     medio=new Audio();soltar(video);
     try{plano=amasar(ev)}catch(e){console.warn('No se pudo preparar la apertura',e);activo=false;return}
     vigilar(medio);
     if(!sound){sinSonido();return}
     medio.src='audio/universo.mp3?v=092e0158cf77';
     if(t>0)medio.currentTime=t;
     if(!pausa)reanudar()
   }
   on(document,'visibilitychange',()=>document.hidden?suspender():reanudar());
   on(window,'pagehide',suspender);
   on(window,'pageshow',()=>{if(pausa&&!document.hidden)reanudar()});
   vigilar(video);
   if(!video.canPlayType('video/mp4')||video.error)alternativa();
   else if(document.hidden)suspender();else reanudar();

   function frame(now,w,h){
     if(!activo||t>=duracion-.01||medio.ended)return false;
     if(pausa||boton)return true;
     if(mudo)t+=Math.max(0,now-anterior)/1000;
     else if(medio.currentTime>t){
       t=medio.currentTime;limite=now+9000;
     }else if(now>limite){alternativa();return activo}
     anterior=now;
     if(t>=duracion-.01)return false;
     if(plano){
       try{plano.ver(t,w,h)}catch(e){console.warn('Apertura interrumpida',e);return false}
       capa.classList.add('directo')
     }else{
       // Preparar el primer fotograma jugable antes del fundido. También
       // si se gira el móvil se recalcula la cámara de destino.
       if(t>.42&&(ancho!==w||alto!==h)){
         ancho=w;alto=h;
         const proporcion=w/h/(video.videoWidth/video.videoHeight);
         video.classList.toggle('ajustado',!(proporcion>.64&&proporcion<1.46));
         ev.prepararFondo()
       }
       if(t>duracion-.39)capa.style.opacity=Math.min(1,(duracion-.01-t)/.38)
     }
     if(!voz&&t>=15.19&&t<17.58){
       voz=Platon.bocadillo('¿Vienes o qué?');voz.classList.add('pregunta');capa.append(voz)
     }
     if(voz&&t>=17.58)voz.remove();
     return true
   }
   function cerrar(){
     activo=false;eventos.abort();soltar(medio);
     capa.remove();plano?.cerrar()
   }
   return {frame,cerrar}
 }
 return {duracion,posicion,precargar,reproducir}
})();
