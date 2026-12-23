'use strict';
// El receptor solo decodifica un MP4. El mapa y las ruedas viven en el móvil.
const VueloTV=(()=>{
 const video=document.getElementById('viaje'),tarjeta=document.getElementById('postal');
 tarjeta.querySelector('article').innerHTML=Desenlace.tarjeta;
 let pase,limite;
 function preparar(){
   if(video.hasAttribute('src')&&!video.error)return;
   video.preload='auto';
   video.src=video.dataset.src;
   // La tarjeta permanece oculta, incluso mientras se cargan las fuentes.
   for(const fuente of ['Fra','Nun','Pen'])document.fonts?.load('1em '+fuente).catch(()=>{})
 }
 function parar(){
   clearTimeout(limite);
   video.onplaying=video.onwaiting=video.ontimeupdate=video.onerror=video.onended=null;
   video.pause();video.hidden=true
 }
 function cancelar(){
   if(pase){parar();pase=null}
 }
 function consultar(){
   if(!pase)return null;
   const segundos=Math.max(0,video.currentTime-pase.inicio);
   return {id:pase.id,estado:pase.estado,segundos,marca:performance.now()}
 }
 function comenzar(m){
   if(!m.vuelo||typeof m.vuelo!=='string')return;
   if(pase?.id===m.vuelo){sonido(m);return}
   cancelar();preparar();
   const p=pase={id:m.vuelo,estado:'cargando',inicio:m.completo?0:Desenlace.puente};
   const sigue=()=>pase===p&&activo();
   function error(){
     if(!sigue())return;
     parar();p.estado='error';
     if(tarjeta.hidden)ambiente?.mostrar(0)
   }
   function vigilar(){
     clearTimeout(limite);limite=setTimeout(error,5000)
   }
   video.onerror=error;
   video.onwaiting=()=>{if(sigue())p.estado='cargando'};
   video.onplaying=()=>{
     if(!sigue())return;
     p.estado='reproduciendo';
     ambiente?.ocultar();tarjeta.hidden=true;video.hidden=false;vigilar()
   };
   video.ontimeupdate=()=>{if(sigue())vigilar()};
   video.onended=()=>{
     if(!sigue())return;
     // El último fotograma da paso a la dedicatoria aun si el móvil se bloquea.
     parar();p.estado='fin';tarjeta.hidden=false
   };
   vigilar();sonido(m);
   try{
     // El único salto es el inicio de «Repetir vuelo», ya sin el libro.
     if(video.currentTime!==p.inicio)video.currentTime=p.inicio;
     video.play().catch(error)
   }catch{error()}
 }
 function sonido(m){
   if(m.vuelo===pase?.id)video.muted=!!m.silencio
 }
 function activo(){return !!pase&&pase.estado!=='fin'&&pase.estado!=='error'}
 return {preparar,comenzar,sonido,consultar,cancelar,activo}
})();
