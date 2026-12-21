'use strict';
// El mando entra en la sesión existente. Nunca inicia la película, ni envía
// escenas, ni escribe en la partida. Solo el móvil de juego confirma la entrega.
const CorreoTV=(()=>{
 let jugador,mando,plazo;
 function responder(id,datos){
   if(!id)return;
   try{receiver.sendCustomMessage(channel,id,datos)}catch{/* El siguiente pulso reintenta. */}
 }
 function recibir(id,m){
   if(m.correo==='mando'&&id!==jugador){
     mando=id;
     if(!jugador){responder(id,{correo:'sinJuego'});return}
     responder(jugador,{correo:'pregunta',turno:m.turno,
       orden:['enviar','recoger','facil','dificil'].includes(m.orden)?m.orden:'consultar',
       partida:m.partida,balcon:true,biblioteca:true})
   }else if(m.correo==='estado'&&id===jugador){
     responder(mando,m)
   }
 }
 const carta=document.querySelector('#correoReal'),video=document.querySelector('#videoBaltasar');
 let apertura,estado='',previo=0;
 function preparar(){
   if(visible())return;
   ambiente?.telefono(true);
   // Aprovechar el aviso sin gastar datos en las partidas que ya tienen el disco.
   if(!video.hasAttribute('src')){
     video.preload='auto';
     video.src=video.dataset.src
   }
 }
 function visible(){return estado!==''&&estado!=='fin'}
 function retirar(){
   clearTimeout(plazo);
   video.onplaying=video.ontimeupdate=video.onerror=video.onended=null;
   video.pause();
   ambiente?.telefono(false,!video.hidden);
   if(!video.hidden){
     video.hidden=true;
     ambiente?.mostrar(tapiz?.activo?tapiz.lado:0)
   }
 }
 function ocultar(){
   retirar();
   carta.hidden=true;
   // Una consulta repetida tras el final debe confirmar el fin sin reiniciar.
   estado=apertura?'fin':''
 }
 function caducar(){
   clearTimeout(plazo);
   plazo=setTimeout(ocultar,5000)
 }
 function mostrar(id){
   if(!id){texto();return}
   if(id===apertura){
     if(estado==='texto')caducar();
     return
   }
   if(visible())ocultar();
   apertura=id;estado='abriendo';
   ambiente?.telefono(true);
   const fallo=()=>{if(apertura===id&&estado!=='fin')texto()};
   function vigilar(){
     clearTimeout(plazo);plazo=setTimeout(fallo,12000)
   }
   // Los pulsos del móvil no gobiernan el reproductor. Si se bloquea, la tele
   // puede terminar y regresar sola a la misma caravana y las mismas estrellas.
   video.onerror=fallo;
   video.onended=ocultar;
   video.onplaying=()=>{
     estado='video';
     video.hidden=false;
     ambiente?.ocultar();
     vigilar()
   };
   previo=0;
   video.ontimeupdate=()=>{
     if(video.currentTime>previo){previo=video.currentTime;vigilar()}
   };
   vigilar();
   if(!video.hasAttribute('src')||video.error)video.src=video.dataset.src;
   video.currentTime=0;
   video.play().catch(fallo)
 }
 function texto(){
   retirar();
   estado='texto';carta.hidden=false;caducar()
 }
 return {recibir,registrar(id){jugador=id},preparar,mostrar,ocultar,
   get estado(){return estado},get visible(){return visible()}}
})();
